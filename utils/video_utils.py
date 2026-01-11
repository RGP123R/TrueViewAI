import cv2
import os
from PIL import Image

def extract_frames(video_path, output_dir="temp_frames", frame_rate=1):
    os.makedirs(output_dir, exist_ok=True)
    vidcap = cv2.VideoCapture(video_path)
    fps = int(vidcap.get(cv2.CAP_PROP_FPS))
    count, saved = 0, 0
    while True:
        success, frame = vidcap.read()
        if not success:
            break
        if count % max(1, fps // frame_rate) == 0:
            frame_path = os.path.join(output_dir, f"frame_{saved}.jpg")
            cv2.imwrite(frame_path, frame)
            saved += 1
        count += 1
    vidcap.release()
    return [os.path.join(output_dir, f) for f in os.listdir(output_dir) if f.endswith(".jpg")]
