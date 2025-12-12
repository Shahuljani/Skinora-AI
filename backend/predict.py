# predict.py
import os
import cv2
import numpy as np
import traceback
import h5py
import tensorflow as tf
from tensorflow.keras.models import load_model
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import InputLayer, Conv2D, MaxPooling2D, Flatten, Dense, Dropout
import tkinter as tk
from tkinter import filedialog

# --- Config ---
POSSIBLE_MODEL_FILES = [
    "skin_disease_model.keras",
    "skin_disease_model.h5",
    "skin_disease_model.hdf5"
]
POSSIBLE_WEIGHTS_FILES = [
    "skin_disease.weights.h5",
    "skin_disease_weights.h5",
    "skin_disease_model.h5"   # sometimes the .h5 contains weights under model_weights group
]
CLASS_NAMES_FILE = "class_names.txt"
IMG_SIZE = 128
CONFIDENCE_THRESHOLD = 60.0   # percent
# ------------------

def load_class_names(path=CLASS_NAMES_FILE):
    if not os.path.exists(path):
        raise FileNotFoundError(f"Class names file not found: {path}. Run training first.")
    with open(path, "r", encoding="utf-8") as f:
        classes = [line.strip() for line in f if line.strip()]
    if len(classes) == 0:
        raise ValueError("No class names found in class_names.txt")
    return classes

CLASSES = load_class_names()

# ------------------------- MODEL ARCHITECTURE (same as training) -------------------------
def build_model(num_classes):
    model = Sequential([
        InputLayer(input_shape=(IMG_SIZE, IMG_SIZE, 3)),
        Conv2D(32, (3,3), activation="relu", name="conv2d_1"),
        MaxPooling2D(2,2, name="maxpool_1"),

        Conv2D(64, (3,3), activation="relu", name="conv2d_2"),
        MaxPooling2D(2,2, name="maxpool_2"),

        Conv2D(128, (3,3), activation="relu", name="conv2d_3"),
        MaxPooling2D(2,2, name="maxpool_3"),

        Flatten(name="flatten"),
        Dense(128, activation="relu", name="dense_1"),
        Dropout(0.5, name="dropout"),
        Dense(num_classes, activation="softmax", name="dense_out")
    ])
    model.compile(optimizer="adam", loss="categorical_crossentropy")
    return model

# ------------------------- HELPER: load weights from h5py -------------------------
def load_weights_from_h5_by_mapping(model, h5path):
    """
    Try mapping stored HDF5 groups to model.layers by layer.name and set weights manually.
    Returns True on success (all layers with weights matched), False otherwise.
    """
    print(f"Trying manual weight mapping from HDF5: {h5path}")
    if not os.path.exists(h5path):
        print("File not found:", h5path)
        return False

    try:
        f = h5py.File(h5path, "r")
    except Exception as e:
        print("Failed to open HDF5 file:", e)
        return False

    # Possible group locations to inspect
    possible_root_groups = []
    if "model_weights" in f:
        possible_root_groups.append("model_weights")
    # some older saves put weights at root, or under "weights"
    possible_root_groups.append("")  # root
    possible_root_groups.append("weights")

    layer_weights_assigned = 0
    missing = []

    for layer in model.layers:
        lname = layer.name
        found = False
        for root in possible_root_groups:
            # construct group path
            if root == "":
                candidate = lname
            else:
                candidate = f"{root}/{lname}"
            if candidate in f:
                g = f[candidate]
                # collect weight arrays in consistent order
                weight_list = []
                # Keras HDF5 groups often have dataset names that are the variable names
                # We read them in order matching layer.get_weights() lengths
                for k, v in g.items():
                    # skip attributes
                    if isinstance(v, h5py.Dataset):
                        weight_list.append(np.array(v))
                if len(weight_list) == 0:
                    # sometimes weights are nested inside subgroups; try deeper iteration
                    weight_list = []
                    for subname, subgroup in g.items():
                        if isinstance(subgroup, h5py.Group):
                            for kk, vv in subgroup.items():
                                if isinstance(vv, h5py.Dataset):
                                    weight_list.append(np.array(vv))
                if len(weight_list) == 0:
                    # try reading datasets directly beneath candidate (already done), if none — skip
                    pass
                else:
                    try:
                        # Check sizes match expected
                        expected_len = len(layer.get_weights())
                        if expected_len != len(weight_list):
                            # try to reorder or skip — but we accept if >= and shapes match in order
                            # filter by matching shapes
                            matched = []
                            lw = layer.get_weights()
                            for w in weight_list:
                                for ew in lw:
                                    if ew.shape == w.shape and (w not in matched):
                                        matched.append(w)
                                        break
                            if len(matched) == expected_len:
                                layer.set_weights(matched)
                                layer_weights_assigned += 1
                                found = True
                                break
                            else:
                                # not matched
                                pass
                        else:
                            # shapes must match elementwise
                            ok = True
                            for a, b in zip(layer.get_weights(), weight_list):
                                if a.shape != b.shape:
                                    ok = False
                                    break
                            if ok:
                                layer.set_weights(weight_list)
                                layer_weights_assigned += 1
                                found = True
                                break
                    except Exception as e:
                        print(f"Failed to set weights for layer {lname} from group {candidate}: {e}")
                        # continue trying other roots
            # also try candidate + "/kernel" etc patterns (some TF names)
            # try candidate + "/kernel:0" etc
            if root == "":
                candidate2 = lname + "/kernel"
            else:
                candidate2 = f"{root}/{lname}/kernel"
            if candidate2 in f:
                try:
                    # gather kernel and bias if present
                    wlist = []
                    for key in ["kernel", "bias", "gamma", "beta"]:
                        pathk = f"{root}/{lname}/{key}" if root != "" else f"{lname}/{key}"
                        if pathk in f:
                            wlist.append(np.array(f[pathk]))
                    if len(wlist) > 0:
                        try:
                            layer.set_weights(wlist)
                            layer_weights_assigned += 1
                            found = True
                            break
                        except Exception:
                            pass
                except Exception:
                    pass

        if not found:
            missing.append(lname)

    f.close()
    print(f"Manual mapping: assigned weights to {layer_weights_assigned} layers; missing for {len(missing)} layers.")
    if layer_weights_assigned == 0:
        return False
    # return True even if some layers missing — but warn
    if len(missing) > 0:
        print("Layers not found/mapped in HDF5:", missing)
    return True

# ------------------------- MODEL LOADING -------------------------
def try_load_model():
    # 1) Try load_model (fast path)
    for mfile in POSSIBLE_MODEL_FILES:
        if os.path.exists(mfile):
            try:
                print(f"Trying to load full model: {mfile}")
                model = load_model(mfile, compile=False)
                print("Full model loaded successfully from:", mfile)
                return model
            except Exception:
                print(f"Failed to load full model {mfile}. Traceback:")
                traceback.print_exc()

    # 2) Build architecture and try load_weights in standard ways
    model = build_model(len(CLASSES))
    for wfile in POSSIBLE_WEIGHTS_FILES:
        if os.path.exists(wfile):
            # try load_weights by_name (tolerant)
            try:
                print(f"Attempting model.load_weights(..., by_name=True) from: {wfile}")
                model.load_weights(wfile, by_name=True)
                print("Weights loaded by_name=True from:", wfile)
                return model
            except Exception:
                print(f"by_name=True load failed for {wfile}. Traceback:")
                traceback.print_exc()
            try:
                print(f"Attempting model.load_weights(..., by_name=False) from: {wfile}")
                model.load_weights(wfile, by_name=False)
                print("Weights loaded by_name=False from:", wfile)
                return model
            except Exception:
                print(f"by_name=False load failed for {wfile}. Traceback:")
                traceback.print_exc()

    # 3) Try manual mapping via h5py from any of the HDF5 files (including full model file)
    tried = []
    for candidate in set(POSSIBLE_MODEL_FILES + POSSIBLE_WEIGHTS_FILES):
        if os.path.exists(candidate) and candidate not in tried:
            tried.append(candidate)
            ok = load_weights_from_h5_by_mapping(model, candidate)
            if ok:
                print("Manual HDF5->model mapping succeeded using", candidate)
                return model
            else:
                print("Manual mapping failed for", candidate)

    # 4) nothing worked
    raise FileNotFoundError(
        f"No suitable model/weights loaded. Looked for models: {POSSIBLE_MODEL_FILES} and weights: {POSSIBLE_WEIGHTS_FILES}."
    )

# ------------------------- PREPROCESSING & PREDICTION -------------------------
def preprocess_for_model(cv2_image):
    img_rgb = cv2.cvtColor(cv2_image, cv2.COLOR_BGR2RGB)
    img_resized = cv2.resize(img_rgb, (IMG_SIZE, IMG_SIZE))
    arr = img_resized.astype("float32") / 255.0
    arr = np.expand_dims(arr, axis=0)
    return arr

def predict_image(model, cv2_image):
    x = preprocess_for_model(cv2_image)
    probs = model.predict(x)[0]
    idx = int(np.argmax(probs))
    conf = float(probs[idx]) * 100.0
    label = CLASSES[idx]
    if conf < CONFIDENCE_THRESHOLD:
        return "No skin disease detected", conf, probs
    return label, conf, probs

# ------------------------- UI (webcam / file dialog) -------------------------
def webcam_mode(model):
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("❌ Cannot open webcam")
        return
    print("📸 Press SPACE to capture image, ESC to exit")
    while True:
        ret, frame = cap.read()
        if not ret:
            print("Camera read error.")
            break
        cv2.imshow("Webcam - Press SPACE to capture", frame)
        key = cv2.waitKey(1) & 0xFF
        if key == 32:  # SPACE
            label, conf, probs = predict_image(model, frame)
            print("\n---------- RESULT ----------")
            print(f"Prediction: {label}")
            print(f"Confidence: {conf:.2f}%")
            print("----------------------------\n")
            print("All class probabilities:")
            for name, p in zip(CLASSES, probs):
                print(f" - {name}: {p*100:.2f}%")
            cv2.imshow("Captured (press any key to continue)", frame)
            cv2.waitKey(2500)
            break
        elif key == 27:
            break
    cap.release()
    cv2.destroyAllWindows()

def upload_mode(model):
    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    file_path = filedialog.askopenfilename(
        title="Select image file",
        filetypes=[("Image files", "*.jpg *.jpeg *.png *.bmp *.tiff"), ("All files", "*.*")]
    )
    root.destroy()
    if not file_path:
        print("No file selected.")
        return
    if not os.path.exists(file_path):
        print("❌ File not found:", file_path)
        return
    img = cv2.imread(file_path)
    if img is None:
        print("❌ Unable to read image")
        return
    label, conf, probs = predict_image(model, img)
    print("\n---------- RESULT ----------")
    print(f"File: {file_path}")
    print(f"Prediction: {label}")
    print(f"Confidence: {conf:.2f}%")
    print("----------------------------\n")
    print("All class probabilities:")
    for name, p in zip(CLASSES, probs):
        print(f" - {name}: {p*100:.2f}%")
    cv2.imshow("Uploaded Image", img)
    cv2.waitKey(3000)
    cv2.destroyAllWindows()

def main_menu(model):
    while True:
        print("\n===========================")
        print("SKIN DISEASE DETECTION")
        print("===========================")
        print("1️⃣  Capture from Webcam")
        print("2️⃣  Upload Image (file dialog)")
        print("3️⃣  Exit")
        choice = input("Choose option: ").strip()
        if choice == "1":
            webcam_mode(model)
        elif choice == "2":
            upload_mode(model)
        elif choice == "3":
            print("Bye!")
            break
        else:
            print("❌ Invalid choice")

# ------------------------- RUN -------------------------
if __name__ == "__main__":
    try:
        model = try_load_model()
    except Exception:
        print("Failed to load model or weights; full traceback below:")
        traceback.print_exc()
        raise SystemExit(1)

    print("Loaded classes:", CLASSES)
    main_menu(model)
