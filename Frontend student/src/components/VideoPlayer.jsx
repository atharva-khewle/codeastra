import React, { useState, useEffect, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import video1 from "../assets/WhatsApp Video 2025-03-18 at 23.55.09_d53f79aa.mp4";
import video2 from "../assets/WhatsApp Video 2025-03-18 at 23.55.10_9980ccdb.mp4";
import video3 from "../assets/WhatsApp Video 2025-03-18 at 23.55.10_e4035c12.mp4";

const VideoPlayer = () => {
  const videos = [video1, video2, video3];
  const questions = [
    "Tell me about yourself",
    "Where do you see yourself in 5 years?",
    "What are your strengths and weaknesses?",
  ];

  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isNextClicked, setIsNextClicked] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [confidenceData, setConfidenceData] = useState([]);
  const [confidence, setConfidence] = useState(0);
  const [feedback, setFeedback] = useState("");
  const videoRef = useRef(null);
  const webcamRef = useRef(null);
  const audioAnalyser = useRef(null);
  const recognition = useRef(null);
  const [isAnalysisPopupOpen, setIsAnalysisPopupOpen] = useState(false);
const [aiAnalysis, setAiAnalysis] = useState("");

  // Initialize speech recognition
  useEffect(() => {
    if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = true;
      recognition.current.interimResults = true;
  
      recognition.current.onresult = (event) => {
        if (isNextClicked) return; // Stop updating transcript if "Next" was clicked
  
        let interimTranscript = "";
        let finalTranscript = "";
  
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }
  
        setTranscript((prev) => prev + finalTranscript + interimTranscript);
      };
  
      recognition.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
      };
    } else {
      console.warn("Speech recognition not supported in this browser.");
    }
  }, [isNextClicked]); // Re-initialize when isNextClicked changes

  const fetchAiAnalysis = async (transcript) => {
    const apiKey = "YOUR_GEMINI_API_KEY"; // Replace with your Gemini API key
    const prompt = `Analyze the following interview response and provide feedback on clarity, relevance, and confidence: ${transcript}`;
  
    try {
      const response = await fetch("https://api.gemini.com/v1/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ prompt }),
      });
  
      if (!response.ok) {
        throw new Error("Failed to fetch AI analysis");
      }
  
      const data = await response.json();
      setAiAnalysis(data.analysis); // Store the AI analysis result
    } catch (error) {
      console.error("Error fetching AI analysis:", error);
      setAiAnalysis("Failed to fetch analysis. Please try again.");
    }
  };

  // Start audio analysis for loudness
  const startAudioAnalysis = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();

      analyser.fftSize = 2048; // Larger FFT size for better loudness analysis
      source.connect(analyser);
      audioAnalyser.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const analyzeLoudness = () => {
        // Get time domain data (amplitude)
        analyser.getByteTimeDomainData(dataArray);

        // Calculate RMS (Root Mean Square) for loudness
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          const amplitude = (dataArray[i] - 128) / 128; // Normalize to [-1, 1]
          sum += amplitude * amplitude;
        }
        const rms = Math.sqrt(sum / bufferLength);

        // Map RMS to confidence range [-10, 10]
        const newConfidence = Math.min(10, Math.max(-10, rms * 20)); // Scale RMS
        setConfidence(newConfidence);

        // Update confidence graph data
        setConfidenceData((prev) => {
          const newData = [...prev.slice(-29), { time: prev.length, value: newConfidence }];
          return newData;
        });
      };

      // Analyze loudness every 100ms
      setInterval(analyzeLoudness, 100);
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  // Start webcam
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (webcamRef.current) {
        webcamRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error accessing webcam:", error);
    }
  };

  // Start the interview
  const handleStart = async () => {
    setIsModalOpen(false);
    setIsPlaying(true);
    await startWebcam(); // Start webcam
    startAudioAnalysis(); // Start audio analysis
    if (recognition.current) recognition.current.start(); // Start speech recognition
    if (videoRef.current) videoRef.current.play(); // Start video playback
  };

  // Move to the next question
const handleNext = async () => {
  setCurrentVideoIndex((prev) => (prev + 1) % videos.length);
  setIsAnalysisPopupOpen(true); // Show the AI analysis popup
  setTranscript(""); // Clear the transcript
  setIsNextClicked(true); // Indicate that "Next" was clicked
  setConfidenceData([]);

  // Generate feedback for the previous answer
  generateFeedback();

  // Fetch AI analysis for the transcribed text
  await fetchAiAnalysis(transcript);

  // Play the next video
  if (videoRef.current) {
    videoRef.current.load();
    videoRef.current.play();
  }
};
  
  // Generate feedback based on transcript and confidence
  const generateFeedback = () => {
    // Simple feedback algorithm based on transcript length and average confidence
    const wordCount = transcript.split(' ').length;
    const avgConfidence = confidenceData.reduce((sum, item) => sum + item.value, 0) / 
                          (confidenceData.length || 1);
    
    let feedbackText = "";
    
    // Content feedback
    if (wordCount < 20) {
      feedbackText += "Your answer was quite brief. Consider elaborating more on your points. ";
    } else if (wordCount > 100) {
      feedbackText += "Your answer was comprehensive, but try to be more concise. ";
    } else {
      feedbackText += "Your answer had a good length. ";
    }
    
    // Confidence feedback
    if (avgConfidence < 2) {
      feedbackText += "Try to speak more confidently and with more volume. ";
    } else if (avgConfidence > 8) {
      feedbackText += "Your speaking volume and confidence were excellent. ";
    } else {
      feedbackText += "Your confidence level was good. ";
    }
    
    setFeedback(feedbackText);
  };
  
  // End the interview session
  const handleFinish = () => {
    // Stop all media streams
    if (webcamRef.current && webcamRef.current.srcObject) {
      webcamRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    
    // Stop speech recognition
    if (recognition.current) {
      recognition.current.stop();
    }
    
    // Generate final feedback
    generateFeedback();
    
    // Reset to start screen
    setIsModalOpen(true);
    setIsPlaying(false);
    setCurrentVideoIndex(0);
  };

  useEffect(() => {
    if (isNextClicked) {
      setIsNextClicked(false); // Reset after transcript is cleared
    }
  }, [isNextClicked]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      {/* Start Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg text-center">
            <h2 className="text-2xl font-bold mb-4">Welcome to HR Simulator</h2>
            <p className="mb-4">Practice your interview skills with our AI-powered simulator</p>
            <button
              onClick={handleStart}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-500 transition"
            >
              Start Interview
            </button>
          </div>
        </div>
      )}

      {/* Main Interface */}
      {isPlaying && (
        <div className="w-full max-w-6xl space-y-4">
          {/* Question Box */}
          <div className="bg-gray-800 rounded-xl p-6 text-center">
            <h2 className="text-2xl text-white font-bold">
              {questions[currentVideoIndex]}
            </h2>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Interviewer Video */}
            <div className="bg-black rounded-xl p-2">
              <h3 className="text-white mb-2">Interviewer</h3>
              <video
                ref={videoRef}
                src={videos[currentVideoIndex]}
                className="w-full h-64 rounded-lg"
              />
            </div>

            {/* Webcam Feed */}
            <div className="bg-black rounded-xl p-2">
              <h3 className="text-white mb-2">Your Webcam</h3>
              <video
                ref={webcamRef}
                autoPlay
                playsInline
                muted // Mute to avoid feedback
                className="w-full h-64 rounded-lg"
              />
            </div>

            {/* Transcription */}
            <div className="bg-gray-800 rounded-xl p-4 h-64">
              <h3 className="text-white mb-2">Live Transcription</h3>
              <div className="bg-gray-700 p-3 rounded-lg h-48 overflow-y-auto">
                <p className="text-white">{transcript}</p>
              </div>
            </div>

            {/* Confidence Graph */}
            <div className="bg-gray-800 rounded-xl p-4 h-64">
              <h3 className="text-white mb-2">Confidence Level</h3>
              <LineChart
                width={400}
                height={200}
                data={confidenceData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis domain={[-10, 10]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#8884d8"
                  strokeWidth={2}
                />
              </LineChart>
            </div>
          </div>

          {/* Feedback Section */}
          {feedback && (
            <div className="bg-gray-800 rounded-xl p-4 mt-4">
              <h3 className="text-white mb-2">Feedback</h3>
              <div className="bg-gray-700 p-3 rounded-lg">
                <p className="text-white">{feedback}</p>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center space-x-4 mt-4">
            <button
              onClick={handleNext}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-500 transition"
            >
              Next Question
            </button>
            <button
              onClick={handleFinish}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-500 transition"
            >
              End Interview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;