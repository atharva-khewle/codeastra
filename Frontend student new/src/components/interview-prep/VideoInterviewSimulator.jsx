import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import VideoPlayer from '../VideoPlayer';

const VideoInterviewSimulator = () => {
  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <div className="container mx-auto p-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 flex items-center"
        >
          <Link 
            to="/interview-prep" 
            className="text-gray-300 hover:text-white mr-4"
          >
            ← Back to Interview Prep
          </Link>
          <h1 className="text-3xl font-bold">HR Interview Simulator</h1>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <VideoPlayer />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mt-8 bg-gray-800 rounded-lg p-6"
        >
          <h2 className="text-xl font-semibold mb-4">How to Use the Interview Simulator</h2>
          <ul className="list-disc list-inside space-y-2 text-gray-300">
            <li>Click "Start Interview" to begin the simulation</li>
            <li>Answer each question naturally as you would in a real interview</li>
            <li>The system will record your responses and analyze your confidence level</li>
            <li>After each question, you'll receive feedback on your performance</li>
            <li>Use the "Next Question" button to move to the next interview question</li>
            <li>Click "End Interview" at any time to finish the session</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
};

export default VideoInterviewSimulator;
