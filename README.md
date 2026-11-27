# Tank Detection Analyzer

A Flask web app that runs YOLOv8 object detection on two uploaded images and compares detections. The interface displays detected objects, confidence scores, and a comparison based on the model's tank-class detections.

The included YOLOv8 Nano model is trained on the COCO dataset and does not have a tank class. Results are not a tank-specific detection or a reliable measure of camouflage performance.

## Requirements

- Python 3.10 or later
- pip

## Setup

Install the dependencies from the project directory:

```bash
python -m venv venv
```

Activate the virtual environment:

```powershell
# Windows
venv\Scripts\activate
```

```bash
# macOS or Linux
source venv/bin/activate
```

Install packages:

```bash
pip install -r requirements.txt
```

The model weights are excluded from this repository. Ultralytics downloads `yolov8n.pt` when the app starts if the weights are not already available.

## Run

From the project directory, use the quick-start script:

```powershell
# Windows
.\run.bat
```

```bash
# macOS or Linux
chmod +x run.sh
./run.sh
```

Or, after installing dependencies, run the app directly:

```bash
cd app
python main.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in a browser. Upload two images and analyze each one. Supported formats are PNG, JPG, JPEG, GIF, and BMP. Each upload can be up to 16 MB.

## API

### `POST /detect`

Accepts an image in a multipart form field named `file`. Returns detection data and an annotated image as JSON.

### `GET /health`

Returns the application status and whether the model loaded.

## Project files

- `app/main.py`: Flask application and detection endpoint
- `app/templates/`: HTML interface
- `app/static/`: CSS and JavaScript
- `requirements.txt`: Python dependencies
- `run.bat`, `run.sh`: Setup and start scripts

Uploaded images, local model weights, and the Python virtual environment are excluded from Git.
