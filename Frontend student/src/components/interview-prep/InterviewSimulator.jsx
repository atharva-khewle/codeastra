import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const InterviewSimulator = () => {
  const [selectedCategory, setSelectedCategory] = useState('technical');
  
  const interviewCategories = [
    { id: 'technical', name: 'Technical Interview', icon: '💻', description: 'Practice coding and technical questions' },
    { id: 'hr', name: 'HR Interview', icon: '👥', description: 'Practice common HR and behavioral questions' },
    { id: 'system-design', name: 'System Design', icon: '🏗️', description: 'Practice system design interviews' },
  ];
  
  const technicalQuestions = [
    'Explain the difference between arrays and linked lists',
    'What is the time complexity of quicksort?',
    'Explain how recursion works',
    'What is the difference between a stack and a queue?',
  ];
  
  const hrQuestions = [
    'Tell me about yourself',
    'Where do you see yourself in 5 years?',
    'What are your strengths and weaknesses?',
    'Why do you want to work at our company?',
  ];
  
  const systemDesignQuestions = [
    'Design a URL shortener service',
    'Design a social media platform',
    'Design a distributed file storage system',
    'Design a ride-sharing application',
  ];
  
  const getQuestionsForCategory = (categoryId) => {
    switch(categoryId) {
      case 'technical':
        return technicalQuestions;
      case 'hr':
        return hrQuestions;
      case 'system-design':
        return systemDesignQuestions;
      default:
        return [];
    }
  };
  
  return (
    <div className="bg-gray-900 text-white min-h-screen p-6">
      <h1 className="text-3xl font-bold mb-8">Interview Simulator</h1>
      
      {/* Category Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {interviewCategories.map((category) => (
          <motion.div
            key={category.id}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedCategory(category.id)}
            className={`p-4 rounded-lg cursor-pointer transition-colors ${
              selectedCategory === category.id ? 'bg-purple-700' : 'bg-gray-800 hover:bg-gray-700'
            }`}
          >
            <div className="flex items-center">
              <span className="text-2xl mr-3">{category.icon}</span>
              <div>
                <h3 className="font-semibold">{category.name}</h3>
                <p className="text-sm text-gray-300">{category.description}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* Question List */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">
          {interviewCategories.find(c => c.id === selectedCategory)?.name} Questions
        </h2>
        
        <div className="space-y-3">
          {getQuestionsForCategory(selectedCategory).map((question, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gray-700 p-4 rounded-lg"
            >
              <p>{question}</p>
              {selectedCategory === 'hr' && (
                <Link 
                  to="/interview-simulator" 
                  className="mt-2 inline-block text-purple-400 hover:text-purple-300"
                >
                  Practice with video →
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Start Simulator Button */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="mt-8 text-center"
      >
        <Link
          to={selectedCategory === 'hr' ? '/interview-simulator' : '#'}
          className={`inline-block px-8 py-4 rounded-lg font-semibold text-lg ${
            selectedCategory === 'hr'
              ? 'bg-purple-600 hover:bg-purple-500'
              : 'bg-gray-700 cursor-not-allowed'
          }`}
        >
          {selectedCategory === 'hr' ? 'Start Video Interview' : 'Coming Soon'}
        </Link>
        {selectedCategory !== 'hr' && (
          <p className="text-gray-400 mt-2">
            Video interviews are currently only available for HR interviews
          </p>
        )}
      </motion.div>
    </div>
  );
};

export default InterviewSimulator;
