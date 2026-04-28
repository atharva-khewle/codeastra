import React, { useState, useEffect } from 'react';

const Roadmap = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedPath, setSelectedPath] = useState(null);
  const [userProgress, setUserProgress] = useState({});

  // Courses data - main categories
  const courses = [
    {
      id: 'web-dev',
      name: 'Web Development',
      icon: '🌐',
      description: 'Learn to build modern web applications using the latest technologies and frameworks.',
    },
    {
      id: 'cybersecurity',
      name: 'Cybersecurity',
      icon: '🔒',
      description: 'Develop skills to protect systems, networks, and programs from digital attacks.',
    },
    {
      id: 'data-science',
      name: 'Data Science',
      icon: '📊',
      description: 'Learn to extract knowledge and insights from structured and unstructured data.',
    },
    {
      id: 'cloud-computing',
      name: 'Cloud Computing',
      icon: '☁️',
      description: 'Master cloud platforms, services, and infrastructure management.',
    },
    {
      id: 'mobile-dev',
      name: 'Mobile Development',
      icon: '📱',
      description: 'Build native and cross-platform mobile applications for iOS and Android.',
    },
  ];

  // Career paths based on course selection
  const careerPaths = {
    'web-dev': [
      {
        id: 'frontend',
        name: 'Frontend Developer',
        icon: '🎨',
        description: 'Specialize in creating user interfaces and experiences for web applications.',
        steps: [
          { id: 1, name: 'HTML, CSS & JavaScript Fundamentals', duration: '6 weeks', status: 'completed' },
          { id: 2, name: 'React.js Development', duration: '8 weeks', status: 'completed' },
          { id: 3, name: 'State Management with Redux', duration: '4 weeks', status: 'in-progress' },
          { id: 4, name: 'TypeScript Integration', duration: '3 weeks', status: 'upcoming' },
          { id: 5, name: 'Advanced UI/UX Principles', duration: '5 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'backend',
        name: 'Backend Developer',
        icon: '⚙️',
        description: 'Focus on server-side logic, databases, and application architecture.',
        steps: [
          { id: 1, name: 'Server-Side Programming (Node.js)', duration: '8 weeks', status: 'completed' },
          { id: 2, name: 'Database Design & Management', duration: '6 weeks', status: 'in-progress' },
          { id: 3, name: 'API Development with Express', duration: '5 weeks', status: 'upcoming' },
          { id: 4, name: 'Authentication & Authorization', duration: '4 weeks', status: 'upcoming' },
          { id: 5, name: 'Microservices Architecture', duration: '6 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'fullstack',
        name: 'Full Stack Developer',
        icon: '🔄',
        description: 'Master both frontend and backend technologies to build complete web applications.',
        steps: [
          { id: 1, name: 'Frontend & Backend Fundamentals', duration: '12 weeks', status: 'completed' },
          { id: 2, name: 'Modern JavaScript Framework (React)', duration: '8 weeks', status: 'completed' },
          { id: 3, name: 'Server-Side Development with Node.js', duration: '8 weeks', status: 'in-progress' },
          { id: 4, name: 'Database Integration (SQL & NoSQL)', duration: '6 weeks', status: 'upcoming' },
          { id: 5, name: 'Fullstack Project Implementation', duration: '10 weeks', status: 'upcoming' },
        ],
      },
    ],
    'cybersecurity': [
      {
        id: 'red-team',
        name: 'Red Team (Offensive Security)',
        icon: '🚨',
        description: 'Focus on penetration testing, vulnerability assessment, and ethical hacking.',
        steps: [
          { id: 1, name: 'Network Fundamentals & Security Concepts', duration: '6 weeks', status: 'completed' },
          { id: 2, name: 'Vulnerability Assessment', duration: '5 weeks', status: 'completed' },
          { id: 3, name: 'Penetration Testing Techniques', duration: '8 weeks', status: 'in-progress' },
          { id: 4, name: 'Exploit Development', duration: '6 weeks', status: 'upcoming' },
          { id: 5, name: 'Advanced Red Team Operations', duration: '10 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'blue-team',
        name: 'Blue Team (Defensive Security)',
        icon: '🛡️',
        description: 'Specialize in threat detection, incident response, and security monitoring.',
        steps: [
          { id: 1, name: 'Security Fundamentals & Compliance', duration: '6 weeks', status: 'completed' },
          { id: 2, name: 'Security Monitoring & SIEM', duration: '8 weeks', status: 'in-progress' },
          { id: 3, name: 'Threat Detection & Analysis', duration: '6 weeks', status: 'upcoming' },
          { id: 4, name: 'Incident Response Planning', duration: '5 weeks', status: 'upcoming' },
          { id: 5, name: 'Digital Forensics', duration: '8 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'security-analyst',
        name: 'Security Analyst',
        icon: '🔍',
        description: 'Analyze security measures and implement improvements to protect information systems.',
        steps: [
          { id: 1, name: 'Information Security Fundamentals', duration: '8 weeks', status: 'completed' },
          { id: 2, name: 'Risk Assessment & Management', duration: '6 weeks', status: 'in-progress' },
          { id: 3, name: 'Security Controls & Frameworks', duration: '5 weeks', status: 'upcoming' },
          { id: 4, name: 'Compliance & Governance', duration: '4 weeks', status: 'upcoming' },
          { id: 5, name: 'Security Architecture & Design', duration: '7 weeks', status: 'upcoming' },
        ],
      },
    ],
    'data-science': [
      {
        id: 'data-analyst',
        name: 'Data Analyst',
        icon: '📈',
        description: 'Interpret data and provide business insights through analysis and visualization.',
        steps: [
          { id: 1, name: 'Data Analysis Fundamentals', duration: '6 weeks', status: 'completed' },
          { id: 2, name: 'Statistical Methods', duration: '5 weeks', status: 'completed' },
          { id: 3, name: 'Data Visualization & Reporting', duration: '7 weeks', status: 'in-progress' },
          { id: 4, name: 'SQL & Database Queries', duration: '6 weeks', status: 'upcoming' },
          { id: 5, name: 'Business Intelligence Tools', duration: '8 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'machine-learning',
        name: 'Machine Learning Engineer',
        icon: '🤖',
        description: 'Develop algorithms and models that enable systems to learn from data.',
        steps: [
          { id: 1, name: 'Machine Learning Fundamentals', duration: '8 weeks', status: 'completed' },
          { id: 2, name: 'Supervised & Unsupervised Learning', duration: '10 weeks', status: 'in-progress' },
          { id: 3, name: 'Neural Networks & Deep Learning', duration: '12 weeks', status: 'upcoming' },
          { id: 4, name: 'Model Deployment & MLOps', duration: '6 weeks', status: 'upcoming' },
          { id: 5, name: 'Advanced ML Projects', duration: '10 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'data-engineer',
        name: 'Data Engineer',
        icon: '🔧',
        description: 'Build infrastructure and tools for data generation, transformation, and management.',
        steps: [
          { id: 1, name: 'Data Engineering Fundamentals', duration: '6 weeks', status: 'completed' },
          { id: 2, name: 'Data Warehousing', duration: '8 weeks', status: 'in-progress' },
          { id: 3, name: 'ETL Pipeline Development', duration: '7 weeks', status: 'upcoming' },
          { id: 4, name: 'Big Data Technologies', duration: '9 weeks', status: 'upcoming' },
          { id: 5, name: 'Stream Processing', duration: '6 weeks', status: 'upcoming' },
        ],
      },
    ],
    'cloud-computing': [
      {
        id: 'cloud-architect',
        name: 'Cloud Architect',
        icon: '🏗️',
        description: 'Design and implement cloud infrastructure and solutions for organizations.',
        steps: [
          { id: 1, name: 'Cloud Computing Fundamentals', duration: '6 weeks', status: 'completed' },
          { id: 2, name: 'Infrastructure as Code', duration: '5 weeks', status: 'completed' },
          { id: 3, name: 'Multi-Cloud Strategies', duration: '7 weeks', status: 'in-progress' },
          { id: 4, name: 'Cloud Security & Compliance', duration: '6 weeks', status: 'upcoming' },
          { id: 5, name: 'Enterprise Cloud Architecture', duration: '8 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'devops',
        name: 'DevOps Engineer',
        icon: '⚡',
        description: 'Bridge development and operations to enable continuous delivery and deployment.',
        steps: [
          { id: 1, name: 'DevOps Fundamentals & CI/CD', duration: '8 weeks', status: 'completed' },
          { id: 2, name: 'Configuration Management', duration: '5 weeks', status: 'completed' },
          { id: 3, name: 'Container Orchestration', duration: '6 weeks', status: 'in-progress' },
          { id: 4, name: 'Monitoring & Observability', duration: '4 weeks', status: 'upcoming' },
          { id: 5, name: 'Site Reliability Engineering', duration: '7 weeks', status: 'upcoming' },
        ],
      },
    ],
    'mobile-dev': [
      {
        id: 'ios-dev',
        name: 'iOS Developer',
        icon: '🍎',
        description: 'Develop applications for Apple iOS platform using Swift and related technologies.',
        steps: [
          { id: 1, name: 'Swift Programming', duration: '8 weeks', status: 'completed' },
          { id: 2, name: 'iOS UI Development', duration: '6 weeks', status: 'completed' },
          { id: 3, name: 'iOS App Architecture', duration: '5 weeks', status: 'in-progress' },
          { id: 4, name: 'Core iOS Frameworks', duration: '7 weeks', status: 'upcoming' },
          { id: 5, name: 'Advanced iOS Features & App Store', duration: '6 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'android-dev',
        name: 'Android Developer',
        icon: '🤖',
        description: 'Build applications for the Android platform using Kotlin, Java, and Android SDK.',
        steps: [
          { id: 1, name: 'Kotlin Programming', duration: '7 weeks', status: 'completed' },
          { id: 2, name: 'Android UI Development', duration: '6 weeks', status: 'completed' },
          { id: 3, name: 'Android App Architecture', duration: '5 weeks', status: 'in-progress' },
          { id: 4, name: 'Core Android Libraries', duration: '6 weeks', status: 'upcoming' },
          { id: 5, name: 'Advanced Android Features & Play Store', duration: '7 weeks', status: 'upcoming' },
        ],
      },
      {
        id: 'cross-platform',
        name: 'Cross-Platform Developer',
        icon: '📱',
        description: 'Develop applications that work across multiple mobile platforms using frameworks like React Native or Flutter.',
        steps: [
          { id: 1, name: 'JavaScript/Dart Fundamentals', duration: '6 weeks', status: 'completed' },
          { id: 2, name: 'React Native/Flutter Basics', duration: '8 weeks', status: 'completed' },
          { id: 3, name: 'Cross-Platform UI Components', duration: '7 weeks', status: 'in-progress' },
          { id: 4, name: 'Native Module Integration', duration: '5 weeks', status: 'upcoming' },
          { id: 5, name: 'App Performance & Publishing', duration: '6 weeks', status: 'upcoming' },
        ],
      },
    ],
  };

  // Learning resources for each path
  const learningResources = {
    'web-dev': {
      'frontend': {
        1: 'https://www.freecodecamp.org/learn/responsive-web-design/',
        2: 'https://react.dev/learn',
        3: 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts',
        4: 'https://www.typescriptlang.org/docs/handbook/intro.html',
        5: 'https://www.udemy.com/course/advanced-css-and-sass/'
      },
      'backend': {
        1: 'https://www.freecodecamp.org/news/free-8-hour-node-express-course/',
        2: 'https://www.mongodb.com/docs/manual/tutorial/getting-started/',
        3: 'https://expressjs.com/en/guide/routing.html',
        4: 'https://www.passportjs.org/docs/',
        5: 'https://microservices.io/patterns/microservices.html'
      },
      'fullstack': {
        1: 'https://fullstackopen.com/en/',
        2: 'https://react.dev/learn',
        3: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
        4: 'https://www.mongodb.com/docs/manual/tutorial/getting-started/',
        5: 'https://www.theodinproject.com/paths/full-stack-javascript'
      }
    },
    'cybersecurity': {
      'red-team': {
        1: 'https://tryhackme.com/paths',
        2: 'https://www.hackthebox.com/',
        3: 'https://www.offensive-security.com/pwk-oscp/',
        4: 'https://portswigger.net/web-security',
        5: 'https://www.cybrary.it/course/advanced-penetration-testing/'
      },
      'blue-team': {
        1: 'https://www.splunk.com/en_us/training/free-courses/splunk-fundamentals-1.html',
        2: 'https://www.elastic.co/training/free',
        3: 'https://www.sans.org/blog/the-soc-skills-matrix-part-1/',
        4: 'https://www.incident-response.com/resource/playbooks/',
        5: 'https://www.sans.org/digital-forensics/'
      },
      'security-analyst': {
        1: 'https://www.coursera.org/learn/introduction-cyber-security-capstone',
        2: 'https://www.nist.gov/cyberframework',
        3: 'https://www.isaca.org/resources/cobit',
        4: 'https://www.cisecurity.org/controls/cis-controls-list',
        5: 'https://csrc.nist.gov/Projects/risk-management'
      }
    },
    'data-science': {
      'data-analyst': {
        1: 'https://www.kaggle.com/learn/intro-to-programming',
        2: 'https://www.coursera.org/learn/probability-theory-statistics',
        3: 'https://www.tableau.com/learn/training/elearning',
        4: 'https://www.w3schools.com/sql/',
        5: 'https://powerbi.microsoft.com/en-us/learning/'
      },
      'machine-learning': {
        1: 'https://www.coursera.org/learn/machine-learning',
        2: 'https://www.fast.ai/',
        3: 'https://www.deeplearning.ai/',
        4: 'https://www.tensorflow.org/tutorials',
        5: 'https://huggingface.co/learn/nlp-course/chapter1/1'
      },
      'data-engineer': {
        1: 'https://www.datacamp.com/courses/introduction-to-data-engineering',
        2: 'https://aws.amazon.com/training/learn-about/data-warehousing/',
        3: 'https://www.talend.com/academy/',
        4: 'https://hadoop.apache.org/docs/stable/',
        5: 'https://kafka.apache.org/documentation/'
      }
    },
    'cloud-computing': {
      'cloud-architect': {
        1: 'https://aws.amazon.com/getting-started/',
        2: 'https://learn.hashicorp.com/terraform',
        3: 'https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-multicloud/',
        4: 'https://aws.amazon.com/compliance/resources/',
        5: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html'
      },
      'devops': {
        1: 'https://www.jenkins.io/doc/tutorials/',
        2: 'https://learn.chef.io/',
        3: 'https://kubernetes.io/docs/tutorials/',
        4: 'https://prometheus.io/docs/introduction/overview/',
        5: 'https://sre.google/sre-book/table-of-contents/'
      }
    },
    'mobile-dev': {
      'ios-dev': {
        1: 'https://developer.apple.com/swift/resources/',
        2: 'https://developer.apple.com/tutorials/swiftui',
        3: 'https://www.raywenderlich.com/ios/paths',
        4: 'https://developer.apple.com/documentation/',
        5: 'https://developer.apple.com/app-store/review/guidelines/'
      },
      'android-dev': {
        1: 'https://developer.android.com/courses',
        2: 'https://developer.android.com/develop/ui',
        3: 'https://developer.android.com/guide/components/fundamentals',
        4: 'https://developer.android.com/jetpack',
        5: 'https://developer.android.com/distribute/best-practices/launch'
      },
      'cross-platform': {
        1: 'https://reactnative.dev/docs/getting-started',
        2: 'https://flutter.dev/docs/get-started/install',
        3: 'https://reactnative.dev/docs/components-and-apis',
        4: 'https://reactnative.dev/docs/native-modules-intro',
        5: 'https://flutter.dev/docs/deployment/android'
      }
    }
  };

  // Initialize user progress when component mounts
  useEffect(() => {
    // Initialize empty progress object
    const initialProgress = {};
    
    // For each course in courses
    courses.forEach(course => {
      initialProgress[course.id] = {};
      
      // For each path in the course
      if (careerPaths[course.id]) {
        careerPaths[course.id].forEach(path => {
          initialProgress[course.id][path.id] = {};
          
          // For each step in the path
          path.steps.forEach(step => {
            initialProgress[course.id][path.id][step.id] = {
              status: 'upcoming',
              progress: 0
            };
          });
        });
      }
    });
    
    setUserProgress(initialProgress);
  }, []);

  const handleCourseSelect = (courseId) => {
    setSelectedCourse(courseId);
    setSelectedPath(null);
  };

  const handlePathSelect = (pathId) => {
    setSelectedPath(pathId);
  };

  // Update the progress for a specific step
  const updateStepProgress = (stepId, newProgress) => {
    if (!selectedCourse || !selectedPath) return;
    
    setUserProgress(prevProgress => {
      const updatedProgress = { ...prevProgress };
      
      // Update the progress value
      updatedProgress[selectedCourse][selectedPath][stepId].progress = newProgress;
      
      // Update the status based on progress
      if (newProgress === 100) {
        updatedProgress[selectedCourse][selectedPath][stepId].status = 'completed';
      } else if (newProgress > 0) {
        updatedProgress[selectedCourse][selectedPath][stepId].status = 'in-progress';
      } else {
        updatedProgress[selectedCourse][selectedPath][stepId].status = 'upcoming';
      }
      
      return updatedProgress;
    });
  };

  // Calculate the overall progress for a path
  const calculatePathProgress = (courseId, pathId) => {
    if (!userProgress[courseId] || !userProgress[courseId][pathId]) return 0;
    
    const pathSteps = careerPaths[courseId].find(p => p.id === pathId)?.steps || [];
    if (pathSteps.length === 0) return 0;
    
    const totalProgress = pathSteps.reduce((sum, step) => {
      return sum + (userProgress[courseId][pathId][step.id]?.progress || 0);
    }, 0);
    
    return Math.round(totalProgress / pathSteps.length);
  };

  // Handle clicking on a learning resource
  const handleStartLearning = (courseId, pathId, stepId) => {
    if (!learningResources[courseId] || !learningResources[courseId][pathId] || !learningResources[courseId][pathId][stepId]) {
      alert('Learning resource not available yet. Please check back later.');
      return;
    }
    
    // Open the learning resource in a new tab
    window.open(learningResources[courseId][pathId][stepId], '_blank');
    
    // Update the step status to in-progress if it's not already completed
    if (userProgress[courseId][pathId][stepId].status !== 'completed') {
      updateStepProgress(stepId, 10); // Start with 10% progress when they begin learning
    }
  };

  // Render the pathway steps for a selected career path
  const renderPathwaySteps = () => {
    if (!selectedCourse || !selectedPath || !userProgress[selectedCourse] || !userProgress[selectedCourse][selectedPath]) return null;

    const path = careerPaths[selectedCourse].find(p => p.id === selectedPath);
    if (!path) return null;

    return (
      <div className="bg-white rounded-lg shadow-md border border-secondary-200 p-6 mt-6">
        <h3 className="text-xl font-semibold text-secondary-900 mb-6">Pathway: {path.name}</h3>
        
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-3 top-0 bottom-0 w-1 bg-primary-200"></div>
          
          {/* Timeline steps */}
          <div className="space-y-10">
            {path.steps.map((step, index) => {
              const stepProgress = userProgress[selectedCourse][selectedPath][step.id] || { status: 'upcoming', progress: 0 };
              
              return (
                <div 
                  key={step.id} 
                  className="relative pl-10 cursor-pointer"
                  onClick={() => handleStartLearning(selectedCourse, selectedPath, step.id)}
                >
                  {/* Timeline dot */}
                  <div className={`absolute left-0 w-7 h-7 rounded-full flex items-center justify-center ${
                    stepProgress.status === 'completed' ? 'bg-primary-500' : 
                    stepProgress.status === 'in-progress' ? 'bg-yellow-500' : 'bg-secondary-300'
                  }`}>
                    {stepProgress.status === 'completed' ? (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : stepProgress.status === 'in-progress' ? (
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    ) : (
                      <span className="text-white text-xs font-bold">{index + 1}</span>
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className={`bg-${stepProgress.status === 'completed' ? 'primary-50' : stepProgress.status === 'in-progress' ? 'yellow-50' : 'secondary-50'} p-4 rounded-lg border ${
                    stepProgress.status === 'completed' ? 'border-primary-200' : 
                    stepProgress.status === 'in-progress' ? 'border-yellow-200' : 'border-secondary-200'
                  } hover:shadow-md transition-shadow duration-200`}>
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-secondary-900">{step.name}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        stepProgress.status === 'completed' ? 'bg-primary-100 text-primary-800' : 
                        stepProgress.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-secondary-100 text-secondary-600'
                      }`}>
                        {stepProgress.status === 'completed' ? 'Completed' : 
                         stepProgress.status === 'in-progress' ? 'In Progress' : 'Upcoming'}
                      </span>
                    </div>
                    <p className="text-sm text-secondary-600 mt-1">Duration: {step.duration}</p>
                    
                    {stepProgress.status === 'completed' && (
                      <div className="mt-3">
                        <span className="text-primary-600 text-sm">✓ Completed</span>
                      </div>
                    )}
                    
                    {stepProgress.status === 'in-progress' && (
                      <div className="mt-3">
                        <div className="w-full h-2 bg-secondary-200 rounded-full overflow-hidden">
                          <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${stepProgress.progress}%` }}></div>
                        </div>
                        <span className="text-yellow-600 text-sm mt-1 block">{stepProgress.progress}% Complete</span>
                      </div>
                    )}
                    
                    <button className="mt-3 text-sm bg-primary-500 hover:bg-primary-600 text-white px-3 py-1 rounded transition-colors duration-200">
                      {stepProgress.status === 'upcoming' ? 'Start Learning' : 
                       stepProgress.status === 'in-progress' ? 'Continue Learning' : 'Review Material'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900">Career Roadmap</h1>
      <p className="text-secondary-600">Select a course and career path to see your personalized learning roadmap.</p>
      
      {/* Course Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {courses.map((course) => (
          <button
            key={course.id}
            className={`text-left p-6 rounded-lg shadow-md border ${
              selectedCourse === course.id
                ? 'bg-primary-50 border-primary-300'
                : 'bg-white border-secondary-200 hover:bg-secondary-50'
            } transition-colors duration-200`}
            onClick={() => handleCourseSelect(course.id)}
          >
            <div className="flex items-center mb-3">
              <span className="text-3xl mr-3">{course.icon}</span>
              <h3 className="text-lg font-semibold text-secondary-900">{course.name}</h3>
            </div>
            <p className="text-secondary-600 text-sm">{course.description}</p>
          </button>
        ))}
      </div>
      
      {/* Career Path Selection (only visible when a course is selected) */}
      {selectedCourse && userProgress[selectedCourse] && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-secondary-900 mb-4">Career Paths for {courses.find(c => c.id === selectedCourse)?.name}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {careerPaths[selectedCourse]?.map((path) => {
              const pathProgress = calculatePathProgress(selectedCourse, path.id);
              
              return (
                <button
                  key={path.id}
                  className={`text-left p-6 rounded-lg shadow-md border ${
                    selectedPath === path.id
                      ? 'bg-primary-50 border-primary-300'
                      : 'bg-white border-secondary-200 hover:bg-secondary-50'
                  } transition-colors duration-200`}
                  onClick={() => handlePathSelect(path.id)}
                >
                  <div className="flex items-center mb-3">
                    <span className="text-3xl mr-3">{path.icon}</span>
                    <h3 className="text-lg font-semibold text-secondary-900">{path.name}</h3>
                  </div>
                  <p className="text-secondary-600 text-sm mb-4">{path.description}</p>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-primary-600">{pathProgress}% Complete</span>
                    <span className="text-secondary-500">
                      {path.steps.reduce((total, step) => total + parseInt(step.duration.split(' ')[0]), 0)} weeks
                    </span>
                  </div>
                  <div className="w-full h-2 bg-secondary-200 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="h-full bg-primary-500 rounded-full" 
                      style={{ width: `${pathProgress}%` }}
                    ></div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Pathway Timeline (only visible when a path is selected) */}
      {renderPathwaySteps()}
    </div>
  );
};

export default Roadmap;
