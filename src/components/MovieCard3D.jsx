import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

function MovieCard3D({ movie, position, onClick, isSelected }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState(null);

  // Load texture
  useState(() => {
    const loader = new THREE.TextureLoader();
    const imageUrl = movie.custom 
      ? movie.poster_path 
      : `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
    
    loader.load(
      imageUrl,
      (loadedTexture) => {
        setTexture(loadedTexture);
      },
      undefined,
      (error) => {
        console.error('Error loading texture:', error);
      }
    );
  }, [movie]);

  // Animate on hover
  useFrame((state) => {
    if (meshRef.current) {
      const targetScale = hovered || isSelected ? 1.2 : 1;
      meshRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.1
      );
      
      // Gentle floating animation
      if (!isSelected) {
        meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
      }
    }
  });

  const rating = movie.vote_average || 0;
  const stars = '★'.repeat(Math.floor(rating / 2)) + '☆'.repeat(5 - Math.floor(rating / 2));

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <RoundedBox args={[2, 3, 0.1]} radius={0.05} smoothness={4}>
          <meshStandardMaterial
            map={texture}
            metalness={0.3}
            roughness={0.4}
            emissive={hovered || isSelected ? '#ff0000' : '#000000'}
            emissiveIntensity={hovered || isSelected ? 0.3 : 0}
          />
        </RoundedBox>
      </mesh>
      
      {/* Title text below card */}
      <Text
        position={[0, -1.8, 0.1]}
        fontSize={0.15}
        color="white"
        anchorX="center"
        anchorY="middle"
        maxWidth={2}
        textAlign="center"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {movie.title}
      </Text>
      
      {/* Rating stars */}
      <Text
        position={[0, -2.1, 0.1]}
        fontSize={0.12}
        color="#fbbf24"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#000000"
      >
        {stars}
      </Text>

      {/* Glow effect when hovered */}
      {(hovered || isSelected) && (
        <pointLight
          position={[0, 0, 1]}
          intensity={2}
          distance={5}
          color="#ff0000"
        />
      )}
    </group>
  );
}

export default MovieCard3D;
