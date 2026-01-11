from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
from PIL import Image
import cv2
import tempfile
import os
import numpy as np
import base64
import io
from torchvision import transforms
from facenet_pytorch import MTCNN

from models.trueviewnet_lite import TrueViewNetLite

app = Flask(__name__)
CORS(app)

# ===========================
# CONFIG
# ===========================
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
MODEL_PATH = "trueviewnet_best.pth"
IMAGE_SIZE = (224, 224)

# ===========================
# LOAD MODEL
# ===========================
model = TrueViewNetLite().to(DEVICE)
state_dict = torch.load(MODEL_PATH, map_location=DEVICE)
model.load_state_dict(state_dict, strict=False)
model.eval()
print("🔥 Model loaded successfully!")

# ===========================
# MTCNN for Face Detection
# ===========================
mtcnn = MTCNN(image_size=224, margin=20)

# ===========================
# TRANSFORM (Matches Training)
# ===========================
transform = transforms.Compose([
    transforms.Resize(IMAGE_SIZE),
    transforms.ToTensor()
])

def run_model(file):
    ext = file.filename.lower().split('.')[-1]

    # ========== IMAGE CASE ==========
    if ext in ['jpg', 'jpeg', 'png']:
        image = Image.open(file).convert("RGB")
        original = np.array(image)  # save original for heatmap overlay

        # Face detection + alignment before preprocessing
        face = mtcnn(image)
        if face is None:
            raise ValueError("No detectable face found! Try a clearer face image.")
        
        img_tensor = face.unsqueeze(0).to(DEVICE)

    # ========== VIDEO CASE (First Frame Only) ==========
    elif ext in ['mp4', 'mov', 'avi']:
        with tempfile.NamedTemporaryFile(delete=False, suffix=f'.{ext}') as tmp:
            file.save(tmp.name)
            cap = cv2.VideoCapture(tmp.name)
            ret, frame = cap.read()
            cap.release()
            os.unlink(tmp.name)
            if not ret:
                raise ValueError("Could not read video frame")

            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            original = frame_rgb

            image = Image.fromarray(frame_rgb)
            img_tensor = transform(image).unsqueeze(0).to(DEVICE)

    else:
        raise ValueError("Unsupported file type. Only Images/Videos allowed!")

    # ===========================
    # MODEL INFERENCE
    # ===========================
    with torch.no_grad():
        out_class, out_patch = model(img_tensor)

        prob = torch.sigmoid(out_class).item()
        label = "Fake" if prob >= 0.5 else "Real"

        # ========== Patch Heatmap ==========
        patch_map = torch.sigmoid(out_patch).squeeze().cpu().numpy()
        patch_map = (patch_map - patch_map.min()) / (patch_map.max() - patch_map.min() + 1e-8)

        heatmap = cv2.resize(patch_map, (original.shape[1], original.shape[0]))
        heatmap_col = cv2.applyColorMap(np.uint8(255 * heatmap), cv2.COLORMAP_JET)
        heatmap_col = cv2.cvtColor(heatmap_col, cv2.COLOR_BGR2RGB)

        overlay = cv2.addWeighted(original.astype(np.uint8), 0.6, heatmap_col, 0.4, 0)
        overlay_img = Image.fromarray(overlay)

        # Convert heatmap overlay to Base64
        buffer = io.BytesIO()
        overlay_img.save(buffer, format="PNG")
        heatmap_base64 = base64.b64encode(buffer.getvalue()).decode("utf-8")

    return label, prob, heatmap_base64


# ===========================
# API ENDPOINT (unchanged)
# ===========================
@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']
    if file.filename == "":
        return jsonify({'error': 'No file selected'}), 400

    try:
        label, prob, heatmap = run_model(file)
        return jsonify({
            'label': label,
            'probability': prob,
            'heatmap': heatmap
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ===========================
# RUN APP
# ===========================
if __name__ == '__main__':
    app.run(host="127.0.0.1", port=5000, debug=True)
