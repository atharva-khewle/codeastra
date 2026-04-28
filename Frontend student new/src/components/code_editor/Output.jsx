import { useState } from "react";
import { executeCode } from "./api";
import { ref, update } from "firebase/database";
import { realtimeDb } from "../../firebase";
import { dsaQuestions } from "./dsaQuestions";

const Output = ({ editorRef, language, isDSAMode, isDebugMode }) => {
  const [output, setOutput] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const questions = dsaQuestions;
  const currentQuestion = questions[currentQuestionIndex];

  const runCode = async () => {
    const sourceCode = editorRef.current.getValue();
    if (!sourceCode) return;

    try {
      setIsLoading(true);
      const { run: result } = await executeCode(language, sourceCode);
      const outputLines = result.output.split("\n");
      setOutput(outputLines);
      const userOutput = outputLines[0].trim();

      // DSA Mode: Check if the user's output matches the expected output
      if (isDSAMode) {
        if (userOutput === currentQuestion.expectedOutput) {
          alert("Success! Your code produced the correct output.");
          // Move to the next question if available
          if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
          } else {
            alert("All questions completed!");
          }
        } else {
          alert(`Incorrect Output. Expected: ${currentQuestion.expectedOutput}, but got: ${userOutput}`);
          setIsError(true);
        }
      }

      // Debug mode: Log success to Firebase Realtime Database
      if (isDebugMode && !result.output.includes("Error")) {
        const specificRef = ref(realtimeDb, "debug_runs/-O7DvYO6LaeU_3BZyzVm");

        // Update the existing entry
        await update(specificRef, {
          code: sourceCode,
          language: language,
          timestamp: new Date().toISOString(),
          success: true,
        });

        alert("Success! Code ran successfully in Debug Mode and updated the existing entry.");
      }
    } catch (error) {
      console.log(error);
      alert(error.message || "Unable to run code");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <div className="w-full cursor-default">
      <p className="mb-2 text-lg text-white">Output</p>
      <button
        className={`mb-4 px-4 py-2 bg-[#0dab95] text-white rounded hover:bg-[#09857a] ${isLoading ? 'opacity-70' : ''}`}
        disabled={isLoading}
        onClick={runCode}
      >
        {isLoading ? 'Running...' : 'Run Code'}
      </button>

      {/* Conditionally render either the DSA mode questions or a debug message */}
      {isDSAMode && currentQuestion && (
        <div className="bg-gray-100 p-4 rounded-md mb-4">
          <p className="text-lg font-bold">Question:</p>
          <p>{currentQuestion.question}</p>
          <p className="text-lg font-bold mt-4">Sample Input:</p>
          <p>{currentQuestion.sampleInput}</p>
        </div>
      )}

      {/* Show debug message if in Debug Mode */}
      {isDebugMode && (
        <div className="bg-gray-100 p-4 rounded-md mb-4">
          <p className="text-lg font-bold text-blue-500">Debug Mode:</p>
          <p>Debug the given code and make it run without errors.</p>
        </div>
      )}

      <div
        className={`h-[50vh] p-2 bg-white rounded-md border ${
          isError ? 'border-red-500 text-red-400' : 'border-gray-300 text-gray-700'
        } overflow-y-auto`}
      >
        {output
          ? output.map((line, i) => <p key={i}>{line}</p>)
          : 'Click "Run Code" to see the output here'}
      </div>
    </div>
  );
};

export default Output;
