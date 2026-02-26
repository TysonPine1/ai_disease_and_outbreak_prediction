from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from sklearn.ensemble import RandomForestClassifier

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return "AI Disease Prediction API is running."

# -----------------------------
# TRAIN SIMPLE MODEL (demo data)
# -----------------------------

# Features:
# fever, cough, fatigue, headache, breath, vomit, temperature
X = np.array([
    [1,1,1,0,1,0,38.5],  # covid
    [1,1,1,0,0,0,37.8],  # flu
    [1,0,0,1,0,1,39.0],  # dengue
    [1,0,0,1,0,1,40.0],  # malaria
    [0,1,1,0,0,0,37.0],
    [1,1,0,0,1,0,38.2],
])

y = ["covid","flu","dengue","malaria","flu","covid"]

model = RandomForestClassifier()
model.fit(X, y)

# -----------------------------
# API ENDPOINT
# -----------------------------

@app.route("/predict", methods=["POST"])
def predict():
    
    data = request.json

    features = np.array([[
        data["fever"],
        data["cough"],
        data["fatigue"],
        data["headache"],
        data["breath"],
        data["vomit"],
        data["temp"]
    ]])

    prediction = model.predict(features)[0]
    probabilities = model.predict_proba(features)[0]
    print("AI probabilities:", probabilities)

    confidence = float(max(probabilities) * 100)

    return jsonify({
        "disease": prediction,
        "confidence": round(confidence,2)
    })

if __name__ == "__main__":
    app.run(debug=True)