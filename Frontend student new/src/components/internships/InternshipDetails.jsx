import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  doc, 
  getDoc, 
  collection, 
  addDoc, 
  updateDoc, 
  increment,
  query, 
  where, 
  getDocs, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';

const InternshipDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [internship, setInternship] = useState(null);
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
    if (id && currentUser) {
      fetchInternshipDetails();
      checkIfApplied();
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

  const checkIfApplied = async () => {
    if (!currentUser || !id) return;
    
    try {
      const applicationsRef = collection(db, 'applications');
      const q = query(
        applicationsRef,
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
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser || !internship) return;
    
    setApplying(true);

    try {
      // Create application document
      const applicationData = {
        internshipId: id,
        internshipTitle: internship.title,
        company: internship.company,
        applicantId: currentUser.uid,
        applicantName: currentUser.displayName || 'Anonymous',
        applicantEmail: currentUser.email,
        status: 'pending',
        coverLetter: formData.coverLetter,
        resumeLink: formData.resumeLink,
        availability: formData.availability,
        expectedStipend: formData.expectedStipend,
        appliedAt: serverTimestamp(),
        postedBy: internship.postedBy,
        postedByEmail: internship.postedByEmail,
        postedByName: internship.postedByName
      };

      // Add to applications collection
      await addDoc(collection(db, 'applications'), applicationData);

      // Update internship document
      const internshipRef = doc(db, 'internships', id);
      await updateDoc(internshipRef, {
        applicationsCount: increment(1),
        lastApplicationAt: serverTimestamp(),
        candidates: [...(internship.candidates || []), currentUser.uid]
      });

      navigate('/applications');
    } catch (error) {
      console.error('Error submitting application:', error);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="text-center text-white">Loading...</div>;
  }

  if (!internship) {
    return <div className="text-center text-white">Internship not found</div>;
  }

  if (hasApplied) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-gray-800 rounded-lg p-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Application Submitted</h2>
          <p className="text-gray-400 mb-4">You have already applied for this internship.</p>
          <button
            onClick={() => navigate('/applications')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
          >
            View Your Applications
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h1 className="text-2xl font-bold text-white mb-2">{internship.title}</h1>
        <div className="flex flex-wrap gap-4 text-gray-400">
          <span className="flex items-center">
            <span className="mr-2">🏢</span>
            {internship.company}
          </span>
          <span className="flex items-center">
            <span className="mr-2">📍</span>
            {internship.location}
          </span>
          <span className="flex items-center">
            <span className="mr-2">💰</span>
            {internship.stipend}
          </span>
          <span className="flex items-center">
            <span className="mr-2">⏱️</span>
            {internship.duration}
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <section className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Description</h2>
            <p className="text-gray-400 whitespace-pre-line">{internship.description}</p>
          </section>

          <section className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Requirements</h2>
            <p className="text-gray-400 whitespace-pre-line">{internship.requirements}</p>
          </section>

          <section className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Responsibilities</h2>
            <p className="text-gray-400 whitespace-pre-line">{internship.responsibilities}</p>
          </section>

          <section className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {internship.skills.map((skill, index) => (
                <span key={index} className="bg-gray-700 text-white px-3 py-1 rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Application Form */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Apply Now</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-400 mb-2">Cover Letter</label>
              <textarea
                name="coverLetter"
                value={formData.coverLetter}
                onChange={handleInputChange}
                required
                className="w-full bg-gray-700 text-white rounded-lg p-3 min-h-[150px]"
                placeholder="Why are you interested in this internship?"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-2">Resume Link</label>
              <input
                type="url"
                name="resumeLink"
                value={formData.resumeLink}
                onChange={handleInputChange}
                required
                className="w-full bg-gray-700 text-white rounded-lg p-3"
                placeholder="Link to your resume (Google Drive, Dropbox, etc.)"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-2">Availability</label>
              <input
                type="text"
                name="availability"
                value={formData.availability}
                onChange={handleInputChange}
                required
                className="w-full bg-gray-700 text-white rounded-lg p-3"
                placeholder="When can you start?"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-2">Expected Stipend</label>
              <input
                type="text"
                name="expectedStipend"
                value={formData.expectedStipend}
                onChange={handleInputChange}
                required
                className="w-full bg-gray-700 text-white rounded-lg p-3"
                placeholder="Your expected stipend"
              />
            </div>

            <button
              type="submit"
              disabled={applying}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg disabled:opacity-50"
            >
              {applying ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InternshipDetails;
