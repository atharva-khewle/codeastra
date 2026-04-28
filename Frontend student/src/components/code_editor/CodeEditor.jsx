import { useRef, useState, useEffect } from "react";
import { Editor } from "@monaco-editor/react";
import LanguageSelector from "./LanguageSelector";
import { CODE_SNIPPETS, WRONG_CODE_SNIPPETS } from "./constants";
import Output from "./Output";
import { ref, onValue, update } from "firebase/database";
import { realtimeDb } from "../../firebase";

const CodeEditor = ({ question }) => {
  const editorRef = useRef();
  const [value, setValue] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [isDSAMode, setIsDSAMode] = useState(false);
  const [isDebugMode, setIsDebugMode] = useState(false);
  const [currentDebugIndex, setCurrentDebugIndex] = useState(0);
  const [showNextButton, setShowNextButton] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const debugRunRefPath = "debug_runs/-O7DvYO6LaeU_3BZyzVm";

  // Use window.innerWidth to determine layout
  const [isVerticalLayout, setIsVerticalLayout] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsVerticalLayout(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const onMount = (editor) => {
    editorRef.current = editor;
    editor.focus();
  };

  const onSelect = (language) => {
    setLanguage(language);
    if (isDSAMode) {
      setValue(CODE_SNIPPETS[language]);
    } else if (isDebugMode) {
      setValue(WRONG_CODE_SNIPPETS[language][currentDebugIndex]);
    } else {
      setValue("");
    }
  };

  const handleModeClick = (mode) => {
    if (mode === "DSA") {
      setIsDSAMode(true);
      setIsDebugMode(false);
      setValue(CODE_SNIPPETS[language]);
    } else if (mode === "Debug") {
      setIsDebugMode(true);
      setIsDSAMode(false);
      setValue(WRONG_CODE_SNIPPETS[language][currentDebugIndex]);
      setShowNextButton(false);
      checkFirebaseSuccess();
    }
  };

  const checkFirebaseSuccess = () => {
    const successRef = ref(realtimeDb, debugRunRefPath);
    onValue(successRef, (snapshot) => {
      const data = snapshot.val();
      if (data && data.success) {
        setIsSuccess(true);
        setShowNextButton(true);
      } else {
        setIsSuccess(false);
        setShowNextButton(false);
      }
    });
  };

  const handleNextClick = () => {
    const successRef = ref(realtimeDb, debugRunRefPath);
    update(successRef, { success: false });

    const nextIndex = (currentDebugIndex + 1) % WRONG_CODE_SNIPPETS[language].length;
    setCurrentDebugIndex(nextIndex);
    setValue(WRONG_CODE_SNIPPETS[language][nextIndex]);
    setShowNextButton(false);
  };

  useEffect(() => {
    if (isDebugMode) {
      checkFirebaseSuccess();
    }
    
    // Initialize with starter code if a question is provided
    if (question && question.starterCode) {
      setValue(question.starterCode);
    }
  }, [isDebugMode, question]);

  return (
    <div className="w-full p-4 bg-gray-100 rounded-lg">
      <div className={`${isVerticalLayout ? 'flex flex-col' : 'flex'} gap-4 w-full`}>
        <div className={isVerticalLayout ? 'w-full' : 'w-1/2'}>
          <div className="flex gap-2 mb-4">
            <button 
              className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700" 
              onClick={() => handleModeClick("DSA")}
            >
              DSA
            </button>
            <button 
              className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600" 
              onClick={() => handleModeClick("Debug")}
            >
              Debug
            </button>
            <LanguageSelector language={language} onSelect={onSelect} />
          </div>
          <Editor
            options={{
              minimap: {
                enabled: false,
              },
            }}
            height="70vh"
            theme="vs-light"
            language={language}
            defaultValue={isDSAMode ? CODE_SNIPPETS[language] : ""}
            onMount={onMount}
            value={value}
            onChange={(value) => setValue(value)}
          />
        </div>
        <div className={isVerticalLayout ? 'w-full' : 'w-1/2'}>
          <Output
            editorRef={editorRef}
            language={language}
            isDSAMode={isDSAMode}
            isDebugMode={isDebugMode}
          />
          {isDebugMode && showNextButton && (
            <button 
              onClick={handleNextClick} 
              className="mt-4 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;
