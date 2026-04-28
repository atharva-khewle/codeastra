import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { format, parseISO, isPast, formatDistanceToNow } from 'date-fns';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'completed', 'overdue'
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const internshipsRef = collection(db, 'internships');
        const internshipsSnapshot = await getDocs(internshipsRef);
        
        let allTasks = [];
        
        // Loop through all internships
        internshipsSnapshot.forEach((doc) => {
          const internshipData = doc.data();
          
          // Check if the internship has tasks
          if (internshipData.tasks && Array.isArray(internshipData.tasks)) {
            // Filter tasks assigned to the current user
            const userTasks = internshipData.tasks.filter(
              task => task.assignedTo === currentUser.uid
            );
            
            // Add internship info to each task
            const tasksWithContext = userTasks.map(task => ({
              ...task,
              internshipTitle: internshipData.title || 'Untitled Internship',
              internshipId: doc.id,
              company: internshipData.company || 'Unknown Company',
              isOverdue: task.deadline ? isPast(new Date(task.deadline)) : false
            }));
            
            allTasks = [...allTasks, ...tasksWithContext];
          }
        });
        
        // Sort tasks by deadline (closest first)
        allTasks.sort((a, b) => {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline) - new Date(b.deadline);
        });
        
        setTasks(allTasks);
      } catch (error) {
        console.error('Error fetching tasks:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (currentUser) {
      fetchTasks();
    }
  }, [currentUser]);

  const getFilteredTasks = () => {
    switch (filter) {
      case 'pending':
        return tasks.filter(task => task.status === 'pending');
      case 'completed':
        return tasks.filter(task => task.status === 'completed');
      case 'overdue':
        return tasks.filter(task => task.isOverdue && task.status !== 'completed');
      default:
        return tasks;
    }
  };

  const getStatusBadgeClass = (status, isOverdue) => {
    if (isOverdue && status !== 'completed') {
      return 'bg-red-100 text-red-800';
    }
    
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusText = (status, isOverdue) => {
    if (isOverdue && status !== 'completed') {
      return 'Overdue';
    }
    
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in-progress':
        return 'In Progress';
      case 'pending':
      default:
        return 'Pending';
    }
  };

  const formatDeadline = (deadline) => {
    if (!deadline) return 'No deadline';
    
    const date = parseISO(deadline);
    const formattedDate = format(date, 'PPP');
    const timeRemaining = formatDistanceToNow(date, { addSuffix: true });
    
    return (
      <span>
        {formattedDate}
        <span className="block text-xs opacity-75">{timeRemaining}</span>
      </span>
    );
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-primary-700 mb-2">My Tasks</h1>
        <p className="text-secondary-600">Manage and track your assigned tasks</p>
      </motion.div>

      {/* Filter Controls */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-md ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-white text-secondary-700 border border-secondary-300'}`}
        >
          All Tasks
        </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-4 py-2 rounded-md ${filter === 'pending' ? 'bg-primary-600 text-white' : 'bg-white text-secondary-700 border border-secondary-300'}`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`px-4 py-2 rounded-md ${filter === 'completed' ? 'bg-primary-600 text-white' : 'bg-white text-secondary-700 border border-secondary-300'}`}
        >
          Completed
        </button>
        <button
          onClick={() => setFilter('overdue')}
          className={`px-4 py-2 rounded-md ${filter === 'overdue' ? 'bg-primary-600 text-white' : 'bg-white text-secondary-700 border border-secondary-300'}`}
        >
          Overdue
        </button>
      </div>

      {/* Tasks List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <svg className="w-16 h-16 mx-auto text-secondary-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="text-xl font-medium text-secondary-700 mb-2">No tasks found</h3>
          <p className="text-secondary-500">
            {filter !== 'all' ? `You don't have any ${filter} tasks right now.` : "You don't have any assigned tasks yet."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
          {filteredTasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-lg shadow-md overflow-hidden border border-secondary-200 hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-secondary-800 mb-1">{task.title}</h3>
                    <p className="text-sm text-secondary-600 mb-2">{task.company} • {task.internshipTitle}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(task.status, task.isOverdue)}`}>
                    {getStatusText(task.status, task.isOverdue)}
                  </span>
                </div>
                
                <p className="text-secondary-700 mb-4">{task.description}</p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-secondary-500 font-medium">Deadline</p>
                    <p className="text-secondary-800">{formatDeadline(task.deadline)}</p>
                  </div>
                  <div>
                    <p className="text-secondary-500 font-medium">Assigned To</p>
                    <p className="text-secondary-800">{task.assignedToName || currentUser.displayName || 'You'}</p>
                  </div>
                </div>
                
                {task.escrowEnabled && (
                  <div className="mt-4 pt-4 border-t border-secondary-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-secondary-500 text-sm font-medium">Escrow Amount</p>
                        <p className="text-secondary-800 font-semibold">${Math.abs(task.escrowAmount).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-secondary-500 text-sm font-medium">Escrow Status</p>
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          task.escrowStatus === 'completed' ? 'bg-green-100 text-green-800' :
                          task.escrowStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-secondary-100 text-secondary-800'
                        }`}>
                          {task.escrowStatus ? task.escrowStatus.charAt(0).toUpperCase() + task.escrowStatus.slice(1) : 'Unknown'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tasks;
