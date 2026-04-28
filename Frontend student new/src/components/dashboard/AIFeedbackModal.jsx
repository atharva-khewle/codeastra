import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedButton } from '../ui/AnimatedComponents';

const AIFeedbackModal = ({ isOpen, onClose }) => {
  const [feedbackType, setFeedbackType] = useState('resume');
  const [isLoading, setIsLoading] = useState(false);
  const [feedbackResult, setFeedbackResult] = useState(null);

  const handleSubmit = () => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setFeedbackResult({
        resume: {
          score: 85,
          strengths: [
            'Strong technical skills section',
            'Clear project descriptions',
            'Good education background'
          ],
          improvements: [
            'Add quantifiable achievements',
            'Tailor resume for specific roles',
            'Improve formatting consistency'
          ]
        },
        application: {
          score: 78,
          strengths: [
            'Relevant experience highlighted',
            'Good cover letter structure',
            'Addressed key requirements'
          ],
          improvements: [
            'Emphasize results more than responsibilities',
            'Add more specific examples',
            'Proofread for grammar issues'
          ]
        },
        interview: {
          score: 72,
          strengths: [
            'Good technical knowledge',
            'Clear communication style',
            'Positive attitude'
          ],
          improvements: [
            'Practice more behavioral questions',
            'Improve problem-solving approach',
            'Work on concise answers'
          ]
        }
      }[feedbackType]);
    }, 2000);
  };

  const resetFeedback = () => {
    setFeedbackResult(null);
  };

  const modalVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        type: 'spring',
        stiffness: 300,
        damping: 30
      }
    },
    exit: { 
      opacity: 0, 
      y: 50, 
      scale: 0.95,
      transition: { 
        duration: 0.2
      }
    }
  };

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
          />
          
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div 
              className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-secondary-900 flex items-center">
                    <motion.span
                      animate={{ 
                        rotate: [0, 0, 10, -10, 0],
                        scale: [1, 1.1, 1, 1.1, 1]
                      }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity, 
                        repeatType: "loop" 
                      }}
                      className="mr-2 text-primary-500"
                    >
                      ⚡
                    </motion.span>
                    AI Feedback Assistant
                  </h2>
                  <button 
                    onClick={onClose}
                    className="text-secondary-500 hover:text-secondary-700"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                {!feedbackResult ? (
                  <>
                    <p className="text-secondary-600 mb-6">
                      Get AI-powered feedback to improve your internship application process. 
                      Select what you'd like feedback on:
                    </p>
                    
                    <div className="space-y-3 mb-6">
                      <div 
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          feedbackType === 'resume' 
                            ? 'border-primary-500 bg-primary-50' 
                            : 'border-secondary-200 hover:border-primary-300'
                        }`}
                        onClick={() => setFeedbackType('resume')}
                      >
                        <div className="flex items-center">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            feedbackType === 'resume' 
                              ? 'border-primary-500' 
                              : 'border-secondary-400'
                          }`}>
                            {feedbackType === 'resume' && (
                              <div className="w-3 h-3 rounded-full bg-primary-500" />
                            )}
                          </div>
                          <span className="ml-3 font-medium text-secondary-800">Resume Feedback</span>
                        </div>
                        <p className="mt-2 text-sm text-secondary-600 pl-8">
                          Get suggestions to improve your resume's impact and relevance
                        </p>
                      </div>
                      
                      <div 
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          feedbackType === 'application' 
                            ? 'border-primary-500 bg-primary-50' 
                            : 'border-secondary-200 hover:border-primary-300'
                        }`}
                        onClick={() => setFeedbackType('application')}
                      >
                        <div className="flex items-center">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            feedbackType === 'application' 
                              ? 'border-primary-500' 
                              : 'border-secondary-400'
                          }`}>
                            {feedbackType === 'application' && (
                              <div className="w-3 h-3 rounded-full bg-primary-500" />
                            )}
                          </div>
                          <span className="ml-3 font-medium text-secondary-800">Application Feedback</span>
                        </div>
                        <p className="mt-2 text-sm text-secondary-600 pl-8">
                          Analyze your application materials for better results
                        </p>
                      </div>
                      
                      <div 
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          feedbackType === 'interview' 
                            ? 'border-primary-500 bg-primary-50' 
                            : 'border-secondary-200 hover:border-primary-300'
                        }`}
                        onClick={() => setFeedbackType('interview')}
                      >
                        <div className="flex items-center">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            feedbackType === 'interview' 
                              ? 'border-primary-500' 
                              : 'border-secondary-400'
                          }`}>
                            {feedbackType === 'interview' && (
                              <div className="w-3 h-3 rounded-full bg-primary-500" />
                            )}
                          </div>
                          <span className="ml-3 font-medium text-secondary-800">Interview Preparation</span>
                        </div>
                        <p className="mt-2 text-sm text-secondary-600 pl-8">
                          Get tips to improve your interview performance
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex justify-end">
                      <AnimatedButton
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center font-medium transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isLoading ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Analyzing...
                          </>
                        ) : (
                          <>
                            Get Feedback
                          </>
                        )}
                      </AnimatedButton>
                    </div>
                  </>
                ) : (
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 text-primary-600 mb-4">
                        <motion.svg 
                          className="w-8 h-8" 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1, rotate: 360 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </motion.svg>
                      </div>
                      <h3 className="text-lg font-semibold text-secondary-900 mb-1">
                        {feedbackType === 'resume' && 'Resume Feedback'}
                        {feedbackType === 'application' && 'Application Feedback'}
                        {feedbackType === 'interview' && 'Interview Preparation'}
                      </h3>
                      <div className="flex justify-center items-center mb-4">
                        <div className="w-full max-w-[200px] bg-secondary-200 rounded-full h-2.5">
                          <motion.div 
                            className="h-2.5 rounded-full bg-primary-600"
                            initial={{ width: 0 }}
                            animate={{ width: `${feedbackResult.score}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                          />
                        </div>
                        <span className="ml-3 text-lg font-semibold text-primary-600">{feedbackResult.score}%</span>
                      </div>
                      <p className="text-secondary-600 text-sm">
                        {feedbackResult.score >= 80 ? 'Excellent! You\'re on the right track.' : 
                         feedbackResult.score >= 60 ? 'Good progress, with some areas to improve.' : 
                         'There are several areas where you can improve.'}
                      </p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-secondary-900 mb-2 flex items-center">
                        <span className="text-green-500 mr-2">✓</span> Strengths
                      </h4>
                      <ul className="space-y-2 pl-6">
                        {feedbackResult.strengths.map((strength, index) => (
                          <motion.li 
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="text-secondary-700"
                          >
                            • {strength}
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-secondary-900 mb-2 flex items-center">
                        <span className="text-yellow-500 mr-2">!</span> Areas to Improve
                      </h4>
                      <ul className="space-y-2 pl-6">
                        {feedbackResult.improvements.map((improvement, index) => (
                          <motion.li 
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + (index * 0.1) }}
                            className="text-secondary-700"
                          >
                            • {improvement}
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="flex justify-end space-x-3 pt-4">
                      <AnimatedButton
                        onClick={resetFeedback}
                        className="bg-secondary-100 hover:bg-secondary-200 text-secondary-700 px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                      >
                        Try Another
                      </AnimatedButton>
                      <AnimatedButton
                        onClick={onClose}
                        className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                      >
                        Done
                      </AnimatedButton>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AIFeedbackModal;
