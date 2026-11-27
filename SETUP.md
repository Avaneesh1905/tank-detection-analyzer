# 🚀 Quick Setup Guide

## One-Click Setup (Recommended)

### Windows Users
Double-click `run.bat` in the project folder. The script will:
1. Check if Python is installed
2. Create a virtual environment
3. Install all dependencies
4. Start the Flask server automatically

### macOS/Linux Users
```bash
chmod +x run.sh
./run.sh
```

Then open http://127.0.0.1:5000 in your browser.

---

## Manual Setup

### Step 1: Install Python
Download from https://www.python.org/ (version 3.8 or higher)

**Windows:** Check "Add Python to PATH" during installation

### Step 2: Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

**First time?** This will download the YOLOv8 model (~40MB) and PyTorch. It may take 5-10 minutes.

### Step 4: Start the Server
```bash
cd app
python main.py
```

### Step 5: Open in Browser
Navigate to: **http://127.0.0.1:5000**

---

## Project Structure

```
Tank Detection/
├── app/
│   ├── main.py                 # Flask backend with YOLOv8
│   ├── templates/
│   │   └── index.html          # Web interface
│   └── static/
│       ├── style.css           # Styling
│       └── script.js           # Frontend logic
├── uploads/                    # Temporary image storage (auto-created)
├── venv/                       # Virtual environment (auto-created)
├── requirements.txt            # Python dependencies
├── README.md                   # Full documentation
├── SETUP.md                    # This file
├── run.bat                     # Quick start for Windows
└── run.sh                      # Quick start for macOS/Linux
```

---

## Using the Application

### Step 1: Upload Images
- **Image 1**: Static camouflage design (reference)
- **Image 2**: Camouflaged tank in same background

Click or drag-drop to upload (max 16MB each)

### Step 2: Analyze
Click "Analyze Image 1" and "Analyze Image 2" buttons

### Step 3: Compare Results
- See detection confidence scores
- View camouflage effectiveness percentage
- Analyze which design is more effective

---

## Troubleshooting

### Q: "Python is not recognized"
**A:** Python is not installed or not in PATH
- Install from https://www.python.org/
- During installation, CHECK "Add Python to PATH"
- Restart your computer

### Q: "ModuleNotFoundError: No module named 'torch'"
**A:** Dependencies not installed
```bash
pip install -r requirements.txt
```

### Q: "Port 5000 already in use"
**A:** Change port in `app/main.py` line 47:
```python
app.run(debug=True, host='127.0.0.1', port=5001)
```

### Q: "Model download failed"
**A:** Manually download from:
https://github.com/ultralytics/assets/releases/download/v0.0.0/yolov8n.pt

Save to: `~/.cache/ultralytics/` then restart app

### Q: "Out of memory"
**A:** Close other applications or use smaller images (resize to 640x640)

### Q: "Page won't load"
**A:** 
1. Check Flask server is running
2. Verify URL is http://127.0.0.1:5000 (not https://)
3. Clear browser cache (Ctrl+F5 or Cmd+Shift+R)

---

## System Requirements

- **OS**: Windows 10+, macOS 10.13+, or Linux
- **Python**: 3.8 or higher
- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 2GB for dependencies and model
- **GPU**: Optional (CPU works fine)

---

## Performance Tips

1. **Image Size**: Resize to 640x640 for faster processing
2. **File Format**: Use JPEG for faster loading than PNG
3. **One at a Time**: Process one image before uploading another
4. **Clear History**: Delete old uploads from `uploads/` folder

---

## Need Help?

1. Check the [README.md](README.md) for detailed documentation
2. Review error messages in Flask console
3. Ensure your images are clear and well-lit
4. Try with different images to test

---

## Next Steps

Once running, try these test scenarios:

1. **Simple Test**: Upload any two images to verify system works
2. **Camouflage Test**: Use actual camouflage pattern images
3. **Environment Comparison**: Test same object in different backgrounds
4. **Pattern Analysis**: Compare multiple camouflage designs

---

**Happy analyzing! 🎖️**
