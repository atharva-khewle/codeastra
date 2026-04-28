from flask import Flask, request, jsonify
import google.generativeai as genai
from flask_cors import CORS
import requests

app = Flask(__name__)

# Enable CORS properly - uncomment this
CORS(app, origins=["http://localhost:5173"], supports_credentials=True)

# Initialize the Gemini client
genai.configure(api_key="AIzaSyBu5UTBCdQiJUer6YYBEECgbHP8RJFsF-0")

@app.route('/generate', methods=['POST', 'OPTIONS'])
def generate_content():
    # Handle preflight requests
    if request.method == 'OPTIONS':
        return handle_preflight()
        
    try:
        # Get the input from the request
        data = request.json
        prompt = data.get('prompt', '')

        # Add instructions to avoid markdown formatting
        prompt = f"""
        {prompt}
        
        Important instructions:
        - Provide your analysis in plain text format
        - Do not use markdown formatting like # for headings or * for bullet points
        - Use simple numbering (1., 2., etc.) and clear section titles
        - Keep your response structured but avoid special formatting characters
        """

        # Generate content using the Gemini API
        model = genai.GenerativeModel('gemini-2.0-flash')
        
        # Configure the generation parameters for better resume analysis
        generation_config = {
            "temperature": 0.4,
            "top_p": 0.8,
            "top_k": 40,
            "max_output_tokens": 2048,
        }
        
        response = model.generate_content(prompt, generation_config=generation_config)
        print("Generated Response:", response.text)

        # Return the generated content as JSON with CORS headers
        resp = jsonify({"response": response.text})
        return add_cors_headers(resp)
    except Exception as e:
        print(f"Error: {str(e)}")
        resp = jsonify({"error": str(e)}), 500
        return add_cors_headers(resp[0]), resp[1]

@app.route('/convert-pdf', methods=['POST', 'OPTIONS'])
def convert_pdf():
    # Handle preflight requests
    if request.method == 'OPTIONS':
        return handle_preflight()
        
    try:
        data = request.json
        pdf_url = data.get('pdf_url')
        
        if not pdf_url:
            resp = jsonify({"error": "No PDF URL provided"}), 400
            return add_cors_headers(resp[0]), resp[1]
        
        # Use RapidAPI to convert the PDF to text
        url = "https://pdf-to-text-converter3.p.rapidapi.com/api"
        querystring = {"pdf_url": pdf_url}
        
        headers = {
            "x-rapidapi-key": "7faa5819fcmsh4711fd0844c4892p1b8999jsnfa98262bfa76",
            "x-rapidapi-host": "pdf-to-text-converter3.p.rapidapi.com"
        }
        
        response = requests.get(url, headers=headers, params=querystring)
        pdf_text = response.json()
        
        resp = jsonify({"text": pdf_text})
        return add_cors_headers(resp)
    except Exception as e:
        print(f"Error in PDF conversion: {str(e)}")
        resp = jsonify({"error": str(e)}), 500
        return add_cors_headers(resp[0]), resp[1]

@app.route('/analyze-resume', methods=['POST', 'OPTIONS'])
def analyze_resume():
    # Handle preflight requests
    if request.method == 'OPTIONS':
        return handle_preflight()
        
    try:
        # This endpoint expects a PDF file in the request
        if 'pdf' not in request.files:
            resp = jsonify({"error": "No PDF file provided"}), 400
            return add_cors_headers(resp[0]), resp[1]
            
        pdf_file = request.files['pdf']
        
        # Save the file temporarily
        temp_path = "temp_resume.pdf"
        pdf_file.save(temp_path)
        
        # You would need to implement PDF text extraction here
        # For this example, we'll just use a placeholder
        extracted_text = "Resume content would be extracted here"
        
        # Create a prompt for Gemini with instruction to avoid markdown
        prompt = f"""
        Analyze this resume text for ATS compatibility:
        
        {extracted_text}
        
        Please provide:
        1. An ATS score out of 100
        2. Key strengths of the resume
        3. Areas for improvement
        4. Missing keywords that should be added
        5. Specific recommendations to improve the resume
        
        Important instructions:
        - Provide your analysis in plain text format without markdown 
        - Do not use markdown formatting like # for headings or * for bullet points
        - Use simple numbering and clear section titles
        - Keep your response structured but avoid special formatting characters
        """
        
        # Generate content using the Gemini API
        model = genai.GenerativeModel('gemini-2.0-flash')
        response = model.generate_content(prompt)
        
        resp = jsonify({"response": response.text})
        return add_cors_headers(resp)
    except Exception as e:
        print(f"Error in resume analysis: {str(e)}")
        resp = jsonify({"error": str(e)}), 500
        return add_cors_headers(resp[0]), resp[1]

# Helper functions for CORS
def handle_preflight():
    response = jsonify({'status': 'success'})
    return add_cors_headers(response)

def add_cors_headers(response):
    response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.add('Access-Control-Allow-Credentials', 'true')
    return response

if __name__ == '__main__':
    print("Starting Flask server on port 5078...")
    app.run(host='0.0.0.0', port=5078, debug=True)