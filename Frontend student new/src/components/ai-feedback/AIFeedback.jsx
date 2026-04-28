import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { motion } from 'framer-motion';
import { 
  AnimatedContainer, 
  StaggerContainer, 
  StaggerItem, 
  AnimatedButton,
  AnimatedText,
  PulseAnimation
} from '../ui/AnimatedComponents';

// Import Google Generative AI
import { GoogleGenerativeAI } from "@google/generative-ai";

const AIFeedback = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState({
    resume: '',
    technicalSkills: '',
    interviewReadiness: '',
    learningPath: '',
    recommendations: []
  });
  const [isAIGenerated, setIsAIGenerated] = useState(false);

  useEffect(() => {
    const fetchUserDataAndGenerateFeedback = async () => {
      if (!currentUser) return;
      
      try {
        setLoading(true);
        
        // Fetch user data from Firestore
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          const userData = userDoc.data();
          
          try {
            // Generate AI feedback based on user data
            const aiResponse = await generateAIFeedback(userData);
            
            // Parse the AI response
            const parsedFeedback = parseAIResponse(aiResponse);
            setFeedback(parsedFeedback);
            setIsAIGenerated(true);
          } catch (aiError) {
            console.error('Error with AI generation:', aiError);
            // Fall back to default feedback if AI generation fails
            setFeedback(getDefaultFeedback());
            setIsAIGenerated(false);
          }
        } else {
          // If no user data exists, use default feedback
          setFeedback(getDefaultFeedback());
          setIsAIGenerated(false);
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError('Failed to load AI feedback. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserDataAndGenerateFeedback();
  }, [currentUser]);

  const getDefaultFeedback = () => {
    return {
      resume: 'Your resume has a strong technical section, but you could improve your project descriptions to highlight specific outcomes and metrics.',
      technicalSkills: 'Based on your profile, we recommend focusing on improving your knowledge of data structures and algorithms, particularly in areas of dynamic programming and graph algorithms.',
      interviewReadiness: 'Your performance in mock interviews shows strength in problem-solving but opportunities for improvement in system design explanations.',
      learningPath: 'Based on your career goals in full-stack development, we recommend completing the Advanced React patterns course and exploring serverless architecture implementations.',
      recommendations: [
        'Complete the "System Design Interview" course (12 hours remaining)',
        'Practice 5 more medium-level data structure problems',
        'Update your GitHub profile with your latest projects',
        'Schedule a mock interview session for next week'
      ]
    };
  };

  const generateAIFeedback = async (userData) => {
    try {
      // Initialize the Gemini API with the API key
      // In production, this should be stored in environment variables
      const apiKey = process.env.REACT_APP_GEMINI_API_KEY || "YOUR_API_KEY_HERE";
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // Get the generative model
      const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
      });
      
      // Configuration for the generation
      const generationConfig = {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: "text/plain",
      };
      
      // Create a system prompt based on the user data
      const systemPrompt = createSystemPrompt(userData);
      
      // Start a chat session
      const chatSession = model.startChat({
        generationConfig,
        history: [
          {
            role: "user",
            parts: [{ text: systemPrompt }],
          },
        ],
      });
      
      // Send a message to get feedback
      const result = await chatSession.sendMessage("Generate personalized feedback for my career development and interview preparation based on my profile.");
      
      return result.response.text();
    } catch (error) {
      console.error('Error generating AI feedback:', error);
      throw error;
    }
  };
  
  const createSystemPrompt = (userData) => {
    // Create a detailed system prompt based on user data
    return `
      You are an AI career coach and technical interview preparation assistant. 
      You are analyzing a student's profile with the following information:
      
      Name: ${userData.displayName || 'User'}
      Skills: ${userData.skills?.join(', ') || 'Not specified'}
      Experience: ${userData.experience || 'Not specified'}
      Education: ${userData.education || 'Not specified'}
      Projects: ${userData.projects?.join(', ') || 'Not specified'}
      Career Goals: ${userData.careerGoals || 'Not specified'}
      
      Please provide personalized feedback in the following areas:
      1. Resume Analysis: Evaluate their resume and suggest improvements.
      2. Technical Skills: Recommend skills to develop based on their career goals.
      3. Interview Readiness: Assess their readiness for technical interviews.
      4. Learning Path: Suggest a learning path aligned with their career goals.
      5. Recommendations: Provide 4 specific actionable recommendations.
      
      Format your response in a structured way that can be easily parsed into these categories.
      Use the format:
      
      RESUME_ANALYSIS: Your feedback here.
      TECHNICAL_SKILLS: Your feedback here.
      INTERVIEW_READINESS: Your feedback here.
      LEARNING_PATH: Your feedback here.
      RECOMMENDATIONS:
      - Recommendation 1
      - Recommendation 2
      - Recommendation 3
      - Recommendation 4
    `;
  };
  
  const parseAIResponse = (response) => {
    try {
      // Extract sections from the AI response
      const resumeMatch = response.match(/RESUME_ANALYSIS:(.*?)(?=TECHNICAL_SKILLS:|$)/s);
      const technicalMatch = response.match(/TECHNICAL_SKILLS:(.*?)(?=INTERVIEW_READINESS:|$)/s);
      const interviewMatch = response.match(/INTERVIEW_READINESS:(.*?)(?=LEARNING_PATH:|$)/s);
      const learningMatch = response.match(/LEARNING_PATH:(.*?)(?=RECOMMENDATIONS:|$)/s);
      const recommendationsMatch = response.match(/RECOMMENDATIONS:(.*?)$/s);
      
      // Extract recommendations as an array
      let recommendations = [];
      if (recommendationsMatch && recommendationsMatch[1]) {
        recommendations = recommendationsMatch[1]
          .split('-')
          .map(item => item.trim())
          .filter(item => item.length > 0);
      }
      
      return {
        resume: resumeMatch ? resumeMatch[1].trim() : 'No resume analysis available.',
        technicalSkills: technicalMatch ? technicalMatch[1].trim() : 'No technical skills feedback available.',
        interviewReadiness: interviewMatch ? interviewMatch[1].trim() : 'No interview readiness feedback available.',
        learningPath: learningMatch ? learningMatch[1].trim() : 'No learning path recommendations available.',
        recommendations: recommendations.length > 0 ? recommendations : [
          'Complete a relevant online course',
          'Practice coding problems regularly',
          'Update your portfolio with recent projects',
          'Network with professionals in your field'
        ]
      };
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return getDefaultFeedback();
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div 
          animate={{ 
            rotate: 360,
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            rotate: { duration: 1.5, repeat: Infinity, ease: "linear" },
            scale: { duration: 1, repeat: Infinity, repeatType: "reverse" }
          }}
          className="rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-500"
        />
      </div>
    );
  }

  if (error) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-6 shadow-md"
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <h3 className="text-lg font-medium">Error</h3>
          <p className="mt-2">{error}</p>
          <AnimatedButton 
            onClick={handleBack}
            className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg shadow-md hover:bg-primary-600 transition-colors"
          >
            Back to Dashboard
          </AnimatedButton>
        </motion.div>
      </motion.div>
    );
  }

  // Animation variants for feedback sections
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 24 }
    }
  };

  return (
    <AnimatedContainer className="space-y-6">
      <div className="flex items-center justify-between">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="text-2xl font-bold text-secondary-900"
        >
          AI Feedback
        </motion.h1>
        <AnimatedButton 
          onClick={handleBack}
          className="px-4 py-2 bg-secondary-100 hover:bg-secondary-200 text-secondary-800 rounded-lg flex items-center shadow-md"
        >
          <motion.svg 
            className="w-5 h-5 mr-2" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            animate={{ x: [0, -3, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </motion.svg>
          Back to Dashboard
        </AnimatedButton>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="bg-white rounded-lg shadow-lg p-6 border border-secondary-200 overflow-hidden relative"
      >
        {/* Decorative elements */}
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-primary-50 opacity-30" />
        <div className="absolute left-20 -bottom-10 w-32 h-32 rounded-full bg-primary-50 opacity-20" />
        
        <motion.div 
          variants={itemVariants}
          className="flex items-start mb-6 relative z-10"
        >
          <PulseAnimation className="bg-primary-100 p-3 rounded-full mr-4">
            <motion.svg 
              className="w-8 h-8 text-primary-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              animate={{ 
                rotate: [0, 5, 0, -5, 0],
              }}
              transition={{ 
                duration: 5, 
                repeat: Infinity,
                repeatType: "loop" 
              }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </motion.svg>
          </PulseAnimation>
          <div>
            <h2 className="text-xl font-semibold text-secondary-900 flex items-center">
              Personal AI Assistant
              {isAIGenerated && (
                <motion.span 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.3 }}
                  className="ml-2 text-xs bg-green-100 text-green-800 py-1 px-2 rounded-full"
                >
                  Powered by Gemini AI
                </motion.span>
              )}
            </h2>
            <p className="text-secondary-600">
              {isAIGenerated 
                ? "Personalized feedback generated by AI based on your profile data"
                : "Get personalized feedback and recommendations for your learning journey"}
            </p>
          </div>
        </motion.div>

        <StaggerContainer className="space-y-6 relative z-10">
          <StaggerItem>
            <div className="border-l-4 border-primary-500 pl-4 py-2 bg-primary-50 bg-opacity-30 rounded-r-lg">
              <h3 className="font-medium text-secondary-900">Resume Analysis</h3>
              <p className="text-secondary-600 mt-1">{feedback.resume}</p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="border-l-4 border-primary-500 pl-4 py-2 bg-primary-50 bg-opacity-30 rounded-r-lg">
              <h3 className="font-medium text-secondary-900">Technical Skills</h3>
              <p className="text-secondary-600 mt-1">{feedback.technicalSkills}</p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="border-l-4 border-primary-500 pl-4 py-2 bg-primary-50 bg-opacity-30 rounded-r-lg">
              <h3 className="font-medium text-secondary-900">Interview Readiness</h3>
              <p className="text-secondary-600 mt-1">{feedback.interviewReadiness}</p>
            </div>
          </StaggerItem>

          <StaggerItem>
            <div className="border-l-4 border-primary-500 pl-4 py-2 bg-primary-50 bg-opacity-30 rounded-r-lg">
              <h3 className="font-medium text-secondary-900">Learning Path</h3>
              <p className="text-secondary-600 mt-1">{feedback.learningPath}</p>
            </div>
          </StaggerItem>
        </StaggerContainer>

        <motion.div 
          variants={itemVariants}
          className="mt-8 bg-secondary-50 p-6 rounded-lg border border-secondary-200 relative z-10"
        >
          <h3 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center">
            {isAIGenerated ? "AI-Generated Recommendations" : "Personalized Recommendations"}
            <motion.span
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="ml-2 text-primary-500"
            >
              ✨
            </motion.span>
          </h3>
          <ul className="space-y-3">
            {feedback.recommendations.map((recommendation, index) => (
              <motion.li 
                key={index} 
                className="flex items-start"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + (index * 0.1) }}
              >
                <motion.span 
                  className="bg-primary-500 text-white p-1 rounded-full mr-3 flex-shrink-0"
                  whileHover={{ scale: 1.2, rotate: 10 }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </motion.span>
                <span className="text-secondary-700">{recommendation}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
        
        {!isAIGenerated && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="mt-4 text-center text-sm text-secondary-500"
          >
            <p>Note: This is sample feedback. Connect your profile to receive AI-generated personalized feedback.</p>
          </motion.div>
        )}
      </motion.div>
    </AnimatedContainer>
  );
};

export default AIFeedback;
