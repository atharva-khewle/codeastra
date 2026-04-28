from flask import Flask, request, jsonify
import google.generativeai as genai

app = Flask(__name__)

# Initialize the Gemini client
genai.configure(api_key="AIzaSyBu5UTBCdQiJUer6YYBEECgbHP8RJFsF-0")

@app.route('/generate', methods=['POST'])
def generate_content():
    # Get the input from the request
    data = request.json
    prompt = data.get('prompt', '')

    # Generate content using the Gemini API
    model = genai.GenerativeModel('gemini-2.0-flash')  # Use the correct model name
    response = model.generate_content(prompt)
    print("Generated Response:", response.text)

    # Return the generated content as JSON
    return jsonify({"response": response.text})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5069)