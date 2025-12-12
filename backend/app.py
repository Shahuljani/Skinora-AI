# app.py
import os
import traceback
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
from io import BytesIO
import cv2
import tensorflow as tf

# === IMPORT FUNCTIONS & MODEL LOADER FROM YOUR WORKING predict.py ===
from predict import (
    try_load_model,
    preprocess_for_model,
    CLASSES,
)

app = Flask(__name__)
CORS(app)

# -------------------------
# Load the model EXACTLY like predict.py
# -------------------------
print("🔄 Loading model using predict.py logic...")
model = try_load_model()
print("✅ Model loaded successfully")


# -------------------------
# API Endpoint: Predict
# -------------------------
@app.route("/predict", methods=["POST"])
def predict_api():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    image_bytes = file.read()

    # Convert to OpenCV format
    pil_img = Image.open(BytesIO(image_bytes)).convert("RGB")
    cv_img = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

    # Preprocess using your own method
    x = preprocess_for_model(cv_img)

    # Predict
    probs = model.predict(x)[0].tolist()
    idx = int(np.argmax(probs))
    confidence = float(probs[idx] * 100.0)
    predicted_label = CLASSES[idx]

    return jsonify({
        "predicted_class": predicted_label,
        "confidence": confidence,
        "probabilities": [
            {"label": c, "probability": float(p * 100)}
            for c, p in zip(CLASSES, probs)
        ]
    })


@app.route("/", methods=["GET"])
def home():
    return {"status": "Skin Disease API Running"}


if __name__ == "__main__":
    app.run(port=5000, debug=False)
