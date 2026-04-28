import { useState, useRef } from 'react';
import axios from 'axios';

const ATSScoreCard = () => {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError(null);
    } else {
      setError('Please select a PDF file');
      setFile(null);
      setFileName('');
    }
  };

  const uploadToTempServer = async (file) => {
    // First, we need to upload the PDF to a temporary server to get a URL
    // For this example, we'll use Firebase Storage or a similar service
    // This is a placeholder - you'll need to implement this part with your storage solution
    
    // For demonstration, let's assume we use FormData to upload to your own temporary storage
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch('https://your-temp-storage-service.com/upload', {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      return data.fileUrl; // The URL of the uploaded PDF
    } catch (error) {
      throw new Error('Failed to upload file. Please try again.');
    }
  };

  const convertPdfToText = async (pdfUrl) => {
    const options = {
      method: 'GET',
      url: 'https://pdf-to-text-converter3.p.rapidapi.com/api',
      params: { pdf_url: pdfUrl },
      headers: {
        'x-rapidapi-key': '7faa5819fcmsh4711fd0844c4892p1b8999jsnfa98262bfa76',
        'x-rapidapi-host': 'pdf-to-text-converter3.p.rapidapi.com'
      }
    };

    try {
      const response = await axios.request(options);
      return response.data;
    } catch (error) {
      throw new Error('Failed to convert PDF to text');
    }
  };

  const analyzeWithGemini = async (resumeText) => {
    try {
      const prompt = `
        Analyze this resume text for ATS compatibility:
        
        ${resumeText}
        
        Please provide:
        1. An ATS score out of 100
        2. Key strengths of the resume
        3. Areas for improvement
        4. Missing keywords that should be added
        5. Specific recommendations to improve the resume
      `;
      
      // Use the correct port number
      const response = await axios.post('http://192.168.0.181:5078/generate', {
        prompt: prompt
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        // Adding this may help with CORS issues
        withCredentials: false
      });
      
      return response.data.response;
    } catch (error) {
      console.error("API Error:", error);
      throw new Error('Failed to analyze resume with AI');
    }
  };

  // For local file reading and direct upload to your API
  const handleLocalFileUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Read the file as text directly
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        try {
          // Use the ArrayBuffer data
          const arrayBuffer = event.target.result;
          
          // Create FormData to send the file
          const formData = new FormData();
          formData.append('pdf', new Blob([arrayBuffer], { type: 'application/pdf' }));
          
          // Send to a modified endpoint on your Flask server that accepts FormData
          const response = await fetch('http://192.168.0.214:5069/analyze-resume', {
            method: 'POST',
            body: formData,
          });
          
          if (!response.ok) {
            throw new Error('Server responded with an error');
          }
          
          const data = await response.json();
          setResult(data.response);
        } catch (error) {
          setError(error.message || 'Error processing your resume');
        } finally {
          setIsLoading(false);
        }
      };
      
      reader.onerror = () => {
        setError('Error reading file');
        setIsLoading(false);
      };
      
      // Start reading the file
      reader.readAsArrayBuffer(file);
    } catch (err) {
      setError(err.message || 'An error occurred during analysis');
      setIsLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // For this simplified approach, we'll use FileReader to read file as text
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        try {
          // Because we can't directly get a public URL for the PDF without a server,
          // we'll send the text content from the PDF directly to our Python API
          // This is a simplified approach, as extracting text from PDFs in browser is limited
          
          // Instead, let's create a blob URL from the file
          const pdfBlob = new Blob([file], { type: 'application/pdf' });
          const pdfObjectUrl = URL.createObjectURL(pdfBlob);
          
          // Send the object URL or file content to your Python API
          // This would require your Python API to handle PDF extraction directly
          const prompt = `
            This is a request to analyze a resume. The resume content is attached.
            Please provide:
            1. An ATS score out of 100
            2. Key strengths of the resume
            3. Areas for improvement
            4. Missing keywords that should be added
            5. Specific recommendations to improve the resume
          `;
          
          // Send to your Gemini-powered API
          const response = await axios.post('http://192.168.0.214:5069/generate', {
            prompt: prompt,
            // In a real implementation, you'd need to find a way to extract text from the PDF
            // and send that text instead
            file_content: "This is where the PDF text would go if we could extract it client-side"
          });
          
          if (response.data && response.data.response) {
            setResult(response.data.response);
          } else {
            throw new Error('Invalid response from AI service');
          }
        } catch (error) {
          console.error('Analysis error:', error);
          setError(error.message || 'Failed to analyze resume');
        } finally {
          setIsLoading(false);
        }
      };
      
      reader.onerror = () => {
        setError('Error reading file');
        setIsLoading(false);
      };
      
      // Start reading the file
      reader.readAsText(file);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'An error occurred during analysis');
      setIsLoading(false);
    }
  };

  // This is the preferred approach using the RapidAPI service
  const handleRapidApiUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. First upload the file to get a publicly accessible URL
      // This is a placeholder - you need to implement this with your preferred file hosting
      // For example: AWS S3, Firebase Storage, etc.
      const publicUrl = await uploadFileToGetPublicUrl(file);
      
      // 2. Use RapidAPI to convert the PDF to text
      const options = {
        method: 'GET',
        url: 'https://pdf-to-text-converter3.p.rapidapi.com/api',
        params: { pdf_url: encodeURIComponent(publicUrl) },
        headers: {
          'x-rapidapi-key': '7faa5819fcmsh4711fd0844c4892p1b8999jsnfa98262bfa76',
          'x-rapidapi-host': 'pdf-to-text-converter3.p.rapidapi.com'
        }
      };
      
      const rapidApiResponse = await axios.request(options);
      const extractedText = rapidApiResponse.data.text || '';
      
      // 3. Send the extracted text to your Gemini API
      const prompt = `
        Analyze this resume text for ATS compatibility:
        
        ${extractedText}
        
        Please provide:
        1. An ATS score out of 100
        2. Key strengths of the resume
        3. Areas for improvement
        4. Missing keywords that should be added
        5. Specific recommendations to improve the resume
      `;
      
      const geminiResponse = await axios.post('http://192.168.0.214:5069/generate', {
        prompt: prompt
      });
      
      setResult(geminiResponse.data.response);
    } catch (err) {
      console.error('Error in process:', err);
      setError(err.message || 'An error occurred during analysis');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to upload file and get public URL
  const uploadFileToGetPublicUrl = async (file) => {
    // This is a placeholder implementation
    // You would need to implement file uploads to your preferred storage service
    
    // Example using a mock service - replace with your actual implementation
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await fetch('https://your-upload-service.com/upload', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      return data.url; // The public URL of the uploaded file
    } catch (error) {
      throw new Error('Failed to upload file to get a public URL');
    }
  };

  // Simpler implementation for demonstration purposes
  const handleSimpleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Read file as text (this won't work properly for PDFs but it's a simplified example)
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        const fileContent = event.target.result;
        
        // Create a prompt for Gemini that mentions we're working with a resume
        const prompt = `
          I'm sending you a resume for ATS compatibility analysis. 
          Due to technical limitations, I can't send the full content, but please analyze what you can.
          
          Provide an analysis with:
          1. An ATS score estimation (out of 100)
          2. Common resume improvement tips
          3. Keywords that are typically important for resumes
          4. Formatting recommendations
          5. General advice for making resumes more ATS-friendly
        `;
        
        // Update to use the correct port
        const response = await axios.post('http://192.168.0.181:5078/generate', {
          prompt: prompt
        }, {
          headers: {
            'Content-Type': 'application/json'
          },
          withCredentials: false
        });
        
        setResult(response.data.response);
      };
      
      reader.onerror = () => {
        setError('Error reading file');
      };
      
      reader.readAsText(file);
    } catch (err) {
      setError(err.message || 'An error occurred during analysis');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBrowse = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-secondary-900 mb-4">ATS Resume Score</h2>
      
      <div className="bg-white p-6 rounded-lg shadow-md border border-secondary-200">
        <h3 className="font-medium text-secondary-800 mb-4">Upload your resume to check its ATS compatibility</h3>
        
        <div className="mb-6">
          <p className="text-sm text-secondary-600 mb-2">
            Our AI will analyze your resume and provide recommendations to improve its chances of passing through Applicant Tracking Systems.
          </p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <input
              type="file"
              ref={fileInputRef}
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            
            <div className="flex-1 border border-secondary-300 rounded-lg p-4 flex items-center justify-between bg-secondary-50">
              <span className="text-secondary-700 truncate">
                {fileName || 'No file selected'}
              </span>
              <button
                type="button"
                onClick={handleBrowse}
                className="px-4 py-1 bg-secondary-200 text-secondary-700 rounded-md hover:bg-secondary-300 transition-colors"
              >
                Browse
              </button>
            </div>
            
            <button
              type="button"
              onClick={handleSimpleUpload} // Use the simplified version for this demo
              disabled={!file || isLoading}
              className={`px-6 py-2 rounded-md ${
                !file || isLoading 
                  ? 'bg-primary-300 cursor-not-allowed' 
                  : 'bg-primary-500 hover:bg-primary-600'
              } text-white transition-colors`}
            >
              {isLoading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
          
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
              {error}
            </div>
          )}
          
          {isLoading && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            </div>
          )}
          
          {result && !isLoading && (
            <div className="mt-6 space-y-4">
              <h3 className="text-lg font-semibold text-secondary-900">Analysis Results</h3>
              
              <div className="p-6 bg-white border border-secondary-200 rounded-lg shadow-sm">
                <div className="prose prose-sm max-w-none">
                  {/* Format the response from Gemini with proper styling */}
                  {result.split('\n').map((line, idx) => {
                    // Check if the line is a heading
                    if (line.match(/^#+\s/)) {
                      return <h4 key={idx} className="font-bold text-secondary-900 mt-4">{line.replace(/^#+\s/, '')}</h4>;
                    }
                    // Check if the line is a list item
                    else if (line.match(/^\s*[\-\*]\s/)) {
                      return <li key={idx} className="ml-4">{line.replace(/^\s*[\-\*]\s/, '')}</li>;
                    }
                    // Check if it might be a score
                    else if (line.match(/score/i) && line.match(/\d+/)) {
                      return <p key={idx} className="text-lg font-bold text-primary-700">{line}</p>;
                    }
                    // Regular paragraph
                    else if (line.trim()) {
                      return <p key={idx} className="text-secondary-700">{line}</p>;
                    }
                    // Empty line
                    return <br key={idx} />;
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ATSScoreCard;