import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';

const Applications = () => {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, [currentUser]);

  const fetchApplications = async () => {
    try {
      const q = query(
        collection(db, 'applications'),
        where('applicantId', '==', currentUser.uid)
      );
      const querySnapshot = await getDocs(q);
      const applicationsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        appliedAt: doc.data().appliedAt?.toDate()
      }));
      setApplications(applicationsData);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-500',
      scheduled: 'bg-blue-500',
      accepted: 'bg-green-500',
      rejected: 'bg-red-500'
    };
    return colors[status] || 'bg-primary-500';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-pulse flex space-x-4">
          <div className="rounded-full bg-primary-200 h-12 w-12"></div>
          <div className="flex-1 space-y-4 py-1">
            <div className="h-4 bg-primary-200 rounded w-3/4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-primary-200 rounded"></div>
              <div className="h-4 bg-primary-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.h1 
        className="text-2xl font-bold text-secondary-800"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        My Applications
      </motion.h1>

      <div className="grid grid-cols-1 gap-4">
        {applications.map((application, index) => (
          <motion.div 
            key={application.id} 
            className="bg-white rounded-lg p-6 shadow-md border border-secondary-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}
          >
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold text-secondary-800 mb-2">
                  {application.internshipTitle}
                </h2>
                <div className="space-y-2 text-secondary-600">
                  <p>Applied: {application.appliedAt?.toLocaleDateString()}</p>
                  {application.interviewDate && (
                    <p>Interview: {new Date(application.interviewDate).toLocaleDateString()}</p>
                  )}
                </div>
              </div>
              <span className={`${getStatusColor(application.status)} px-4 py-1 rounded-full text-white capitalize`}>
                {application.status}
              </span>
            </div>

            <div className="mt-4 border-t border-secondary-200 pt-4">
              <h3 className="text-secondary-800 font-semibold mb-2">Application Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-secondary-600">
                <div>
                  <p className="font-semibold">Cover Letter:</p>
                  <p className="mt-1">{application.coverLetter}</p>
                </div>
                <div>
                  <p className="font-semibold">Resume:</p>
                  <a
                    href={application.resumeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-800 hover:underline"
                  >
                    View Resume
                  </a>
                </div>
              </div>
            </div>

            {application.feedback && (
              <div className="mt-4 border-t border-secondary-200 pt-4">
                <h3 className="text-secondary-800 font-semibold mb-2">Feedback</h3>
                <p className="text-secondary-600">{application.feedback}</p>
              </div>
            )}
          </motion.div>
        ))}

        {applications.length === 0 && (
          <motion.div 
            className="text-center bg-white rounded-lg shadow-md border border-secondary-200 py-8 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <svg className="w-12 h-12 text-secondary-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-secondary-600 mb-4">You haven't submitted any applications yet.</p>
            <button 
              onClick={() => window.location.href = '/'}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              Browse Internships
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Applications;
