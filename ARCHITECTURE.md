# 🎖️ Project Architecture & Data Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                              │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                                                               │  │
│  │  ┌─────────────┐         ┌────────────────┐                  │
│  │  │   Upload    │         │   Detection    │                  │
│  │  │   Interface │────────▶│    Results     │                  │
│  │  │  (HTML/CSS) │         │   Display      │                  │
│  │  └─────────────┘         └────────────────┘                  │
│  │         ▲                        ▲                            │
│  │         │                        │                            │
│  │    HTML │                   JSON │ Response                  │
│  │    Form │                        │                            │
│  │         │                        │                            │
│  └─────────┼────────────────────────┼────────────────────────────┘
│            │                        │
│            │ POST /detect           │
│            │ (Form Data)            │
│            ▼                        │
└─────────────────────────────────────────────────────────────────┘
                    │                        │
                    │ HTTP                   │ HTTP
                    │ Request                │ Response
                    ▼                        │
┌─────────────────────────────────────────────────────────────────┐
│                    FLASK BACKEND (main.py)                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                                                               │  │
│  │  ┌──────────────┐      ┌──────────────┐                      │
│  │  │     File     │      │  Validation  │                      │
│  │  │  Handling    │─────▶│   & Security │                      │
│  │  └──────────────┘      └──────────────┘                      │
│  │          │                     │                              │
│  │          │                     ▼                              │
│  │          │              ┌──────────────┐                      │
│  │          │              │     Load     │                      │
│  │          │              │   YOLOv8     │                      │
│  │          │              │    Model     │                      │
│  │          │              └──────────────┘                      │
│  │          │                     │                              │
│  │          ▼                     ▼                              │
│  │  ┌──────────────────────────────────────┐                    │
│  │  │      Run Detection Inference         │                    │
│  │  │  (YOLOv8 Nano Model Processing)     │                    │
│  │  └──────────────────────────────────────┘                    │
│  │          │                                                    │
│  │          ▼                                                    │
│  │  ┌──────────────────────────────────────┐                    │
│  │  │   Extract Detections & Scores        │                    │
│  │  │  • Class (object type)               │                    │
│  │  │  • Confidence (probability)          │                    │
│  │  │  • Bounding box coordinates          │                    │
│  │  └──────────────────────────────────────┘                    │
│  │          │                                                    │
│  │          ▼                                                    │
│  │  ┌──────────────────────────────────────┐                    │
│  │  │   Annotate Image with Boxes          │                    │
│  │  │   Convert to Base64 for Web          │                    │
│  │  └──────────────────────────────────────┘                    │
│  │          │                                                    │
│  │          ▼                                                    │
│  │  ┌──────────────────────────────────────┐                    │
│  │  │     Return JSON Response             │                    │
│  │  │  {detections, image, success}        │                    │
│  │  └──────────────────────────────────────┘                    │
│  │                                                               │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    └──────────────────┐
                                                      │ JSON
                                                      │ Response
                                                      ▼
                                            ┌────────────────────┐
                                            │  Parse Results &   │
                                            │  Display on Page   │
                                            │  (JavaScript)      │
                                            └────────────────────┘
```

---

## Data Flow: Image Detection

```
USER ACTION: Click "Analyze Image"
        │
        ▼
SELECT IMAGE FILE
        │
        ▼
VALIDATE (type, size)
        │
        ├─ VALID ──▶ SEND TO BACKEND
        │
        └─ INVALID ──▶ SHOW ERROR
                       │
                       ▼
                    USER CORRECTS

┌─────────────────────────────────────────┐
│     BACKEND PROCESSING (main.py)        │
├─────────────────────────────────────────┤
│                                         │
│ 1. RECEIVE uploaded_image.jpg           │
│    │                                    │
│    ▼                                    │
│ 2. SAVE temporarily to /uploads/        │
│    │                                    │
│    ▼                                    │
│ 3. LOAD YOLOv8 model                    │
│    │                                    │
│    ▼                                    │
│ 4. RUN INFERENCE                        │
│    │                                    │
│    ▼                                    │
│ 5. EXTRACT RESULTS                      │
│    ├─ detections[]:                     │
│    │  ├─ class: "person"                │
│    │  ├─ confidence: 0.8234             │
│    │  ├─ x1, y1, x2, y2 (bbox)          │
│    │                                    │
│    ▼                                    │
│ 6. ANNOTATE IMAGE with bboxes           │
│    │                                    │
│    ▼                                    │
│ 7. CONVERT to Base64 string              │
│    │                                    │
│    ▼                                    │
│ 8. CLEAN UP temp files                  │
│    │                                    │
│    ▼                                    │
│ 9. RETURN JSON RESPONSE                 │
│                                         │
└─────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────┐
│    FRONTEND PROCESSING (script.js)      │
├─────────────────────────────────────────┤
│                                         │
│ 1. RECEIVE response JSON                │
│    │                                    │
│    ▼                                    │
│ 2. SHOW annotated image                 │
│    │                                    │
│    ▼                                    │
│ 3. DISPLAY detections list              │
│    │                                    │
│    ▼                                    │
│ 4. EXTRACT confidence scores            │
│    │                                    │
│    ▼                                    │
│ 5. CALCULATE effectiveness (if 2 imgs)  │
│    │                                    │
│    ▼                                    │
│ 6. DISPLAY comparison & analysis        │
│    │                                    │
│    ▼                                    │
│ 7. SHOW effectiveness bar chart         │
│                                         │
└─────────────────────────────────────────┘
        │
        ▼
USER SEES RESULTS ON SCREEN
        │
        ├─ Upload Image 2? ──▶ REPEAT PROCESS
        │
        └─ Reset? ──▶ CLEAR ALL & START OVER
```

---

## File Structure & Relationships

```
index.html (Entry Point)
    │
    ├─ Loads CSS ──────────────────► style.css
    │
    ├─ Renders UI
    │   ├─ Upload form
    │   ├─ Detect buttons
    │   └─ Results display area
    │
    └─ Loads JavaScript ────────────► script.js
        │
        ├─ Event listeners
        │   ├─ dragover
        │   ├─ drop
        │   ├─ click
        │   └─ button clicks
        │
        ├─ fetch() calls ────────────► main.py
        │   ├─ POST /detect
        │   └─ GET /health
        │
        └─ Response handling
            ├─ Display image
            ├─ Show detections
            ├─ Calculate comparison
            └─ Render results
```

---

## Request/Response Cycle

### REQUEST: POST /detect

```
┌─────────────────────────────────────┐
│     HTTP POST Request               │
├─────────────────────────────────────┤
│ Method: POST                        │
│ Endpoint: /detect                   │
│ Content-Type: multipart/form-data   │
│                                     │
│ Body:                               │
│ ├─ file: <image binary data>        │
│ └─ filename: tank_photo.jpg         │
│                                     │
└─────────────────────────────────────┘
```

### RESPONSE: JSON with Results

```
┌─────────────────────────────────────────────────────────────┐
│              JSON Response Object                           │
├─────────────────────────────────────────────────────────────┤
│ {                                                           │
│   "success": true,                                          │
│   "detections": [                                           │
│     {                                                       │
│       "class": "person",                                    │
│       "confidence": 0.8234,                                 │
│       "x1": 100.5,      (top-left x)                        │
│       "y1": 150.2,      (top-left y)                        │
│       "x2": 300.8,      (bottom-right x)                    │
│       "y2": 450.1       (bottom-right y)                    │
│     },                                                      │
│     {                                                       │
│       "class": "car",                                       │
│       "confidence": 0.7123,                                 │
│       "x1": 50.0,                                           │
│       "y1": 200.0,                                          │
│       "x2": 250.0,                                          │
│       "y2": 400.0                                           │
│     }                                                       │
│   ],                                                        │
│   "image": "data:image/png;base64,iVBORw0KGg..."           │
│ }                                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Comparison Analysis Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User uploads & analyzes both Image 1 and Image 2           │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│         Extract Highest Confidence Scores                   │
│                                                             │
│  Image 1 Results:                                           │
│  • Detection 1: 0.85                                        │
│  • Detection 2: 0.72                                        │
│  • Max: 0.85 ◄──────── Store as conf1                      │
│                                                             │
│  Image 2 Results:                                           │
│  • Detection 1: 0.35                                        │
│  • Max: 0.35 ◄──────── Store as conf2                      │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│         Calculate Effectiveness                             │
│                                                             │
│  Formula:                                                   │
│  effectiveness = (conf1 - conf2) / conf1 × 100%            │
│                = (0.85 - 0.35) / 0.85 × 100%              │
│                = 0.50 / 0.85 × 100%                        │
│                = 58.8% ◄──── Camouflage Improvement        │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│         Display Results                                     │
│                                                             │
│  Image 1 Confidence: 85%                                    │
│  Image 2 Confidence: 35%                                    │
│                                                             │
│  Effectiveness Bar: [████████░░░░░░░░] 58.8%               │
│                                                             │
│  Analysis: "The camouflaged design is 58.8% more          │
│  effective at avoiding detection."                          │
└─────────────────────────────────────────────────────────────┘
```

---

## YOLOv8 Detection Pipeline

```
┌──────────────────────────────────────────────────────────────┐
│              INPUT: Image File (JPG/PNG)                     │
└──────────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────────┐
│   YOLOv8 Nano Model (yolov8n.pt)                            │
│   Pre-trained on COCO Dataset (80 classes)                  │
└──────────────────────────────────────────────────────────────┘
        │
        ├─ Image resized to 640×640
        ├─ Normalized
        ├─ Passed through CNN layers
        └─ Generates predictions
        │
        ▼
┌──────────────────────────────────────────────────────────────┐
│   Post-Processing                                            │
│   • Apply Non-Maximum Suppression (NMS)                      │
│   • Filter by confidence threshold (0.25)                    │
│   • Extract bounding boxes                                   │
└──────────────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────────────────────────────────────────────┐
│   OUTPUT: Detections                                         │
│   ├─ [Object 1]  class: person,  conf: 0.82               │
│   ├─ [Object 2]  class: car,     conf: 0.71               │
│   └─ [Object 3]  class: person,  conf: 0.65               │
│                                                              │
│   Processing Time: ~50-200ms                                │
└──────────────────────────────────────────────────────────────┘
```

---

## Technology Stack Diagram

```
                    ┌─────────────┐
                    │   Browser   │
                    │  (Chrome,   │
                    │  Firefox)   │
                    └──────┬──────┘
                           │
                    HTML5, CSS3, JS
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
    ┌────────┐         ┌────────┐        ┌────────┐
    │ HTTP   │         │ Fetch  │        │ DOM    │
    │ Client │         │ API    │        │ Events │
    └────────┘         └────────┘        └────────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                    (HTTP Requests)
                           │
                ┌──────────┴──────────┐
                │                     │
                ▼                     ▼
            ┌─────────────────────────────┐
            │   Flask Web Framework       │
            │   (Python)                  │
            │  ├─ Routes & Handlers       │
            │  ├─ File Validation         │
            │  └─ Response Formatting     │
            └────────────┬────────────────┘
                         │
            ┌────────────┴────────────┐
            │                         │
            ▼                         ▼
        ┌────────────┐         ┌─────────────┐
        │ YOLOv8     │         │ PyTorch     │
        │ Ultralytics│         │ Framework   │
        │ Detection  │         │ GPU/CPU     │
        └────────────┘         └─────────────┘
            │                         │
            └────────────┬────────────┘
                         │
                    ▼────────────▼
                  ┌──────────────┐
                  │  Inference   │
                  │  Engine      │
                  └──────────────┘
                         │
                         ▼
                  ┌──────────────┐
                  │   Results    │
                  │  JSON Format │
                  └──────────────┘
```

---

## Deployment Architecture (Optional)

```
┌──────────────────────────────────────────────────┐
│         Production Deployment                    │
├──────────────────────────────────────────────────┤
│                                                  │
│  ┌─────────────────────────────────────┐        │
│  │  Reverse Proxy (Nginx)              │        │
│  │  ├─ Handle SSL/TLS                  │        │
│  │  ├─ Load Balancing                  │        │
│  │  └─ Static File Serving             │        │
│  └────────────────┬────────────────────┘        │
│                   │                              │
│     ┌─────────────┴──────────────┐              │
│     │                            │               │
│     ▼                            ▼              │
│  ┌────────┐                  ┌────────┐        │
│  │ Gunicorn               │ Gunicorn│        │
│  │ Worker 1               │ Worker N│        │
│  │ (Flask App)            │ (Flask) │        │
│  └────────┘                └────────┘        │
│     │                            │               │
│     └─────────────┬──────────────┘              │
│                   │                              │
│                   ▼                              │
│            ┌─────────────┐                      │
│            │  Shared     │                      │
│            │  Storage    │                      │
│            │  /uploads   │                      │
│            └─────────────┘                      │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

## Summary

This architecture provides:
- ✅ Responsive frontend with real-time feedback
- ✅ Secure backend with validation
- ✅ Fast YOLOv8 inference
- ✅ Clear data flow
- ✅ Easy to debug and maintain
- ✅ Scalable design

**The system is production-ready and can be deployed on various platforms!**
