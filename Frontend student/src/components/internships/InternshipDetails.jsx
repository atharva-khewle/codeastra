import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  doc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';

const InternshipDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [internship, setInternship] = useState({});
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [formData, setFormData] = useState({
    coverLetter: '',
    resumeLink: '',
    availability: '',
    expectedStipend: ''
  });

  useEffect(() => {
    fetchInternshipDetails();
    if (currentUser) {
      checkApplicationStatus();
    }
  }, [id, currentUser]);

  const fetchInternshipDetails = async () => {
    try {
      const internshipDoc = await getDoc(doc(db, 'internships', id));
      if (internshipDoc.exists()) {
        const data = internshipDoc.data();
        setInternship({ 
          id: internshipDoc.id, 
          ...data,
          requirements: data.requirements || [],
          skills: Array.isArray(data.skills) ? data.skills : []
        });
      }
    } catch (error) {
      console.error('Error fetching internship details:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkApplicationStatus = async () => {
    try {
      const q = query(
        collection(db, 'applications'),
        where('internshipId', '==', id),
        where('applicantId', '==', currentUser.uid)
      );
      const querySnapshot = await getDocs(q);
      setHasApplied(!querySnapshot.empty);
    } catch (error) {
      console.error('Error checking application status:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApplying(true);

    try {
      await addDoc(collection(db, 'applications'), {
        internshipId: id,
        internshipTitle: internship.title,
        company: internship.company,
        applicantId: currentUser.uid,
        applicantName: currentUser.displayName || 'Anonymous',
        applicantEmail: currentUser.email,
        status: 'pending',
        ...formData,
        appliedAt: serverTimestamp()
      });

      // Navigate to applications page after successful submission
      navigate('/applications');
    } catch (error) {
      console.error('Error submitting application:', error);
      setApplying(false);
    }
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

  if (!internship.id) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-secondary-800 mb-4">Internship Not Found</h2>
        <p className="text-secondary-600 mb-6">The internship you're looking for doesn't exist or has been removed.</p>
        <button 
          onClick={() => navigate('/')}
          className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md border border-secondary-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary-800 mb-2">{internship.title}</h1>
            <p className="text-lg text-secondary-600 mb-2">{internship.company}</p>
            <div className="flex flex-wrap gap-2 text-sm text-secondary-500">
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {internship.location}
              </span>
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {internship.duration} months
              </span>
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {internship.isPaid ? `₹${internship.stipend}/month` : 'Unpaid'}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            {hasApplied ? (
              <span className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-medium">
                Applied
              </span>
            ) : (
              <button 
                onClick={() => document.getElementById('application-form').scrollIntoView({ behavior: 'smooth' })}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Apply Now
              </button>
            )}
            <button 
              onClick={() => navigate(-1)}
              className="bg-secondary-100 hover:bg-secondary-200 text-secondary-700 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Back
            </button>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <motion.section 
            className="bg-white rounded-lg shadow-md border border-secondary-200 p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-xl font-semibold text-secondary-800 mb-4">Description</h2>
            <p className="text-secondary-600 whitespace-pre-line">{internship.description}</p>
          </motion.section>

          <motion.section 
            className="bg-white rounded-lg shadow-md border border-secondary-200 p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <h2 className="text-xl font-semibold text-secondary-800 mb-4">Requirements</h2>
            <p className="text-secondary-600 whitespace-pre-line">{internship.requirements}</p>
          </motion.section>

          <motion.section 
            className="bg-white rounded-lg shadow-md border border-secondary-200 p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <h2 className="text-xl font-semibold text-secondary-800 mb-4">Responsibilities</h2>
            <p className="text-secondary-600 whitespace-pre-line">{internship.responsibilities}</p>
          </motion.section>

          <motion.section 
            className="bg-white rounded-lg shadow-md border border-secondary-200 p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <h2 className="text-xl font-semibold text-secondary-800 mb-4">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {internship.skills.map((skill, index) => (
                <span key={index} className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </motion.section>
        </div>

        {/* Application Form */}
        <motion.div 
          id="application-form"
          className="bg-white rounded-lg shadow-md border border-secondary-200 p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl font-semibold text-secondary-800 mb-4">Apply Now</h2>
          {hasApplied ? (
            <div className="text-center py-8">
              <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-medium text-secondary-800 mb-2">Application Submitted</h3>
              <p className="text-secondary-600 mb-4">You have already applied for this internship.</p>
              <button 
                onClick={() => navigate('/applications')}
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
              >
                View My Applications
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-secondary-700 mb-2">Cover Letter</label>
                <textarea
                  name="coverLetter"
                  value={formData.coverLetter}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-secondary-50 border border-secondary-200 text-secondary-800 rounded-lg p-3 min-h-[150px] focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Why are you interested in this internship?"
                />
              </div>

              <div>
                <label className="block text-secondary-700 mb-2">Resume Link</label>
                <input
                  type="url"
                  name="resumeLink"
                  value={formData.resumeLink}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-secondary-50 border border-secondary-200 text-secondary-800 rounded-lg p-3 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Link to your resume (Google Drive, Dropbox, etc.)"
                />
              </div>

              <div>
                <label className="block text-secondary-700 mb-2">Availability</label>
                <input
                  type="text"
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-secondary-50 border border-secondary-200 text-secondary-800 rounded-lg p-3 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="When can you start?"
                />
              </div>

              <div>
                <label className="block text-secondary-700 mb-2">Expected Stipend</label>
                <input
                  type="text"
                  name="expectedStipend"
                  value={formData.expectedStipend}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-secondary-50 border border-secondary-200 text-secondary-800 rounded-lg p-3 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Your expected stipend"
                />
              </div>

              <button
                type="submit"
                disabled={applying}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg disabled:opacity-50 transition-colors"
              >
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default InternshipDetails;
