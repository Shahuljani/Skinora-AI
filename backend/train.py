# train.py
import os
import cv2
import numpy as np
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import InputLayer, Conv2D, MaxPooling2D, Flatten, Dense, Dropout
from sklearn.model_selection import train_test_split
import random

# --- Configuration ---
DATASET_PATH = "dataset"   # <- make sure this matches your folder name (lowercase 'dataset' as in your Explorer)
IMG_SIZE = 128
RANDOM_STATE = 42
EPOCHS = 10
BATCH_SIZE = 32
# ---------------------

# reproducibility (best-effort)
np.random.seed(RANDOM_STATE)
random.seed(RANDOM_STATE)

if not os.path.exists(DATASET_PATH) or not os.path.isdir(DATASET_PATH):
    raise SystemExit(f"Dataset path not found: '{DATASET_PATH}'. Make sure the folder exists and contains class subfolders.")

# Auto-detect classes (subfolders)
CLASSES = [d for d in sorted(os.listdir(DATASET_PATH)) if os.path.isdir(os.path.join(DATASET_PATH, d))]
if len(CLASSES) == 0:
    raise SystemExit(f"No class subfolders found inside '{DATASET_PATH}'. Each class should be a folder with images.")

print("CLASS ORDER USED FOR TRAINING:", CLASSES)

def load_data():
    images = []
    labels = []
    for label, folder in enumerate(CLASSES):
        path = os.path.join(DATASET_PATH, folder)
        for file in os.listdir(path):
            img_path = os.path.join(path, file)
            # only consider common image file extensions
            if not img_path.lower().endswith((".png", ".jpg", ".jpeg", ".bmp", ".tif", ".tiff")):
                continue
            image = cv2.imread(img_path)
            if image is None:
                print("Warning: couldn't read", img_path)
                continue
            # convert BGR->RGB, resize, normalize
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            image = cv2.resize(image, (IMG_SIZE, IMG_SIZE))
            image = image.astype("float32") / 255.0
            images.append(image)
            labels.append(label)
    return np.array(images), np.array(labels)

print("📌 Loading dataset...")
X, y = load_data()
if len(X) == 0:
    raise SystemExit("No images found — check DATASET_PATH and folder structure.")

y = to_categorical(y, num_classes=len(CLASSES))

# Shuffle + split with stratification
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y.argmax(axis=1)
)

print("Dataset Loaded!")
print("Train size:", len(X_train))
print("Test size:", len(X_test))

# Build a simple CNN with an explicit input layer (avoids input_shape warning)
model = Sequential([
    InputLayer(input_shape=(IMG_SIZE, IMG_SIZE, 3)),
    Conv2D(32, (3,3), activation="relu"),
    MaxPooling2D(2,2),

    Conv2D(64, (3,3), activation="relu"),
    MaxPooling2D(2,2),

    Conv2D(128, (3,3), activation="relu"),
    MaxPooling2D(2,2),

    Flatten(),
    Dense(128, activation="relu"),
    Dropout(0.5),
    Dense(len(CLASSES), activation="softmax")
])

model.compile(
    optimizer="adam",
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

print("📌 Training the model...")
model.fit(X_train, y_train, epochs=EPOCHS, batch_size=BATCH_SIZE, validation_split=0.1)

# Evaluate
loss, acc = model.evaluate(X_test, y_test, verbose=0)
print(f"Test accuracy: {acc:.4f}  loss: {loss:.4f}")

# Save model and weights (correct naming)
model.save("skin_disease_model.keras")                     # recommended native Keras format
model.save_weights("skin_disease.weights.h5")               # MUST end with ".weights.h5"
print("✅ Model saved: skin_disease_model.keras")
print("✅ Weights saved: skin_disease.weights.h5")

# Save the class-order mapping to a small text file for inference
with open("class_names.txt", "w", encoding="utf-8") as f:
    for c in CLASSES:
        f.write(c + "\n")
print("✅ Saved class order to class_names.txt")
print(CLASSES)