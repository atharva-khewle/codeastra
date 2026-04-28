import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Login from './components/auth/Login';
import Dashboard from './components/dashboard/Dashboard';
import InterviewPrep from './components/interview-prep/InterviewPrep';
import VideoInterviewSimulator from './components/interview-prep/VideoInterviewSimulator';
import Roadmap from './components/roadmap/Roadmap';
import AIFeedback from './components/ai-feedback/AIFeedback';
import InternshipDetails from './components/internships/InternshipDetails';
import Profile from './components/profile/Profile';
import Applications from './components/applications/Applications';
import Layout from './components/layout/Layout';
import { useAuth } from './contexts/AuthContext';
import Chatbot from './components/chatbot/Chatbot';
import Tasks from './components/tasks/Tasks';

import './App.css'

const PrivateRoute = ({ children }) => {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/internships/:id" element={
          <PrivateRoute>
            <Layout>
              <InternshipDetails />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/interview-prep" element={
          <PrivateRoute>
            <Layout>
              <InterviewPrep />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/interview-simulator" element={
          <PrivateRoute>
            <Layout>
              <VideoInterviewSimulator />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/roadmap" element={
          <PrivateRoute>
            <Layout>
              <Roadmap />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/ai-feedback" element={
          <PrivateRoute>
            <Layout>
              <AIFeedback />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/profile" element={
          <PrivateRoute>
            <Layout>
              <Profile />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/applications" element={
          <PrivateRoute>
            <Layout>
              <Applications />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/chatbot" element={
          <PrivateRoute>
            <Layout>
              <Chatbot />
            </Layout>
          </PrivateRoute>
        } />
        <Route path="/tasks" element={
          <PrivateRoute>
            <Layout>
              <Tasks />
            </Layout>
          </PrivateRoute>
        } />
      </Routes>
      <Chatbot />
    </AuthProvider>
  );
}

export default App;
