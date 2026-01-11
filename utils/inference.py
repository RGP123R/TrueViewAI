# utils/inference.py
import torch
import cv2
import numpy as np
from torchvision import transforms
from PIL import Image
from models.trueviewnet_lite import TrueViewNetLite_v4

# -----------------------------
# MODEL LOADING
# -----------------------------
def load_model(model_path, device="cpu"):
    """
    Load TrueViewNetLite_v4 model checkpoint.
    """
    model = TrueViewNetLite_v4()
    state_dict = torch.load(model_path, map_location=torch.device(device), weights_only=True)
    model.load_state_dict(state_dict, strict=False)
    model.to(device)
    model.eval()
    return model

# -----------------------------
# IMAGE PREPROCESSING
# -----------------------------
def preprocess_image(img: Image.Image):
    """
    Preprocess image for model input.
    """
    # Convert to RGB
    img = img.convert('RGB')

    # Resize to 224x224
    img = transforms.Resize((224, 224))(img)

    # Convert to tensor and normalize
    transform = transforms.Compose([
        transforms.ToTensor(),
        transforms.Normalize([0.5]*3, [0.5]*3)
    ])
    return transform(img).unsqueeze(0)  # Add batch dimension

# -----------------------------
# IMAGE PREDICTION
# -----------------------------
def predict_image(model, img: Image.Image, device="cpu"):
    """
    Predict if an image is Real or Fake.
    Returns: label ('Real' or 'Fake'), probability of being Fake, and heatmap.
    """
    x = preprocess_image(img).to(device)

    with torch.no_grad():
        output_class, output_heatmap = model(x)
        prob = torch.sigmoid(output_class).item()  # Probability of being Fake

        # Use threshold for fake detection
        label = "Fake" if prob > 0.5 else "Real"

        # Process heatmap
        heatmap = output_heatmap.squeeze().cpu().numpy()
        heatmap = cv2.resize(heatmap, (224, 224))
        heatmap = (heatmap - heatmap.min()) / (heatmap.max() - heatmap.min())
        heatmap = np.uint8(255 * heatmap)

    return label, prob, heatmap

# -----------------------------
# HEATMAP OVERLAY
# -----------------------------
def generate_heatmap_overlay(img: Image.Image, heatmap):
    """
    Generate heatmap overlay on original image.
    """
    img_resized = img.resize((224, 224))
    heatmap_colored = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
    overlay = cv2.addWeighted(np.array(img_resized), 0.5, heatmap_colored, 0.5, 0)
    return Image.fromarray(overlay)
