import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import MovieCard3D from './MovieCard3D';
import * as THREE from 'three';

function CarouselScene({ movies, onMovieClick }) {
  const groupRef = useRef();
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [autoRotate, setAutoRotate] = useState(true);

  // Auto-rotate the carousel
  useFrame((state, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  // Arrange movies in a circle
  const radius = 8;
  const moviePositions = movies.map((_, index) => {
    const angle = (index / movies.length) * Math.PI * 2;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    return [x, 0, z];
  });

  const handleMovieClick = (movie, index) => {
    setSelectedIndex(index);
    setAutoRotate(false);
    onMovieClick(movie);
    
    // Resume auto-rotate after 3 seconds
    setTimeout(() => setAutoRotate(true), 3000);
  };

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} />
      <spotLight
        position={[0, 15, 0]}
        angle={0.3}
        penumbra={1}
        intensity={2}
        castShadow
      />

      {/* Stars background */}
      <Stars
        radius={100}
        depth={50}
        count={5000}
        factor={4}
        saturation={0}
        fade
        speed={1}
      />

      {/* Movie carousel */}
      <group ref={groupRef}>
        {movies.map((movie, index) => (
          <MovieCard3D
            key={movie.id}
            movie={movie}
            position={moviePositions[index]}
            onClick={() => handleMovieClick(movie, index)}
            isSelected={selectedIndex === index}
          />
        ))}
      </group>

      {/* Camera controls */}
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={5}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2}
        minPolarAngle={Math.PI / 4}
      />

      {/* Environment for reflections */}
      <Environment preset="night" />
    </>
  );
}

function MovieCarousel3D({ movies, onMovieClick }) {
  return (
    <div className="w-full h-screen bg-black">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
      >
        <PerspectiveCamera makeDefault position={[0, 5, 15]} fov={60} />
        <CarouselScene movies={movies} onMovieClick={onMovieClick} />
      </Canvas>
      
      {/* Instructions overlay */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white text-center bg-black/50 px-6 py-3 rounded-lg backdrop-blur-sm">
        <p className="text-sm">
          🖱️ Drag to rotate • 🔍 Scroll to zoom • 🎬 Click on a movie card
        </p>
      </div>
    </div>
  );
}

export default MovieCarousel3D;
