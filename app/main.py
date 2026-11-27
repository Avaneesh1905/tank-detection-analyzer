import os
import sys
from flask import Flask, render_template, request, jsonify
from PIL import Image
import io
import base64
from werkzeug.utils import secure_filename

# Try to import YOLO, with fallback
try:
    from ultralytics import YOLO
    HAS_YOLO = True
except ImportError:
    HAS_YOLO = False
    print("YOLO not yet installed. Still downloading dependencies...")

app = Flask(__name__, template_folder='templates', static_folder='static')

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp'}
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# Create uploads folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Load YOLOv8 model (nano for faster inference)
model = None
if HAS_YOLO:
    try:
        model = YOLO('yolov8n.pt')  # Downloads automatically on first run
        print("Model loaded successfully")
    except Exception as e:
        print(f"Error loading model: {e}")
        model = None


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def detect_objects(image_path):
    """Run YOLOv8 detection on an image"""
    try:
        # Run inference
        if not model:
            return {
                'success': False,
                'error': 'Model is still loading. Please try again in a moment.'
            }
        
        results = model(image_path, conf=0.25)
        
        # Extract detections
        detections = []
        if results and len(results) > 0:
            result = results[0]
            
            # Get boxes and confidence scores
            if result.boxes is not None:
                for box in result.boxes:
                    class_id = int(box.cls)
                    confidence = float(box.conf)
                    class_name = model.names[class_id]
                    
                    # Get box coordinates
                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    
                    detections.append({
                        'class': class_name,
                        'confidence': round(confidence, 4),
                        'x1': round(x1, 2),
                        'y1': round(y1, 2),
                        'x2': round(x2, 2),
                        'y2': round(y2, 2)
                    })
        
        # Convert result image to base64
        result_image = results[0].plot()
        pil_image = Image.fromarray(result_image[..., ::-1])  # Convert BGR to RGB
        
        # Save to bytes
        img_io = io.BytesIO()
        pil_image.save(img_io, 'PNG', quality=85)
        img_io.seek(0)
        img_base64 = base64.b64encode(img_io.getvalue()).decode()
        
        return {
            'detections': detections,
            'image': f'data:image/png;base64,{img_base64}',
            'success': True
        }
    except Exception as e:
        print(f"Error during detection: {e}")
        return {
            'success': False,
            'error': str(e)
        }


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/detect', methods=['POST'])
def detect():
    """Handle image upload and detection"""
    try:
        # Check if file is in request
        if 'file' not in request.files:
            return jsonify({'success': False, 'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'success': False, 'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'success': False, 'error': 'Invalid file type. Allowed: PNG, JPG, JPEG, GIF, BMP'}), 400
        
        # Save file temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Run detection
        result = detect_objects(filepath)
        
        # Clean up uploaded file
        try:
            os.remove(filepath)
        except:
            pass
        
        return jsonify(result)
    
    except Exception as e:
        print(f"Error in detect endpoint: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'model_loaded': model is not None})


if __name__ == '__main__':
    # Use debug=False for production
    app.run(debug=True, host='127.0.0.1', port=5000)
