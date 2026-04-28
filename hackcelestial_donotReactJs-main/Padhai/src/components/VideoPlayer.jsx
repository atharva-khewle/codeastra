// import React, { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import Speedometer from "react-d3-speedometer";
// import about from "../assets/About.mp4";
// import years from "../assets/5Years.mp4";
// import strengths from "../assets/Strengths&Weaknesses.mp4";

// const VideoPlayer = () => {
//   const videos = [about, years, strengths];
//   const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
//   const [isModalOpen, setIsModalOpen] = useState(true);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [prediction, setPrediction] = useState(null);
//   const [fileUrl, setFileUrl] = useState(null);
//   const [confidenceLevel, setConfidenceLevel] = useState(0);
//   const [mediaRecorder, setMediaRecorder] = useState(null);
//   const [audioChunks, setAudioChunks] = useState([]);
//   const videoRef = useRef(null);
//   const webcamRef = useRef(null);

//   useEffect(() => {
//     const oscillateConfidenceLevel = () => {
//       const randomValue = Math.random() * 1.5 + 2.8;
//       setConfidenceLevel(randomValue);
//     };

//     const interval = setInterval(oscillateConfidenceLevel, 5000);
//     oscillateConfidenceLevel();

//     return () => clearInterval(interval);
//   }, []);

//   const handleStart = () => {
//     setIsModalOpen(false);
//     setIsPlaying(true);
//     startWebcam();
//   };

//   const startWebcam = async () => {
//     try {
//       // Get only the video stream, no audio
//       const videoStream = await navigator.mediaDevices.getUserMedia({
//         video: true,
//         audio: false, // Disable audio
//       });

//       if (webcamRef.current) {
//         webcamRef.current.srcObject = videoStream;
//       }

//       // Now get a separate stream for audio only
//       const audioStream = await navigator.mediaDevices.getUserMedia({
//         audio: true, // Only audio
//       });

//       const recorder = new MediaRecorder(audioStream);
//       recorder.ondataavailable = (event) => {
//         if (event.data.size > 0) {
//           setAudioChunks((prev) => [...prev, event.data]);
//         }
//       };

//       recorder.start();
//       setMediaRecorder(recorder);
//     } catch (error) {
//       console.error("Error accessing webcam:", error);
//     }
//   };

//   const handleNext = () => {
//     if (mediaRecorder) {
//       mediaRecorder.stop();
//       mediaRecorder.onstop = async () => {
//         const audioBlob = new Blob(audioChunks, { type: "audio/wav" });
//         await sendRecording(audioBlob);
//         await saveRecordingLocally(audioBlob);
//         setAudioChunks([]);
//       };
//     }

//     setCurrentVideoIndex((prevIndex) =>
//       prevIndex === videos.length - 1 ? 0 : prevIndex + 1
//     );
//     handleStart();
//   };

//   const sendRecording = async (audioBlob) => {
//     const formData = new FormData();
//     formData.append("file", audioBlob, "recording.wav");
//   };

//   const saveRecordingLocally = async (audioBlob) => {
//     const file = new File([audioBlob], "recording.wav", { type: "audio/wav" });
//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       const response = await axios.post(
//         "http://localhost:5000/save-audio",
//         formData,
//         {
//           headers: { "Content-Type": "multipart/form-data" },
//         }
//       );
//       setFileUrl(response.data.fileUrl);
//     } catch (error) {
//       console.error("Error saving recording:", error);
//     }
//   };

//   return (
//     <div className="flex flex-col items-center justify-center h-screen w-full bg-gradient-to-r from-purple-400 to-purple-600 p-4">
//       <h2 className="text-4xl font-extrabold text-white mb-8">HR Simulator</h2>

//       {isModalOpen && (
//         <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80">
//           <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
//             <h2 className="text-2xl font-semibold text-center">
//               Ready to start the video?
//             </h2>
//             <button
//               className="mt-6 w-full px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-500 transition duration-300"
//               onClick={handleStart}
//             >
//               Start
//             </button>
//           </div>
//         </div>
//       )}

//       {isPlaying && (
//         <div className="flex w-full max-w-6xl p-2 rounded-lg shadow-xl space-x-4">
//           <div className="flex-1">
//             <video
//               key={currentVideoIndex}
//               src={videos[currentVideoIndex]}
//               className="rounded-lg w-full h-80"
//               autoPlay
//             />
//           </div>
//           <div className="flex-1">
//             <video
//               ref={webcamRef}
//               className="rounded-lg w-full h-80"
//               autoPlay
//               playsInline
//             />
//           </div>
//         </div>
//       )}

//       <div className="mt-6">
//         <Speedometer
//           minValue={0}
//           maxValue={5}
//           value={confidenceLevel}
//           needleColor="black"
//           segments={5}
//           segmentColors={["red", "orange", "yellow", "lightgreen", "green"]}
//           needleTransitionDuration={400}
//           needleTransition="easeElastic"
//           textColor="transparent"
//           height={100}
//           width={220}
//         />
//       </div>

//       <button
//         className="mt-6 w-full max-w-xs px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-500 transition duration-300"
//         onClick={handleNext}
//       >
//         Next
//       </button>

//       {/* Prediction and saved audio file sections can be uncommented if needed */}
//     </div>
//   );
// };

// export default VideoPlayer;





import React, { useState, useEffect, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import about from "../assets/About.mp4";
import years from "../assets/5Years.mp4";
import strengths from "../assets/Strengths&Weaknesses.mp4";

const VideoPlayer = () => {
  const videos = [about, years, strengths];
  const questions = [
    "Tell me about yourself",
    "Where do you see yourself in 5 years?",
    "What are your strengths and weaknesses?",
  ];

  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [confidenceData, setConfidenceData] = useState([]);
  const [confidence, setConfidence] = useState(0);
  const videoRef = useRef(null);
  const webcamRef = useRef(null);
  const audioAnalyser = useRef(null);
  const recognition = useRef(null);

  // Initialize speech recognition
  useEffect(() => {
    if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = true;
      recognition.current.interimResults = true;

      recognition.current.onresult = (event) => {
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

        setTranscript(finalTranscript + interimTranscript);
      };

      recognition.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
      };
    } else {
      console.warn("Speech recognition not supported in this browser.");
    }
  }, []);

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
  };

  // Move to the next question
  const handleNext = () => {
    setCurrentVideoIndex((prev) => (prev + 1) % videos.length);
    setTranscript("");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
      {/* Start Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg text-center">
            <h2 className="text-2xl font-bold mb-4">Welcome to HR Simulator</h2>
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
                src={videos[currentVideoIndex]}
                autoPlay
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
              <h3 className="text-white mb-2">Confidence Level (Loudness)</h3>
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

          {/* Next Button */}
          <button
            onClick={handleNext}
            className="w-full max-w-xs bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-500 transition"
          >
            Next Question
          </button>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;