import React, { useState, useRef, useEffect } from 'react';
import CodeEditor from '../code_editor/CodeEditor';
import ATSScoreCard from '../ATSScoreCard';
import InterviewSimulator from './InterviewSimulator';

const InterviewPrep = () => {
  const [activeTab, setActiveTab] = useState('resources');
  const [selectedCompany, setSelectedCompany] = useState('google');
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [graphData, setGraphData] = useState([]);
  const [transcriptionText, setTranscriptionText] = useState('');
const [isNextClicked, setIsNextClicked] = useState(false);
  const videoRef = useRef(null);
const [soundInput, setSoundInput] = useState(null);
const soundRef = useRef(null);

  const companiesData = {
    google: {
      name: 'Google',
      logo: 'G',
      questions: [
        {
          id: 1,
          title: 'Longest Substring Without Repeating Characters',
          difficulty: 'Medium',
          category: 'String',
          description: 'Given a string s, find the length of the longest substring without repeating characters.',
          example: 'Input: s = "abcabcbb", Output: 3',
          hint: 'Consider using a sliding window approach with a hash set to track characters.',
        },
        {
          id: 2,
          title: 'Merge K Sorted Lists',
          difficulty: 'Hard',
          category: 'Linked List',
          description: 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.',
          example: 'Input: lists = [[1,4,5],[1,3,4],[2,6]], Output: [1,1,2,3,4,4,5,6]',
          hint: 'Use a min-heap to efficiently track the minimum element across all lists.',
        },
      ],
    },
    microsoft: {
      name: 'Microsoft',
      logo: 'M',
      questions: [
        {
          id: 1,
          title: 'LRU Cache',
          difficulty: 'Medium',
          category: 'Design',
          description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.',
          example: 'LRUCache lRUCache = new LRUCache(2); lRUCache.put(1, 1); // cache is {1=1}, Output: null',
          hint: 'Consider using a combination of a hash map and a doubly linked list.',
        },
        {
          id: 2,
          title: 'Valid Parentheses',
          difficulty: 'Easy',
          category: 'Stack',
          description: 'Given a string s containing just the characters (,), {,}, [,], determine if the input string is valid.',
          example: 'Input: s = "()[]{}", Output: true',
          hint: 'Use a stack to keep track of opening brackets.',
        },
      ],
    },
    amazon: {
      name: 'Amazon',
      logo: 'A',
      questions: [
        {
          id: 1,
          title: 'Trapping Rain Water',
          difficulty: 'Hard',
          category: 'Array',
          description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
          example: 'Input: height = [0,1,0,2,1,0,1,3,2,1,2,1], Output: 6',
          hint: 'Try using two pointers or dynamic programming.',
        },
        {
          id: 2,
          title: 'Number of Islands',
          difficulty: 'Medium',
          category: 'Graph',
          description: 'Given an m x n 2D binary grid grid which represents a map of 1s (land) and 0s (water), return the number of islands.',
          example: 'Input: grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]], Output: 1',
          hint: 'Use depth-first search or breadth-first search to explore connected land cells.',
        },
      ],
    },
    meta: {
      name: 'Meta',
      logo: 'F',
      questions: [
        {
          id: 1,
          title: 'Minimum Remove to Make Valid Parentheses',
          difficulty: 'Medium',
          category: 'String',
          description: 'Given a string s of (and) parentheses, remove the minimum number of parentheses so that the resulting string is valid.',
          example: 'Input: s = "lee(t(c)o)de)", Output: "lee(t(c)o)de" or "lee(t(co)de)"',
          hint: 'Use a stack to keep track of invalid parentheses positions.',
        },
        {
          id: 2,
          title: 'Serialize and Deserialize Binary Tree',
          difficulty: 'Hard',
          category: 'Tree',
          description: 'Design an algorithm to serialize and deserialize a binary tree.',
          example: 'Input: root = [1,2,3,null,null,4,5], Output: [1,2,3,null,null,4,5]',
          hint: 'Consider using depth-first search for both operations.',
        },
      ],
    },
  };

  const videoResources = [
    {
      id: 1,
      title: 'System Design Interview Preparation',
      thumbnail: 'https://i.ytimg.com/vi/0163cssUxLA/maxresdefault.jpg',
      duration: '52:14',
      author: 'Tech Dummies Narendra L',
      views: '1.2M',
      link: 'https://www.youtube.com/watch?v=0163cssUxLA',
      embedId: '0163cssUxLA'
    },
    {
      id: 2,
      title: 'Mastering Data Structures & Algorithms',
      thumbnail: 'https://i.ytimg.com/vi/RBSGKlAvoiM/maxresdefault.jpg',
      duration: '3:43:32',
      author: 'freeCodeCamp.org',
      views: '2.8M',
      link: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
      embedId: 'RBSGKlAvoiM'
    },
    {
      id: 3,
      title: 'How to Ace Behavioral Interviews',
      thumbnail: 'https://i.ytimg.com/vi/PJKYqLP6MRE/maxresdefault.jpg',
      duration: '20:13',
      author: 'Exponent',
      views: '845K',
      link: 'https://www.youtube.com/watch?v=PJKYqLP6MRE',
      embedId: 'PJKYqLP6MRE'
    },
  ];

  const coursesData = [
    {
      id: 1,
      title: 'Master the Coding Interview: Data Structures + Algorithms',
      provider: 'Udemy',
      rating: 4.7,
      students: '195,232',
      duration: '20.5 hours',
      price: '$19.99',
      link: 'https://www.udemy.com/course/master-the-coding-interview-data-structures-algorithms/',
    },
    {
      id: 2,
      title: 'Meta Front-End Developer Professional Certificate',
      provider: 'Coursera',
      rating: 4.8,
      students: '51,384',
      duration: '7 months',
      price: '$49/month',
      link: 'https://www.coursera.org/professional-certificates/meta-front-end-developer',
    },
    {
      id: 3,
      title: 'AWS Certified Solutions Architect - Associate',
      provider: 'A Cloud Guru',
      rating: 4.9,
      students: '162,978',
      duration: '35 hours',
      price: '$39/month',
      link: 'https://acloudguru.com/course/aws-certified-solutions-architect-associate-saa-c03',
    },
  ];

  const documentsData = [
    {
      id: 1,
      title: 'Top 100 Data Structure and Algorithm Questions',
      type: 'PDF',
      pages: 48,
      downloads: '158K+',
      link: 'https://drive.google.com/file/d/1FMdN_OCfOI0iAeDlqswCiC2DZzD4nPsb/view',
    },
    {
      id: 2,
      title: 'System Design Interview Cheat Sheet',
      type: 'PDF',
      pages: 22,
      downloads: '275K+',
      link: 'https://drive.google.com/file/d/1o6-rZ-JPz32uKZ6K7EmQMd7-tG3nQlSC/view',
    },
    {
      id: 3,
      title: 'Behavioral Questions and STAR Method Examples',
      type: 'DOCX',
      pages: 31,
      downloads: '92K+',
      link: 'https://docs.google.com/document/d/1PUB7QcGixNKiFJfijL8-PhIQodzGfafZzKJWUijFu-4/edit',
    },
  ];

  const handleVideoSelect = (video) => {
    setSelectedVideo(video);
  };

  const handleCloseVideo = () => {
    setSelectedVideo(null);
  };

  const handleCodeEditorOpen = (question) => {
    setSelectedQuestion(question);
    setShowCodeEditor(true);
  };

  const handleCodeEditorClose = () => {
    setShowCodeEditor(false);
    setSelectedQuestion(null);
  };

  const simulateGraphData = () => {
    const data = [];
    const totalPoints = 100; // Total points in the graph
    const latency = 500; // Add 500ms latency for each data point
  
    for (let i = 0; i < totalPoints; i++) {
      setTimeout(() => {
        const value = Math.sin(i / 10) * 100 + (Math.random() - 0.5) * 20; // Simulate fluctuations
        const normalizedValue = ((value + 100) / 200) * 100; // Normalize to 0-100 range
        setGraphData((prevData) => [...prevData, normalizedValue]); // Append new data point
      }, i * latency); // Add latency between data points
    }
  };
  
  useEffect(() => {
    simulateGraphData();
  }, []);


  const handleSoundInput = (volume) => {
    setSoundInput(volume); // Store the current sound input
    setTimeout(() => {
      // Add the sound input to the graph data after 1.5 seconds
      setGraphData((prevData) => [...prevData, volume]);
    }, 3000); 
  };
  

  const handleNext = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setIsNextClicked(true); // Indicate that "Next" was clicked
    setTranscriptionText(''); // Clear transcription text
    simulateGraphData(); // Simulate new graph data
  };

  useEffect(() => {
    const soundInterval = setInterval(() => {
      const simulatedVolume = Math.random() * 100; // Simulate sound volume (0-100)
      handleSoundInput(simulatedVolume); // Process sound input with delay
    }, 1000); // Simulate sound input every second
  
    return () => clearInterval(soundInterval);
  }, []);

  // Simulate live transcription (e.g., from an API or WebSocket)
useEffect(() => {
  if (!isNextClicked) {
    const transcriptionInterval = setInterval(() => {
      const newText = 'Simulated transcription text...'; // Replace with actual transcription logic
      setTranscriptionText((prevText) => prevText + ' ' + newText); // Append new text
    }, 1000); // Simulate transcription every second

    return () => clearInterval(transcriptionInterval);
  }
}, [isNextClicked]);

// Reset isNextClicked after transcription is cleared
useEffect(() => {
  if (isNextClicked) {
    setIsNextClicked(false);
  }
}, [isNextClicked]);

  return (
    <div className="space-y-6 bg-blue-50 p-6">
      <h1 className="text-2xl font-bold text-blue-900">Interview Preparation</h1>
      
      <div className="border-b border-blue-200">
        <div className="flex space-x-8">
          <button
            className={`pb-4 px-1 ${
              activeTab === 'resources'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-blue-500 hover:text-blue-700'
            }`}
            onClick={() => setActiveTab('resources')}
          >
            Resources
          </button>
          <button
            className={`pb-4 px-1 ${
              activeTab === 'ats'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-blue-500 hover:text-blue-700'
            }`}
            onClick={() => setActiveTab('ats')}
          >
            ATS Score
          </button>
          <button
            className={`pb-4 px-1 ${
              activeTab === 'practice'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-blue-500 hover:text-blue-700'
            }`}
            onClick={() => setActiveTab('practice')}
          >
            Practice Questions
          </button>
          <button
            className={`pb-4 px-1 ${
              activeTab === 'simulator'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-blue-500 hover:text-blue-700'
            }`}
            onClick={() => setActiveTab('simulator')}
          >
            Interview Simulator
          </button>
        </div>
      </div>
      
      {activeTab === 'resources' && (
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-blue-900 mb-4">Video Resources</h2>
            
            {selectedVideo && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl">
                  <div className="p-4 border-b border-blue-200 flex justify-between items-center">
                    <h3 className="font-medium text-blue-900">{selectedVideo.title}</h3>
                    <button 
                      onClick={handleCloseVideo}
                      className="text-blue-500 hover:text-blue-700"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="relative pt-[56.25%] bg-black">
                    <iframe 
                      className="absolute inset-0 w-full h-full"
                      src={`https://www.youtube.com/embed/${selectedVideo.embedId}`}
                      title={selectedVideo.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-blue-600">
                      <span className="font-medium">{selectedVideo.author}</span>
                      <span className="mx-2">•</span>
                      <span>{selectedVideo.views} views</span>
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {videoResources.map((video) => (
                <div key={video.id} className="bg-white rounded-lg overflow-hidden shadow-md border border-blue-200">
                  <div className="relative">
                    <img src={video.thumbnail} alt={video.title} className="w-full h-40 object-cover" />
                    <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200">
                      <button 
                        onClick={() => handleVideoSelect(video)}
                        className="bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-2 transition-all duration-200"
                      >
                        <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" fillRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-blue-900 line-clamp-2">{video.title}</h3>
                    <div className="flex justify-between text-sm text-blue-500 mt-2">
                      <span>{video.author}</span>
                      <span>{video.duration}</span>
                    </div>
                    <div className="mt-4 flex space-x-2">
                      <button 
                        onClick={() => handleVideoSelect(video)}
                        className="flex-1 text-center bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md transition-colors duration-200"
                      >
                        Watch Now
                      </button>
                      <a 
                        href={video.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center border border-blue-300 hover:bg-blue-50 text-blue-700 py-2 rounded-md transition-colors duration-200"
                      >
                        YouTube
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {!selectedVideo && videoResources.length > 0 && (
              <div className="mt-8 bg-white rounded-lg shadow-md border border-blue-200 overflow-hidden">
                <div className="aspect-w-16 aspect-h-9 bg-black">
                  <iframe 
                    className="w-full h-80"
                    src={`https://www.youtube.com/embed/${videoResources[0].embedId}`}
                    title={videoResources[0].title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-blue-900">{videoResources[0].title}</h3>
                  <p className="text-sm text-blue-600 mt-1">
                    Featured video by {videoResources[0].author}
                  </p>
                </div>
              </div>
            )}
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-blue-900 mb-4">Courses & Certifications</h2>
            <div className="space-y-4">
              {coursesData.map((course) => (
                <div key={course.id} className="bg-white rounded-lg p-4 shadow-md border border-blue-200 flex flex-col md:flex-row md:items-center">
                  <div className="md:w-3/5">
                    <h3 className="font-medium text-blue-900">{course.title}</h3>
                    <p className="text-sm text-blue-600 mt-1">Provider: {course.provider}</p>
                    <div className="flex items-center text-sm mt-2">
                      <span className="text-yellow-500 mr-1">★</span>
                      <span className="text-blue-700">{course.rating}</span>
                      <span className="mx-2 text-blue-300">•</span>
                      <span className="text-blue-600">{course.students} students</span>
                    </div>
                  </div>
                  <div className="md:w-2/5 mt-4 md:mt-0 flex flex-col md:items-end">
                    <div className="text-sm text-blue-600">
                      <p>Duration: {course.duration}</p>
                      <p className="mt-1">Price: {course.price}</p>
                    </div>
                    <a 
                      href={course.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm transition-colors duration-200"
                    >
                      Enroll Now
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold text-blue-900 mb-4">Helpful Documents</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {documentsData.map((doc) => (
                <div key={doc.id} className="bg-white rounded-lg p-6 shadow-md border border-blue-200">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-full mb-4">
                    {doc.type === 'PDF' ? (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    )}
                  </div>
                  <h3 className="font-medium text-blue-900">{doc.title}</h3>
                  <div className="flex justify-between text-sm text-blue-500 mt-2">
                    <span>{doc.type} • {doc.pages} pages</span>
                    <span>{doc.downloads} downloads</span>
                  </div>
                  <div className="mt-4">
                    <a 
                      href={doc.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full text-center bg-blue-100 hover:bg-blue-200 text-blue-600 py-2 rounded-md transition-colors duration-200"
                    >
                      Download
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 'ats' && <ATSScoreCard />}
      
      {activeTab === 'simulator' && <InterviewSimulator />}
      
      {activeTab === 'practice' && !showCodeEditor && (
        <div>
          <h2 className="text-xl font-semibold text-blue-900 mb-4">Company-Specific Practice Questions</h2>
          
          <div className="flex space-x-4 mb-6 overflow-x-auto pb-2">
            {Object.keys(companiesData).map((key) => (
              <button
                key={key}
                className={`flex items-center justify-center px-4 py-2 rounded-lg ${
                  selectedCompany === key
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-blue-800 border border-blue-200 hover:bg-blue-50'
                }`}
                onClick={() => setSelectedCompany(key)}
              >
                <span className="font-semibold">{companiesData[key].name}</span>
              </button>
            ))}
          </div>
          
          <div className="space-y-6">
            {companiesData[selectedCompany].questions.map((question) => (
              <div key={question.id} className="bg-white rounded-lg p-6 shadow-md border border-blue-200">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-blue-900">{question.title}</h3>
                  <div className="flex space-x-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      question.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                      question.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {question.difficulty}
                    </span>
                    <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                      {question.category}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-blue-800">Problem:</h4>
                    <p className="text-blue-700 mt-1">{question.description}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-blue-800">Example:</h4>
                    <p className="text-blue-700 mt-1 bg-blue-50 p-2 rounded font-mono text-sm">{question.example}</p>
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
                    <h4 className="font-medium text-blue-800">Hint:</h4>
                    <p className="text-blue-700 mt-1">{question.hint}</p>
                  </div>
                  
                  <div className="flex space-x-4 pt-2">
                    <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors duration-200">
                      View Solution
                    </button>
                    <button 
                      className="bg-blue-100 hover:bg-blue-200 text-blue-800 px-4 py-2 rounded transition-colors duration-200"
                      onClick={() => handleCodeEditorOpen(question)}
                    >
                      Try in Code Editor
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showCodeEditor && (
        <div>
          <button 
            onClick={handleCodeEditorClose}
            className="mb-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors duration-200"
          >
            Back to Questions
          </button>
          {selectedQuestion && (
            <div className="mb-4 bg-white p-4 rounded-lg shadow-md border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900">{selectedQuestion.title}</h3>
              <p className="text-blue-700 mt-1">{selectedQuestion.description}</p>
              <p className="text-blue-700 mt-2 bg-blue-50 p-2 rounded font-mono text-sm">{selectedQuestion.example}</p>
              <p className="text-blue-700 mt-2">{selectedQuestion.hint}</p>
            </div>
          )}
          <CodeEditor question={selectedQuestion} />
        </div>
      )}
    </div>
  );
};

export default InterviewPrep;