import React from 'react';
import FaceMonitor from './components/FaceMonitor';

const App: React.FC = () => {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Face Cheating Detection</h1>
      <FaceMonitor />
    </div>
  );
};

export default App;