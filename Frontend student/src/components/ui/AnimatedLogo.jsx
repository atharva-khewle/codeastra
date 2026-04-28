import React, { useRef } from 'react';
import { motion, useAnimationFrame } from 'framer-motion';

const AnimatedLogo = ({ size = 50, color = '#0072ff', className = '' }) => {
  const pathRef = useRef(null);
  const circleRef = useRef(null);
  
  // Animate the logo elements
  useAnimationFrame((time) => {
    if (pathRef.current && circleRef.current) {
      // Create a pulsing effect for the path
      const pulseScale = 1 + Math.sin(time * 0.003) * 0.05;
      pathRef.current.style.transform = `scale(${pulseScale})`;
      
      // Create an orbiting effect for the circle
      const orbitX = Math.cos(time * 0.002) * 5;
      const orbitY = Math.sin(time * 0.002) * 5;
      circleRef.current.style.transform = `translate(${orbitX}px, ${orbitY}px)`;
    }
  });

  return (
    <motion.div 
      className={`relative ${className}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      style={{ width: size, height: size }}
    >
      {/* Main logo shape */}
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Code symbol */}
        <motion.path
          ref={pathRef}
          d="M30 35L15 50L30 65M70 35L85 50L70 65"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />
        
        {/* Central dot */}
        <motion.circle
          ref={circleRef}
          cx="50"
          cy="50"
          r="10"
          fill={color}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5, type: "spring" }}
        />
      </svg>
      
      {/* Glow effect */}
      <div 
        className="absolute inset-0 rounded-full" 
        style={{ 
          background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`,
          filter: 'blur(8px)',
          transform: 'scale(1.2)',
          zIndex: -1
        }} 
      />
    </motion.div>
  );
};

export default AnimatedLogo;
