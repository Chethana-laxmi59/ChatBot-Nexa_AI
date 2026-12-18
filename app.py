from flask import Flask, render_template, request, jsonify
from google import genai
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Connect to Gemini
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json()
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({"reply": "Please enter a message."}), 400

    try:
        response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=user_message,
    config={
        "max_output_tokens": 300,
        "temperature": 0.7
    }
)

        return jsonify({"reply": response.text})

    except Exception as error:
        error_message = str(error)

        print("Gemini error:", error_message)

        if "503" in error_message:
            return jsonify({
                "reply": "Gemini is temporarily busy! Please try again in a little while."
            }), 503

        return jsonify({
            "reply": "Something went wrong while generating your response."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)