import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import Background3D from '../ui/Background3D';
import { AnimatedButton, AnimatedText, PulseAnimation } from '../ui/AnimatedComponents';

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { currentUser, logout } = useAuth();
  const location = useLocation();

  const navigationItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/interview-prep', label: 'Interview Prep', icon: '🎯' },
    { path: '/roadmap', label: 'Roadmap', icon: '🗺️' },
    { path: '/applications', label: 'My Applications', icon: '📝' },
    { path: '/tasks', label: 'My Tasks', icon: '✅' },
    { path: '/profile', label: 'Profile', icon: '👤' },
  ];

  // Sidebar animation variants
  const sidebarVariants = {
    open: { width: '16rem', transition: { duration: 0.3, ease: 'easeOut' } },
    closed: { width: '5rem', transition: { duration: 0.3, ease: 'easeOut' } }
  };

  // Navigation item animation variants
  const navItemVariants = {
    hover: { 
      backgroundColor: 'rgba(0, 68, 153, 0.9)',
      scale: 1.03,
      x: 5,
      transition: { type: 'spring', stiffness: 400, damping: 10 }
    }
  };

  return (
    <div className="flex h-screen bg-secondary-50 overflow-hidden">
      {/* 3D Background */}
      <Background3D opacity={0.15} />
      
      {/* Sidebar */}
      <motion.aside 
        variants={sidebarVariants}
        animate={isSidebarOpen ? 'open' : 'closed'}
        className="bg-primary-600 text-white z-10 shadow-xl"
      >
        <div className="p-4">
          <AnimatedText className="text-xl font-bold flex items-center">
            <PulseAnimation className="mr-2">
              <span className="text-2xl">⚡</span>
            </PulseAnimation>
            {isSidebarOpen && <span>CodeAstra</span>}
          </AnimatedText>
          <AnimatedButton 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="mt-4 p-2 hover:bg-primary-700 rounded transition-colors"
          >
            {isSidebarOpen ? '◀' : '▶'}
          </AnimatedButton>
        </div>
        <motion.nav className="mt-8">
          {navigationItems.map((item) => (
            <motion.div key={item.path} whileHover="hover">
              <motion.div
                variants={navItemVariants}
                className={`relative ${location.pathname === item.path ? 'bg-primary-700' : ''}`}
              >
                {location.pathname === item.path && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute left-0 top-0 w-1 h-full bg-white"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                )}
                <Link
                  to={item.path}
                  className="flex items-center p-4"
                >
                  <span className="text-xl">{item.icon}</span>
                  {isSidebarOpen && (
                    <motion.span 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="ml-4"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </Link>
              </motion.div>
            </motion.div>
          ))}
        </motion.nav>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <motion.header 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-primary-500 text-white p-4 shadow-lg z-10"
        >
          <div className="flex justify-between items-center">
            <motion.h2 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="text-xl"
            >
              Welcome, {currentUser?.displayName || 'User'}
            </motion.h2>
            <AnimatedButton
              onClick={logout}
              className="px-4 py-2 bg-primary-700 hover:bg-primary-800 rounded transition-colors shadow-md"
            >
              Logout
            </AnimatedButton>
          </div>
        </motion.header>

        {/* Main Content Area with page transitions */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-secondary-50 text-secondary-900 p-6 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Layout;
