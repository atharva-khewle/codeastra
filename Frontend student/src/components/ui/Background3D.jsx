import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere } from '@react-three/drei';
import * as THREE from 'three';

// Animated particle component
const Particles = ({ count = 200, color = '#0072ff' }) => {
  const mesh = useRef();
  const dummy = new THREE.Object3D();
  
  // Generate random positions for particles
  const particles = React.useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const radius = 10 + Math.random() * 10;
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);
      
      temp.push({ position: [x, y, z], scale: Math.random() * 0.5 + 0.1 });
    }
    return temp;
  }, [count]);
  
  // Animation loop
  useFrame((state) => {
    const time = state.clock.getElapsedTime() * 0.1;
    
    particles.forEach((particle, i) => {
      const { position, scale } = particle;
      
      // Create subtle movement
      dummy.position.set(
        position[0] + Math.sin(time + i * 0.1) * 0.2,
        position[1] + Math.cos(time + i * 0.1) * 0.2,
        position[2] + Math.sin(time + i * 0.1) * 0.2
      );
      
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  
  return (
    <instancedMesh ref={mesh} args={[null, null, count]}>
      <sphereGeometry args={[0.1, 16, 16]} />
      <meshBasicMaterial color={color} />
    </instancedMesh>
  );
};

// Main 3D background component
const Background3D = ({ opacity = 0.3 }) => {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none" style={{ opacity }}>
      <Canvas camera={{ position: [0, 0, 20], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <Particles />
        <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
      </Canvas>
    </div>
  );
};

export default Background3D;
