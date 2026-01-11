# Deepfake Detection Project

This project is a deepfake detection system that uses a machine learning model to analyze images and videos to determine if they contain real or fake (deepfake) content. It provides a web interface for users to upload media files and receive predictions along with visual heatmaps highlighting suspicious areas.

## What Does This Project Do?

The project detects deepfakes in uploaded images and videos. It employs a convolutional neural network (CNN) based model called TrueViewNetLite to classify media as "Real" or "Fake" and generates a probability score. Additionally, it produces a heatmap overlay to visualize regions of the image that contributed most to the classification decision.

## How Does It Work?

1. **Backend (Flask App)**: The backend is built with Flask and handles file uploads, preprocessing, model inference, and response generation.

   - **Face Detection**: Uses MTCNN (Multi-task Cascaded Convolutional Networks) to detect and align faces in the input media.
   - **Model Inference**: The TrueViewNetLite model processes the preprocessed image to output a classification probability and patch-level heatmaps.
   - **Heatmap Generation**: A heatmap is created from the model's patch outputs and overlaid on the original image for visualization.

2. **Frontend**: A web interface (likely built with HTML, CSS, and JavaScript) allows users to upload files and view results.

3. **Model**: TrueViewNetLite is a lightweight deepfake detection model trained on datasets like Celeb-DF and DF-Wild.

## Inputs

- **Supported File Types**:
  - Images: JPG, JPEG, PNG
  - Videos: MP4, MOV, AVI
- **Requirements**:
  - Files must contain detectable faces for accurate analysis.
  - For videos, only the first frame is analyzed.
- **Upload Method**: Files are uploaded via the web interface to the `/predict` endpoint.

## Outputs

- **Label**: "Real" or "Fake" based on the model's classification.
- **Probability**: A float value between 0 and 1 indicating the confidence of the prediction (higher values lean towards "Fake").
- **Heatmap**: A base64-encoded PNG image showing a color-coded overlay (using OpenCV's JET colormap) on the original image, highlighting areas that influenced the decision.

## Installation and Setup

1. **Prerequisites**:

   - Python 3.x
   - Node.js (for frontend dependencies)
   - PyTorch and torchvision
   - facenet-pytorch

2. **Backend Setup**:

   - Install Python dependencies: `pip install flask flask-cors torch torchvision facenet-pytorch pillow opencv-python`
   - Run the Flask app: `python flask_app.py`

3. **Frontend Setup**:

   - Navigate to the `frontend/` directory.
   - Install dependencies: `npm install`
   - Start the frontend server: `npm start`

4. **Model**: Ensure `trueviewnet_best.pth` is in the project root.

## Usage

1. Start the backend server.
2. Open the frontend in a web browser.
3. Upload an image or video file.
4. View the prediction results, including label, probability, and heatmap.

## Project Structure

- `flask_app.py`: Main Flask application for the backend.
- `models/`: Contains the TrueViewNetLite model definition.
- `frontend/`: Web interface files.
- `train.ipynb`: Jupyter notebook used for training the model.
- `trueviewnet_best.pth`: Trained model weights.
- Datasets: `celeb df/`, `CelebDFv2_processed/`, `wild deepfake/`, `dfwild-cup eval/`
- `utils/`: Utility functions.
- `checkpoints/`: Model checkpoints.

## Contributing

Feel free to contribute by improving the model, adding features, or fixing bugs. Please ensure to follow the project's coding standards and add appropriate tests.

## License

This project is licensed under the MIT License.
