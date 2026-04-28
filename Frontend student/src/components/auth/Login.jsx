import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import AnimatedLogo from '../ui/AnimatedLogo';

const Login = () => {
  const { currentUser, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.2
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 relative overflow-hidden">
      {/* Background animated elements */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white bg-opacity-5"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              scale: Math.random() * 0.5 + 0.5
            }}
            animate={{
              y: [null, Math.random() * -500 - 100],
              opacity: [0, 0.5, 0]
            }}
            transition={{
              duration: Math.random() * 10 + 15,
              repeat: Infinity,
              repeatType: "loop",
              ease: "linear",
              delay: Math.random() * 10
            }}
            style={{
              width: `${Math.random() * 100 + 20}px`,
              height: `${Math.random() * 100 + 20}px`
            }}
          />
        ))}
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="bg-white bg-opacity-10 backdrop-blur-lg p-10 rounded-2xl shadow-2xl w-full max-w-md z-10 border border-white border-opacity-20"
      >
        <motion.div 
          variants={itemVariants}
          className="flex flex-col items-center mb-8"
        >
          <AnimatedLogo size={80} className="mb-4" />
          <motion.h1 
            className="text-3xl font-bold text-white text-center"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            CodeAstra
          </motion.h1>
          <motion.p 
            className="text-primary-100 mt-2 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            Your gateway to tech internships
          </motion.p>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="space-y-6"
        >
          <motion.button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-white text-primary-900 py-4 px-4 rounded-xl hover:bg-primary-50 transition-colors font-medium shadow-lg"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            <img
              src="https://www.google.com/favicon.ico"
              alt="Google"
              className="w-5 h-5"
            />
            <span>Continue with Google</span>
          </motion.button>

          <motion.div 
            variants={itemVariants}
            className="pt-4"
          >
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white border-opacity-20"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-transparent text-primary-100">or</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            variants={itemVariants}
            className="grid grid-cols-2 gap-4"
          >
            <motion.button
              className="flex items-center justify-center gap-2 bg-primary-700 text-white py-3 px-4 rounded-xl hover:bg-primary-600 transition-colors shadow-md"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="text-lg">👨‍💻</span>
              <span>Demo Mode</span>
            </motion.button>
            
            <motion.button
              className="flex items-center justify-center gap-2 bg-secondary-700 text-white py-3 px-4 rounded-xl hover:bg-secondary-600 transition-colors shadow-md"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="text-lg">❓</span>
              <span>Help</span>
            </motion.button>
          </motion.div>

          <motion.p 
            variants={itemVariants}
            className="text-primary-100 text-center text-sm mt-6"
          >
            Sign in to browse and apply for internships, track applications, and get AI-powered feedback
          </motion.p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;
