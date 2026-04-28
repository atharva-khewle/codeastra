import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';

const Profile = () => {
  const { currentUser } = useAuth();
  const [profile, setProfile] = useState({
    fullName: '',
    education: '',
    skills: '',
    bio: '',
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [currentUser]);

  const fetchProfile = async () => {
    try {
      const profileDoc = await getDoc(doc(db, 'userProfiles', currentUser.uid));
      if (profileDoc.exists()) {
        setProfile(profileDoc.data());
      } else {
        // Initialize with user's display name if available
        setProfile(prev => ({
          ...prev,
          fullName: currentUser.displayName || ''
        }));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      await setDoc(doc(db, 'userProfiles', currentUser.uid), profile);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <motion.div
          className="w-16 h-16 border-t-4 border-primary-500 border-solid rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto px-4 py-8"
    >
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl p-6 mb-8 shadow-lg">
        <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
        <p className="text-primary-100">Manage your personal information and preferences</p>
      </div>

      <motion.form 
        onSubmit={handleSubmit} 
        className="bg-white rounded-xl shadow-md border border-secondary-200 overflow-hidden"
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-secondary-700 font-medium mb-2">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={profile.fullName}
                onChange={handleInputChange}
                className="w-full border border-secondary-300 text-secondary-800 rounded-lg p-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-secondary-700 font-medium mb-2">Education</label>
              <input
                type="text"
                name="education"
                value={profile.education}
                onChange={handleInputChange}
                className="w-full border border-secondary-300 text-secondary-800 rounded-lg p-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                placeholder="e.g., B.Tech Computer Science"
              />
            </div>
          </div>

          <div>
            <label className="block text-secondary-700 font-medium mb-2">Skills</label>
            <input
              type="text"
              name="skills"
              value={profile.skills}
              onChange={handleInputChange}
              className="w-full border border-secondary-300 text-secondary-800 rounded-lg p-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
              placeholder="e.g., React, Node.js, Python"
            />
          </div>

          <div>
            <label className="block text-secondary-700 font-medium mb-2">Bio</label>
            <textarea
              name="bio"
              value={profile.bio}
              onChange={handleInputChange}
              className="w-full border border-secondary-300 text-secondary-800 rounded-lg p-3 min-h-[120px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
              placeholder="Tell us about yourself"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-secondary-700 font-medium mb-2">GitHub URL</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <svg className="w-5 h-5 text-secondary-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                </div>
                <input
                  type="url"
                  name="githubUrl"
                  value={profile.githubUrl}
                  onChange={handleInputChange}
                  className="w-full border border-secondary-300 text-secondary-800 rounded-lg p-3 pl-10 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                  placeholder="https://github.com/username"
                />
              </div>
            </div>

            <div>
              <label className="block text-secondary-700 font-medium mb-2">LinkedIn URL</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <svg className="w-5 h-5 text-secondary-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </div>
                <input
                  type="url"
                  name="linkedinUrl"
                  value={profile.linkedinUrl}
                  onChange={handleInputChange}
                  className="w-full border border-secondary-300 text-secondary-800 rounded-lg p-3 pl-10 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>

            <div>
              <label className="block text-secondary-700 font-medium mb-2">Portfolio URL</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <svg className="w-5 h-5 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                </div>
                <input
                  type="url"
                  name="portfolioUrl"
                  value={profile.portfolioUrl}
                  onChange={handleInputChange}
                  className="w-full border border-secondary-300 text-secondary-800 rounded-lg p-3 pl-10 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                  placeholder="https://yourportfolio.com"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-secondary-50 px-6 py-4 flex items-center justify-between">
          {saveSuccess && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-green-600 flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Profile saved successfully!
            </motion.div>
          )}
          {!saveSuccess && <div></div>}
          <motion.button
            type="submit"
            disabled={saving}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-6 rounded-lg disabled:opacity-50 transition-colors duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </motion.button>
        </div>
      </motion.form>
    </motion.div>
  );
};

export default Profile;
