import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, increase, period, index }) => {
  // Color variations based on index
  const getGradient = (index) => {
    const gradients = [
      'from-blue-500 to-indigo-600',
      'from-green-500 to-teal-600',
      'from-purple-500 to-pink-600',
      'from-yellow-500 to-orange-600'
    ];
    return gradients[index % gradients.length];
  };

  // Icon variations based on index
  const getIcon = (index) => {
    const icons = [
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />,
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />,
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    ];
    return icons[index % icons.length];
  };

  return (
    <motion.div 
      className="bg-white rounded-xl shadow-md overflow-hidden border border-secondary-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 * index }}
      whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
    >
      <div className="p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-medium text-secondary-600">{title}</h3>
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getGradient(index)} flex items-center justify-center`}>
            <motion.svg 
              className="w-4 h-4 text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              animate={{ 
                rotate: [0, 5, 0, -5, 0],
                scale: [1, 1.1, 1, 1.1, 1]
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity, 
                repeatType: "loop" 
              }}
            >
              {getIcon(index)}
            </motion.svg>
          </div>
        </div>
        <div className="flex items-baseline">
          <p className="text-2xl font-bold text-secondary-900">{value}</p>
          <motion.div 
            className="ml-2 flex items-center text-xs font-medium text-green-600"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + (0.1 * index) }}
          >
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            {increase}%
            <span className="ml-1 text-secondary-500">{period}</span>
          </motion.div>
        </div>
      </div>
      <div className={`h-1 bg-gradient-to-r ${getGradient(index)}`}></div>
    </motion.div>
  );
};

export default StatCard;
