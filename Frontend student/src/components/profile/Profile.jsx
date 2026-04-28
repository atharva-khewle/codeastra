import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';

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

    try {
      await setDoc(doc(db, 'userProfiles', currentUser.uid), profile);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center text-white">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">My Profile</h1>

      <form onSubmit={handleSubmit} className="bg-gray-800 rounded-lg p-6 space-y-6">
        <div>
          <label className="block text-gray-400 mb-2">Full Name</label>
          <input
            type="text"
            name="fullName"
            value={profile.fullName}
            onChange={handleInputChange}
            className="w-full bg-gray-700 text-white rounded-lg p-3"
            required
          />
        </div>

        <div>
          <label className="block text-gray-400 mb-2">Education</label>
          <input
            type="text"
            name="education"
            value={profile.education}
            onChange={handleInputChange}
            className="w-full bg-gray-700 text-white rounded-lg p-3"
            placeholder="e.g., B.Tech Computer Science"
          />
        </div>

        <div>
          <label className="block text-gray-400 mb-2">Skills</label>
          <input
            type="text"
            name="skills"
            value={profile.skills}
            onChange={handleInputChange}
            className="w-full bg-gray-700 text-white rounded-lg p-3"
            placeholder="e.g., React, Node.js, Python"
          />
        </div>

        <div>
          <label className="block text-gray-400 mb-2">Bio</label>
          <textarea
            name="bio"
            value={profile.bio}
            onChange={handleInputChange}
            className="w-full bg-gray-700 text-white rounded-lg p-3 min-h-[100px]"
            placeholder="Tell us about yourself"
          />
        </div>

        <div>
          <label className="block text-gray-400 mb-2">GitHub URL</label>
          <input
            type="url"
            name="githubUrl"
            value={profile.githubUrl}
            onChange={handleInputChange}
            className="w-full bg-gray-700 text-white rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-gray-400 mb-2">LinkedIn URL</label>
          <input
            type="url"
            name="linkedinUrl"
            value={profile.linkedinUrl}
            onChange={handleInputChange}
            className="w-full bg-gray-700 text-white rounded-lg p-3"
          />
        </div>

        <div>
          <label className="block text-gray-400 mb-2">Portfolio URL</label>
          <input
            type="url"
            name="portfolioUrl"
            value={profile.portfolioUrl}
            onChange={handleInputChange}
            className="w-full bg-gray-700 text-white rounded-lg p-3"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

export default Profile;
