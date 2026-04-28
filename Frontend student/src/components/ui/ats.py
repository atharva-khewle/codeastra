from flask import Flask, request, jsonify
import google.generativeai as genai
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Initialize the Gemini client
genai.configure(api_key="AIzaSyBu5UTBCdQiJUer6YYBEECgbHP8RJFsF-0")

@app.route('/generate', methods=['POST'])
def generate_content():
    try:
        # Get the input from the request
        data = request.json
        prompt = data.get('prompt', '')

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

        # Return the generated content as JSON
        return jsonify({"response": response.text})
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/convert-pdf', methods=['POST'])
def convert_pdf():
    try:
        data = request.json
        pdf_url = data.get('pdf_url')
        
        if not pdf_url:
            return jsonify({"error": "No PDF URL provided"}), 400
        
        # Use RapidAPI to convert the PDF to text
        url = "https://pdf-to-text-converter3.p.rapidapi.com/api"
        querystring = {"pdf_url": pdf_url}
        
        headers = {
            "x-rapidapi-key": "7faa5819fcmsh4711fd0844c4892p1b8999jsnfa98262bfa76",
            "x-rapidapi-host": "pdf-to-text-converter3.p.rapidapi.com"
        }
        
        response = requests.get(url, headers=headers, params=querystring)
        pdf_text = response.json()
        
        return jsonify({"text": pdf_text})
    except Exception as e:
        print(f"Error in PDF conversion: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/analyze-resume', methods=['POST'])
def analyze_resume():
    try:
        # This endpoint expects a PDF file in the request
        if 'pdf' not in request.files:
            return jsonify({"error": "No PDF file provided"}), 400
            
        pdf_file = request.files['pdf']
        
        # Save the file temporarily
        temp_path = "temp_resume.pdf"
        pdf_file.save(temp_path)
        
        # You would need to implement PDF text extraction here
        # For this example, we'll just use a placeholder
        extracted_text = "Resume content would be extracted here"
        
        # Create a prompt for Gemini
        prompt = f"""
        Analyze this resume text for ATS compatibility:
        
        {extracted_text}
        
        Please provide:
        1. An ATS score out of 100
        2. Key strengths of the resume
        3. Areas for improvement
        4. Missing keywords that should be added
        5. Specific recommendations to improve the resume
        """
        
        # Generate content using the Gemini API
        model = genai.GenerativeModel('gemini-2.0-flash')
        response = model.generate_content(prompt)
        
        return jsonify({"response": response.text})
    except Exception as e:
        print(f"Error in resume analysis: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5069)