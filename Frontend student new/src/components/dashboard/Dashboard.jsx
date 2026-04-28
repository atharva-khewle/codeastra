import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  AnimatedContainer, 
  AnimatedButton, 
  StaggerContainer, 
  StaggerItem,
  FloatingAnimation
} from '../ui/AnimatedComponents';
import StatCard from './StatCard';
import ActivityCalendar from './ActivityCalendar';
import AIFeedbackModal from './AIFeedbackModal';
import { collection, getDocs, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';

const Dashboard = () => {
  const [internships, setInternships] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOptions, setFilterOptions] = useState({
    status: 'all',
    location: 'all',
    paid: 'all'
  });
  const [stats, setStats] = useState({
    activeInternships: 0,
    totalApplications: 0,
    interviewStage: 0,
    acceptanceRate: 0
  });
  const [activityData, setActivityData] = useState([]);
  const [userName, setUserName] = useState('Student');
  const [isAIFeedbackOpen, setIsAIFeedbackOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uniqueLocations, setUniqueLocations] = useState([]);
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      setLoading(true);
      fetchUserProfile();
      const unsubscribe = setupInternshipsListener();
      fetchStats();
      fetchActivityData();
      
      return () => {
        unsubscribe && unsubscribe();
      };
    }
  }, [currentUser]);

  // Extract unique locations from internships data
  useEffect(() => {
    if (internships.length > 0) {
      const locations = internships
        .map(internship => internship.location?.toLowerCase())
        .filter(location => location) // Remove undefined/null
        .filter((location, index, self) => self.indexOf(location) === index) // Get unique
        .sort();
      setUniqueLocations(['remote', ...locations]);
    }
  }, [internships]);

  const fetchUserProfile = async () => {
    try {
      // Get user profile from Firestore if it exists
      if (currentUser) {
        const userRef = collection(db, 'users');
        const q = query(userRef, where('uid', '==', currentUser.uid));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          setUserName(userData.displayName || currentUser.displayName || 'Student');
        } else {
          // Use auth display name as fallback
          setUserName(currentUser.displayName || 'Student');
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setError('Failed to load user profile');
    }
  };

  const setupInternshipsListener = () => {
    try {
      const internshipsRef = collection(db, 'internships');
      // Don't use where clause to avoid index query errors, filter client-side instead
      const q = query(internshipsRef, orderBy('createdAt', 'desc'), limit(50));
      
      return onSnapshot(q, (querySnapshot) => {
        const internshipsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setInternships(internshipsData);
        setLoading(false);
      }, (error) => {
        console.error('Error setting up internships listener:', error);
        setError('Failed to load internships data');
        setLoading(false);
      });
    } catch (error) {
      console.error('Error setting up internships listener:', error);
      setError('Failed to load internships data');
      setLoading(false);
      return null;
    }
  };

  const fetchStats = async () => {
    try {
      // Calculate stats based on internships collection
      const applicationsRef = collection(db, 'applications');
      const applicationsQuery = query(applicationsRef);
      const applicationsSnapshot = await getDocs(applicationsQuery);
      
      const applications = applicationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Calculate metrics from applications data
      const totalApplications = applications.length;
      const activeInternships = internships.filter(i => i.status === 'active').length;
      const interviewStage = applications.filter(a => a.status === 'interview').length;
      const acceptedApplications = applications.filter(a => a.status === 'accepted').length;
      const acceptanceRate = totalApplications > 0 
        ? Math.round((acceptedApplications / totalApplications) * 100) 
        : 0;
      
      setStats({
        activeInternships,
        totalApplications,
        interviewStage,
        acceptanceRate
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('Failed to load statistics');
    }
  };

  const fetchActivityData = async () => {
    try {
      const activitiesRef = collection(db, 'activities');
      try {
        // Try with the complex query first (requires index)
        const q = query(
          activitiesRef, 
          where('userId', '==', currentUser?.uid || 'anonymous'),
          orderBy('date', 'desc'),
          limit(365) // Last year of activity
        );
        
        const querySnapshot = await getDocs(q);
        const activitiesData = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            date: data.date.toDate(), // Convert Firestore timestamp to JS Date
            count: data.count || 1
          };
        });
        
        setActivityData(activitiesData);
      } catch (indexError) {
        console.warn('Index error, falling back to simpler query:', indexError);
        // Fallback to a simpler query that doesn't require the index
        try {
          const simpleQ = query(
            activitiesRef,
            where('userId', '==', currentUser?.uid || 'anonymous')
          );
          
          const simpleSnapshot = await getDocs(simpleQ);
          const simpleActivitiesData = simpleSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
              date: data.date.toDate(), // Convert Firestore timestamp to JS Date
              count: data.count || 1
            };
          });
          
          // Sort manually in JavaScript
          simpleActivitiesData.sort((a, b) => b.date - a.date);
          // Limit to 365 days
          const limitedData = simpleActivitiesData.slice(0, 365);
          
          setActivityData(limitedData);
        } catch (error) {
          console.error('Error with fallback query:', error);
          // If all else fails, generate fake data
          generateFallbackActivityData();
        }
      }
    } catch (error) {
      console.error('Error fetching activity data:', error);
      // Fallback to generated data if Firebase fetch fails
      generateFallbackActivityData();
    }
  };

  const generateFallbackActivityData = () => {
    // Generate random activity data for the past year as fallback
    const today = new Date();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(today.getFullYear() - 1);
    
    const data = [];
    let currentDate = new Date(oneYearAgo);
    
    while (currentDate <= today) {
      // Randomly decide if there was activity on this day (higher probability on weekdays)
      const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 6 = Saturday
      const isWeekday = dayOfWeek > 0 && dayOfWeek < 6;
      const probability = isWeekday ? 0.6 : 0.2;
      
      if (Math.random() < probability) {
        // Randomly assign 1-4 contributions for active days
        const count = Math.floor(Math.random() * 4) + 1;
        data.push({
          date: new Date(currentDate),
          count,
        });
      }
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    setActivityData(data);
  };

  // Function to open AI Feedback modal
  const openAIFeedback = () => {
    setIsAIFeedbackOpen(true);
  };

  // Function to close AI Feedback modal
  const closeAIFeedback = () => {
    setIsAIFeedbackOpen(false);
  };

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilterOptions(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // Apply filters to internships
  const filteredInternships = internships.filter(internship => {
    // Text search filter
    const matchesSearch = 
      searchQuery === '' ||
      internship.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      internship.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      internship.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      internship.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = 
      filterOptions.status === 'all' ||
      internship.status === filterOptions.status;
    
    // Location filter
    const matchesLocation = 
      filterOptions.location === 'all' ||
      (internship.location?.toLowerCase() === filterOptions.location);
    
    // Paid filter
    const matchesPaid = 
      filterOptions.paid === 'all' ||
      (filterOptions.paid === 'paid' && internship.isPaid) ||
      (filterOptions.paid === 'unpaid' && !internship.isPaid);
    
    return matchesSearch && matchesStatus && matchesLocation && matchesPaid;
  });

  const handleInternshipClick = (internshipId) => {
    navigate(`/internships/${internshipId}`);
  };

  const renderInternshipCard = (internship) => (
    <motion.div
      key={internship.id}
      className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => handleInternshipClick(internship.id)}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-secondary-800">{internship.title}</h3>
          <p className="text-secondary-600">{internship.company}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm ${
          internship.status === 'active' ? 'bg-green-100 text-green-800' : 
          internship.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
          'bg-red-100 text-red-800'
        }`}>
          {internship.status}
        </span>
      </div>
      <div className="text-sm text-secondary-500 space-y-2">
        <p className="flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {internship.location}
        </p>
        <p className="flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {internship.stipend ? `₹${internship.stipend}/month` : 'Unpaid'}
        </p>
      </div>
    </motion.div>
  );

  return (
    <AnimatedContainer className="space-y-8">
      {/* Hero Section */}
      <div className="relative rounded-2xl overflow-hidden shadow-xl bg-gradient-to-r from-primary-600 to-primary-800">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80" 
            alt="Students collaborating" 
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        
        {/* Animated Shapes */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white bg-opacity-10"
              initial={{
                x: Math.random() * 100,
                y: Math.random() * 100,
                scale: Math.random() * 0.5 + 0.5
              }}
              animate={{
                x: [null, Math.random() * 100 + 50],
                y: [null, Math.random() * 100 + 50],
                scale: [null, Math.random() * 0.5 + 1]
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut"
              }}
              style={{
                width: `${Math.random() * 200 + 100}px`,
                height: `${Math.random() * 200 + 100}px`,
                left: `${Math.random() * 80}%`,
                top: `${Math.random() * 80}%`
              }}
            />
          ))}
        </div>
        
        <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center">
          {/* Left Content */}
          <div className="md:w-2/3 mb-8 md:mb-0 md:pr-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Welcome back, {userName}!
              </h1>
              <p className="text-primary-100 text-lg mb-6">
                Your journey to landing the perfect internship continues. You have <span className="font-bold text-white">{stats.activeInternships}</span> active internships to explore and <span className="font-bold text-white">{stats.totalApplications}</span> total applications.
              </p>
              {loading ? (
                <div className="flex flex-wrap gap-4">
                  <div className="bg-white/20 w-40 h-12 rounded-lg animate-pulse"></div>
                  <div className="bg-white/10 w-40 h-12 rounded-lg animate-pulse"></div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-4">
                  <AnimatedButton 
                    className="bg-white text-primary-700 hover:bg-primary-50 px-6 py-3 rounded-lg font-medium shadow-lg flex items-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/internship/browse')}
                  >
                    <motion.svg 
                      className="w-5 h-5 mr-2" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                      animate={{ rotate: [0, 10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </motion.svg>
                    Browse Internships
                  </AnimatedButton>
                  <AnimatedButton 
                    className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-700 px-6 py-3 rounded-lg font-medium transition-colors duration-300 flex items-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/applications')}
                  >
                    <motion.svg 
                      className="w-5 h-5 mr-2" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </motion.svg>
                    My Applications
                  </AnimatedButton>
                </div>
              )}
            </motion.div>
          </div>
          
          {/* Right Content - Stats Card */}
          <motion.div 
            className="md:w-1/3 bg-white bg-opacity-10 backdrop-filter backdrop-blur-lg rounded-xl p-6 border border-white border-opacity-20"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <h3 className="text-white text-lg font-semibold mb-4">Your Progress</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-primary-100">Applications</span>
                  <span className="text-white">{stats.totalApplications}/200</span>
                </div>
                <div className="w-full bg-primary-900 bg-opacity-50 rounded-full h-2">
                  <motion.div 
                    className="bg-white h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(stats.totalApplications / 200) * 100}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-primary-100">Interviews</span>
                  <span className="text-white">{stats.interviewStage}/50</span>
                </div>
                <div className="w-full bg-primary-900 bg-opacity-50 rounded-full h-2">
                  <motion.div 
                    className="bg-white h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(stats.interviewStage / 50) * 100}%` }}
                    transition={{ duration: 1, delay: 0.7 }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-primary-100">Profile Completion</span>
                  <span className="text-white">85%</span>
                </div>
                <div className="w-full bg-primary-900 bg-opacity-50 rounded-full h-2">
                  <motion.div 
                    className="bg-white h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: '85%' }}
                    transition={{ duration: 1, delay: 0.9 }}
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-white border-opacity-20">
              <div className="flex items-center">
                <motion.div 
                  className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold mr-3"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {stats.acceptanceRate}%
                </motion.div>
                <div>
                  <p className="text-white text-sm">Acceptance Rate</p>
                  <p className="text-primary-100 text-xs">Above industry average</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <motion.div 
          className="md:col-span-1 space-y-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Profile Card */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-secondary-200">
            <div className="flex items-center space-x-4 mb-4">
              <div className="relative">
                <motion.div 
                  className="w-16 h-16 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center text-white text-xl font-bold"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  {userName.split(' ').map(name => name[0]).join('')}
                </motion.div>
                <motion.div 
                  className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
              <div>
                <h3 className="font-semibold text-secondary-900">{userName}</h3>
                <p className="text-sm text-secondary-500">Computer Science Student</p>
              </div>
            </div>
            
            <div className="pt-4 border-t border-secondary-200">
              <h4 className="text-sm font-medium text-secondary-700 mb-2">Quick Links</h4>
              <ul className="space-y-2">
                <motion.li whileHover={{ x: 5 }} className="transition-all duration-200">
                  <Link to="/profile" className="text-sm flex items-center text-secondary-600 hover:text-primary-600">
                    <span className="mr-2">👤</span> My Profile
                  </Link>
                </motion.li>
                <motion.li whileHover={{ x: 5 }} className="transition-all duration-200">
                  <Link to="/applications" className="text-sm flex items-center text-secondary-600 hover:text-primary-600">
                    <span className="mr-2">📝</span> My Applications
                  </Link>
                </motion.li>
                <motion.li whileHover={{ x: 5 }} className="transition-all duration-200">
                  <Link to="/interviews" className="text-sm flex items-center text-secondary-600 hover:text-primary-600">
                    <span className="mr-2">📅</span> Upcoming Interviews
                  </Link>
                </motion.li>
                <motion.li whileHover={{ x: 5 }} className="transition-all duration-200">
                  <Link to="/saved" className="text-sm flex items-center text-secondary-600 hover:text-primary-600">
                    <span className="mr-2">⭐</span> Saved Internships
                  </Link>
                </motion.li>
              </ul>
            </div>
          </div>
          
          {/* Upcoming Deadlines */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-secondary-200">
            <h3 className="font-semibold text-secondary-900 mb-4 flex items-center">
              <motion.span 
                animate={{ rotate: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="mr-2"
              >
                ⏰
              </motion.span>
              Upcoming Deadlines
            </h3>
            <ul className="space-y-3">
              <li className="border-l-2 border-red-500 pl-3 py-1">
                <p className="text-sm font-medium text-secondary-900">Google Summer Internship</p>
                <p className="text-xs text-red-500">Tomorrow</p>
              </li>
              <li className="border-l-2 border-yellow-500 pl-3 py-1">
                <p className="text-sm font-medium text-secondary-900">Microsoft Research</p>
                <p className="text-xs text-yellow-500">3 days left</p>
              </li>
              <li className="border-l-2 border-green-500 pl-3 py-1">
                <p className="text-sm font-medium text-secondary-900">Amazon SDE Intern</p>
                <p className="text-xs text-green-500">1 week left</p>
              </li>
            </ul>
          </div>
        </motion.div>
        
        {/* Main Content Area */}
        <div className="md:col-span-3 space-y-6">
          {/* Search Bar */}
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex items-center bg-white rounded-lg px-4 py-3 shadow-md border border-secondary-200"
          >
            <motion.svg 
              className="w-5 h-5 text-secondary-400 mr-3" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              animate={{ rotate: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </motion.svg>
            <input
              type="text"
              placeholder="Search internships by title, company, or location..."
              className="bg-transparent text-secondary-800 w-full outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </motion.div>

          {/* Filter Bar */}
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex items-center bg-white rounded-lg px-4 py-3 shadow-md border border-secondary-200"
          >
            <motion.svg 
              className="w-5 h-5 text-secondary-400 mr-3" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              animate={{ rotate: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V10z" />
            </motion.svg>
            <div className="flex items-center space-x-4">
              <select 
                value={filterOptions.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="bg-transparent text-secondary-800 outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <select 
                value={filterOptions.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="bg-transparent text-secondary-800 outline-none"
              >
                <option value="all">All Locations</option>
                {uniqueLocations.map((location, index) => (
                  <option key={index} value={location}>{location.charAt(0).toUpperCase() + location.slice(1)}</option>
                ))}
              </select>
              <select 
                value={filterOptions.paid}
                onChange={(e) => handleFilterChange('paid', e.target.value)}
                className="bg-transparent text-secondary-800 outline-none"
              >
                <option value="all">All Paid Options</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
              </select>
            </div>
          </motion.div>

          {/* AI Feedback Button */}
          <motion.div 
            className="flex justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <FloatingAnimation>
              <AnimatedButton 
                onClick={openAIFeedback}
                className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center font-medium transition-colors duration-200 shadow-lg"
              >
                <motion.svg 
                  className="w-5 h-5 mr-2" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                  animate={{ 
                    rotate: [0, 0, 10, -10, 0],
                    scale: [1, 1.1, 1, 1.1, 1]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    repeatType: "loop" 
                  }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </motion.svg>
                AI Feedback
              </AnimatedButton>
            </FloatingAnimation>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard title="Active Internships" value={stats.activeInternships} increase={2} period="last month" index={0} />
            <StatCard title="Total Applications" value={stats.totalApplications} increase={12} period="last month" index={1} />
            <StatCard title="Interview Stage" value={stats.interviewStage} increase={5} period="last month" index={2} />
            <StatCard title="Acceptance Rate" value={stats.acceptanceRate} increase={2.5} period="last month" index={3} />
          </div>

          {/* Activity Calendar */}
          <ActivityCalendar data={activityData} />

          {/* Internships List */}
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              // Loading skeleton
              Array(6).fill().map((_, index) => (
                <StaggerItem key={`skeleton-${index}`} index={index}>
                  <div className="bg-white rounded-lg shadow-md border border-secondary-200 p-5 h-48">
                    <div className="animate-pulse">
                      <div className="h-4 bg-secondary-200 rounded w-3/4 mb-4"></div>
                      <div className="h-3 bg-secondary-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-secondary-200 rounded w-2/3 mb-4"></div>
                      <div className="h-24 bg-secondary-100 rounded mb-4"></div>
                      <div className="flex justify-between">
                        <div className="h-3 bg-secondary-200 rounded w-1/4"></div>
                        <div className="h-3 bg-secondary-200 rounded w-1/4"></div>
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              ))
            ) : error ? (
              // Error state
              <div className="col-span-full flex flex-col items-center justify-center p-10 bg-red-50 rounded-lg border border-red-200">
                <svg className="w-12 h-12 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <h3 className="text-lg font-medium text-red-800 mb-2">Failed to load internships</h3>
                <p className="text-red-600 mb-4">{error}</p>
                <button 
                  onClick={() => {
                    setError(null);
                    setLoading(true);
                    setupInternshipsListener();
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : filteredInternships.length === 0 ? (
              // Empty state
              <div className="col-span-full flex flex-col items-center justify-center p-10 bg-secondary-50 rounded-lg border border-secondary-200">
                <svg className="w-12 h-12 text-secondary-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-lg font-medium text-secondary-800 mb-2">No internships found</h3>
                <p className="text-secondary-600 mb-4">Try adjusting your filters or search query</p>
                <button 
                  onClick={() => {
                    setSearchQuery('');
                    setFilterOptions({
                      status: 'all',
                      location: 'all',
                      paid: 'all'
                    });
                  }}
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              // Internship cards
              filteredInternships.map((internship, index) => (
                <StaggerItem key={internship.id} index={index}>
                  {renderInternshipCard(internship)}
                </StaggerItem>
              ))
            )}
          </StaggerContainer>
        </div>
      </div>
      {/* AI Feedback Modal */}
      <AIFeedbackModal isOpen={isAIFeedbackOpen} onClose={closeAIFeedback} />
    </AnimatedContainer>
  );
};

export default Dashboard;
