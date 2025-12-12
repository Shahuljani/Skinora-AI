# evaluate_dataset.py
import os
import cv2
import numpy as np
import traceback
import h5py
import tensorflow as tf
from tensorflow.keras.models import load_model
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import InputLayer, Conv2D, MaxPooling2D, Flatten, Dense, Dropout
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix, classification_report, accuracy_score

# --- Config ---
DATASET_PATH = "dataset"   # adjust if your dataset folder name differs
CLASS_FILE = "class_names.txt"
IMG_SIZE = 128
RANDOM_STATE = 42
TEST_SIZE = 0.2

POSSIBLE_MODEL_FILES = ["skin_disease_model.keras", "skin_disease_model.h5", "skin_disease_model.hdf5"]
POSSIBLE_WEIGHTS_FILES = ["skin_disease.weights.h5", "skin_disease_weights.h5", "skin_disease_model.h5"]
# ------------------

def load_class_names(path=CLASS_FILE):
    if not os.path.exists(path):
        raise FileNotFoundError(f"Class names file not found: {path}")
    with open(path, "r", encoding="utf-8") as f:
        classes = [line.strip() for line in f if line.strip()]
    if not classes:
        raise ValueError("No class names found in class_names.txt")
    return classes

CLASSES = load_class_names()
print("Classes:", CLASSES)

# ---------------- dataset loader ----------------
def load_images_and_labels(dataset_path=DATASET_PATH):
    X, y = [], []
    for idx, cls in enumerate(CLASSES):
        folder = os.path.join(dataset_path, cls)
        if not os.path.isdir(folder):
            print(f"Warning: folder for class '{cls}' not found at {folder}. Skipping.")
            continue
        for fname in os.listdir(folder):
            if not fname.lower().endswith((".png",".jpg",".jpeg",".bmp",".tif",".tiff")):
                continue
            p = os.path.join(folder, fname)
            img = cv2.imread(p)
            if img is None:
                print("Warning: unreadable image:", p)
                continue
            img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            img = cv2.resize(img, (IMG_SIZE, IMG_SIZE))
            img = img.astype("float32") / 255.0
            X.append(img)
            y.append(idx)
    return np.array(X), np.array(y)

# ---------------- model architecture (same as training) ----------------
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

# --------------- InputLayer shim to handle batch_shape/shape incompat ----------------
class InputLayerShim(tf.keras.layers.InputLayer):
    @classmethod
    def from_config(cls, config):
        cfg = config.copy()
        # Convert batch_shape -> shape if present
        if "batch_shape" in cfg and cfg["batch_shape"] is not None:
            bs = cfg.pop("batch_shape")
            if isinstance(bs, (list, tuple)) and len(bs) >= 2:
                cfg["shape"] = tuple(bs[1:])
        # Convert 'shape' -> keep as-is; some Keras expect 'shape' others 'batch_shape'
        return super().from_config(cfg)

# ---------------- Helper to manually map HDF5 weights ----------------
def load_weights_from_h5_by_mapping(model, h5path):
    print(f"Trying manual weight mapping from HDF5: {h5path}")
    if not os.path.exists(h5path):
        print("File not found:", h5path)
        return False
    try:
        f = h5py.File(h5path, "r")
    except Exception as e:
        print("Failed to open HDF5 file:", e)
        return False

    possible_roots = []
    if "model_weights" in f:
        possible_roots.append("model_weights")
    possible_roots.append("")    # root
    possible_roots.append("weights")

    assigned = 0
    missing = []
    for layer in model.layers:
        lname = layer.name
        found = False
        for root in possible_roots:
            candidate = f"{root}/{lname}" if root else lname
            if candidate in f:
                g = f[candidate]
                weight_list = []
                # try gather datasets under g
                for k, v in g.items():
                    if isinstance(v, h5py.Dataset):
                        weight_list.append(np.array(v))
                if len(weight_list) == 0:
                    # try deeper
                    for subname, subgroup in g.items():
                        if isinstance(subgroup, h5py.Group):
                            for kk, vv in subgroup.items():
                                if isinstance(vv, h5py.Dataset):
                                    weight_list.append(np.array(vv))
                if len(weight_list) == 0:
                    # sometimes weights are named kernel/bias
                    names = []
                    for nm in ["kernel", "bias", "gamma", "beta"]:
                        pathk = f"{candidate}/{nm}"
                        if pathk in f:
                            names.append(np.array(f[pathk]))
                    if names:
                        weight_list = names
                if len(weight_list) > 0:
                    try:
                        # check compatibility
                        if len(layer.get_weights()) == len(weight_list):
                            layer.set_weights(weight_list)
                            assigned += 1
                            found = True
                            break
                        else:
                            # attempt to match shapes
                            lw = layer.get_weights()
                            matched = []
                            for w in weight_list:
                                for ew in lw:
                                    if ew.shape == w.shape and (w not in matched):
                                        matched.append(w)
                                        break
                            if len(matched) == len(lw):
                                layer.set_weights(matched)
                                assigned += 1
                                found = True
                                break
                    except Exception as e:
                        print(f"Failed to set weights for {lname} from {candidate}: {e}")
            # try alternative pattern
            candidate2 = f"{root}/{lname}/kernel" if root else f"{lname}/kernel"
            if candidate2 in f:
                try:
                    arrs = []
                    for nm in ["kernel", "bias", "gamma", "beta"]:
                        p = f"{root}/{lname}/{nm}" if root else f"{lname}/{nm}"
                        if p in f:
                            arrs.append(np.array(f[p]))
                    if arrs:
                        layer.set_weights(arrs)
                        assigned += 1
                        found = True
                        break
                except Exception:
                    pass
        if not found:
            missing.append(lname)
    f.close()
    print(f"Manual mapping: assigned weights to {assigned} layers; missing for {len(missing)} layers.")
    if assigned == 0:
        return False
    if missing:
        print("Layers not found in HDF5:", missing)
    return True

# ---------------- Try load model with robust fallbacks ----------------
def robust_load_model():
    # 1) try load_model with shim
    for mfile in POSSIBLE_MODEL_FILES:
        if os.path.exists(mfile):
            try:
                print("Trying to load model (fast) from:", mfile)
                model = load_model(mfile, compile=False, custom_objects={"InputLayer": InputLayerShim})
                print("Loaded full model from:", mfile)
                return model
            except Exception:
                print("load_model failed for", mfile)
                traceback.print_exc()

    # 2) build architecture and try load_weights
    model = build_model(len(CLASSES))
    for wfile in POSSIBLE_WEIGHTS_FILES:
        if os.path.exists(wfile):
            try:
                print("Trying model.load_weights(by_name=True) from:", wfile)
                model.load_weights(wfile, by_name=True)
                print("Loaded weights by_name=True from:", wfile)
                return model
            except Exception:
                print("by_name True failed for", wfile)
                traceback.print_exc()
            try:
                print("Trying model.load_weights(by_name=False) from:", wfile)
                model.load_weights(wfile, by_name=False)
                print("Loaded weights by_name=False from:", wfile)
                return model
            except Exception:
                print("by_name False failed for", wfile)
                traceback.print_exc()

    # 3) Try manual mapping via h5py on any candidate file
    candidates = list(dict.fromkeys(POSSIBLE_MODEL_FILES + POSSIBLE_WEIGHTS_FILES))
    for candidate in candidates:
        if os.path.exists(candidate):
            ok = load_weights_from_h5_by_mapping(model, candidate)
            if ok:
                print("Manual HDF5->model mapping succeeded using", candidate)
                return model
            else:
                print("Manual mapping failed for", candidate)

    raise FileNotFoundError("Could not load model or weights with any fallback. Ensure model/weights exist and were saved with same TF/Keras version if possible.")

# ---------------- Evaluate ----------------
def evaluate():
    X, y = load_images_and_labels()
    if len(X) == 0:
        raise SystemExit("No images loaded. Check dataset path and class folders.")
    # split same way as training
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y)
    print("Dataset sizes -> train:", len(X_train), " test:", len(X_test))

    model = robust_load_model()
    print("Model ready. Running predictions on test set...")
    preds = model.predict(X_test, verbose=0)
    y_pred = np.argmax(preds, axis=1)

    acc = accuracy_score(y_test, y_pred)
    print("\nOverall test accuracy: {:.4f}".format(acc))
    print("\nClassification report:")
    print(classification_report(y_test, y_pred, target_names=CLASSES, zero_division=0))

    print("\nConfusion matrix (rows=true, cols=pred):")
    cm = confusion_matrix(y_test, y_pred)
    print(cm)

if __name__ == "__main__":
    evaluate()
