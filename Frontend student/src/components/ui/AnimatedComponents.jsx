import React from 'react';
import { motion } from 'framer-motion';

// Animated container with fade-in and slide-up effect
export const AnimatedContainer = ({ children, delay = 0, className = '', ...props }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.5, 
        delay, 
        ease: [0.25, 0.1, 0.25, 1.0] 
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Staggered children animation
export const StaggerContainer = ({ children, staggerDelay = 0.1, ...props }) => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay
          }
        }
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Child item for staggered animations
export const StaggerItem = ({ children, className = '', ...props }) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { 
          opacity: 1, 
          y: 0,
          transition: { 
            type: 'spring', 
            stiffness: 300, 
            damping: 24 
          }
        }
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Animated button with hover and tap effects
export const AnimatedButton = ({ children, className = '', ...props }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
};

// Card with hover effect
export const AnimatedCard = ({ children, className = '', ...props }) => {
  return (
    <motion.div
      whileHover={{ 
        y: -5, 
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }}
      transition={{ 
        type: 'spring', 
        stiffness: 300, 
        damping: 20 
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Text with reveal animation
export const AnimatedText = ({ children, className = '', ...props }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Pulse animation for notifications or highlights
export const PulseAnimation = ({ children, className = '', ...props }) => {
  return (
    <motion.div
      animate={{ 
        scale: [1, 1.05, 1],
        opacity: [0.7, 1, 0.7]
      }}
      transition={{ 
        duration: 2, 
        ease: "easeInOut", 
        repeat: Infinity,
        repeatType: "reverse"
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Floating animation for subtle movement
export const FloatingAnimation = ({ children, className = '', ...props }) => {
  return (
    <motion.div
      animate={{ 
        y: [0, -10, 0],
      }}
      transition={{ 
        duration: 4, 
        ease: "easeInOut", 
        repeat: Infinity,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Progress bar animation
export const AnimatedProgressBar = ({ value, className = '', ...props }) => {
  return (
    <div className={`bg-secondary-200 rounded-full overflow-hidden ${className}`} {...props}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="h-full bg-primary-500"
      />
    </div>
  );
};

// Animated counter
export const AnimatedCounter = ({ from = 0, to, duration = 2, className = '', ...props }) => {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={className}
      {...props}
    >
      <motion.span
        initial={{ count: from }}
        animate={{ count: to }}
        transition={{ duration }}
        children={({ count }) => Math.round(count)}
      />
    </motion.span>
  );
};
