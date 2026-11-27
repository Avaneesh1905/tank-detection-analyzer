// Global state
const state = {
    file1: null,
    file2: null,
    result1: null,
    result2: null,
    isProcessing: false
};

// Setup upload areas
function setupUploadArea(uploadAreaId, fileInputId, uploadCardIndex) {
    const uploadArea = document.getElementById(uploadAreaId);
    const fileInput = document.getElementById(fileInputId);

    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());

    // File selection
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleFileSelect(file, uploadCardIndex);
        }
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (isValidFile(file)) {
                handleFileSelect(file, uploadCardIndex);
            } else {
                showError(`Invalid file type: ${file.type}`);
            }
        }
    });
}

function isValidFile(file) {
    const validTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/bmp'];
    const maxSize = 16 * 1024 * 1024; // 16MB
    
    return validTypes.includes(file.type) && file.size <= maxSize;
}

function handleFileSelect(file, index) {
    // Validate
    if (!isValidFile(file)) {
        showError('Invalid file. Please use PNG, JPG, GIF, or BMP (max 16MB)');
        return;
    }

    // Store in state
    if (index === 1) {
        state.file1 = file;
        updateFileDisplay(index, file);
        document.getElementById('detectBtn1').disabled = false;
    } else if (index === 2) {
        state.file2 = file;
        updateFileDisplay(index, file);
        document.getElementById('detectBtn2').disabled = false;
    }
}

function updateFileDisplay(index, file) {
    const uploadArea = document.getElementById(`uploadArea${index}`);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
        uploadArea.innerHTML = `
            <div class="file-preview">
                <div class="upload-icon">✓</div>
                <p><strong>${file.name}</strong></p>
                <span class="file-info">${formatFileSize(file.size)}</span>
            </div>
        `;
    };
    reader.readAsDataURL(file);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Detect button handlers
document.getElementById('detectBtn1').addEventListener('click', () => {
    if (state.file1) {
        detectImage(state.file1, 1);
    }
});

document.getElementById('detectBtn2').addEventListener('click', () => {
    if (state.file2) {
        detectImage(state.file2, 2);
    }
});

async function detectImage(file, imageIndex) {
    if (state.isProcessing) {
        showError('Processing already in progress. Please wait...');
        return;
    }

    showLoadingOverlay();
    state.isProcessing = true;

    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/detect', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || 'Detection failed');
        }

        // Store result
        if (imageIndex === 1) {
            state.result1 = data;
        } else if (imageIndex === 2) {
            state.result2 = data;
        }

        // Display result
        displayResult(data, imageIndex);

        // Show results section
        document.getElementById('resultsSection').style.display = 'block';

        // Check if both results are ready for comparison
        if (state.result1 && state.result2) {
            displayComparison();
        }

    } catch (error) {
        console.error('Error:', error);
        showError(`Detection error: ${error.message}`);
    } finally {
        state.isProcessing = false;
        hideLoadingOverlay();
    }
}

function displayResult(result, imageIndex) {
    const imageElement = document.getElementById(`resultImage${imageIndex}`);
    const detectionsElement = document.getElementById(`detections${imageIndex}`);

    // Display processed image
    imageElement.src = result.image;
    imageElement.style.display = 'block';

    // Display detections
    if (result.detections && result.detections.length > 0) {
        let html = '';
        let tankDetections = [];

        result.detections.forEach(detection => {
            html += `
                <div class="detection-item">
                    <span class="detection-class">${detection.class}</span>
                    <span class="detection-confidence">
                        Confidence: ${(detection.confidence * 100).toFixed(2)}%
                    </span>
                </div>
            `;

            // Track tank detections specifically
            if (detection.class.toLowerCase().includes('person') || 
                detection.class.toLowerCase().includes('vehicle') ||
                detection.class.toLowerCase().includes('car') ||
                detection.class.toLowerCase().includes('truck') ||
                detection.class.toLowerCase().includes('tank')) {
                tankDetections.push(detection);
            }
        });

        // Also add any detections for tank-like objects
        detectionsElement.innerHTML = html;

        // Store tank-specific confidence for comparison
        if (imageIndex === 1) {
            state.result1.tankConfidence = tankDetections.length > 0 ? 
                Math.max(...tankDetections.map(d => d.confidence)) : 0;
            state.result1.detectionCount = result.detections.length;
        } else if (imageIndex === 2) {
            state.result2.tankConfidence = tankDetections.length > 0 ? 
                Math.max(...tankDetections.map(d => d.confidence)) : 0;
            state.result2.detectionCount = result.detections.length;
        }
    } else {
        detectionsElement.innerHTML = '<p class="no-detections">No objects detected in this image</p>';

        if (imageIndex === 1) {
            state.result1.tankConfidence = 0;
            state.result1.detectionCount = 0;
        } else if (imageIndex === 2) {
            state.result2.tankConfidence = 0;
            state.result2.detectionCount = 0;
        }
    }
}

function displayComparison() {
    const comparisonContent = document.getElementById('comparisonContent');
    
    const conf1 = state.result1.tankConfidence || 0;
    const conf2 = state.result2.tankConfidence || 0;
    const det1 = state.result1.detectionCount || 0;
    const det2 = state.result2.detectionCount || 0;

    // Calculate camouflage effectiveness
    const effectiveness = conf1 > 0 ? ((conf1 - conf2) / conf1 * 100) : 0;
    const isCamouflageEffective = conf2 < conf1;

    let analysisText = '';
    if (!isCamouflageEffective) {
        analysisText = `The camouflaged design is not more effective than the reference. Consider adjusting the camouflage pattern.`;
    } else {
        const percentageImprovement = ((conf1 - conf2) / conf1 * 100).toFixed(2);
        analysisText = `The camouflaged design is <strong>${percentageImprovement}%</strong> more effective at avoiding detection compared to the reference image.`;
    }

    const html = `
        <div class="comparison-metric">
            <span class="comparison-label">Image 1 Detection Confidence:</span>
            <span class="comparison-value">${(conf1 * 100).toFixed(2)}%</span>
        </div>
        <div class="comparison-metric">
            <span class="comparison-label">Image 2 Detection Confidence:</span>
            <span class="comparison-value">${(conf2 * 100).toFixed(2)}%</span>
        </div>
        <div class="comparison-metric">
            <span class="comparison-label">Image 1 Objects Detected:</span>
            <span class="comparison-value">${det1}</span>
        </div>
        <div class="comparison-metric">
            <span class="comparison-label">Image 2 Objects Detected:</span>
            <span class="comparison-value">${det2}</span>
        </div>
        <div style="margin-top: 20px;">
            <p style="font-weight: 600; margin-bottom: 10px;">Camouflage Effectiveness Bar:</p>
            <div class="effectiveness-bar">
                <div class="effectiveness-fill" style="width: ${Math.max(0, Math.min(100, (conf1 - conf2) / conf1 * 100 || 0))}%"></div>
            </div>
        </div>
        <div class="analysis-text">
            <strong>Analysis:</strong> ${analysisText}
        </div>
    `;

    comparisonContent.innerHTML = html;

    // Animate the effectiveness bar
    setTimeout(() => {
        document.querySelector('.effectiveness-fill').style.width = 
            `${Math.max(0, Math.min(100, (conf1 - conf2) / conf1 * 100 || 0))}%`;
    }, 100);
}

function resetAnalysis() {
    // Reset state
    state.file1 = null;
    state.file2 = null;
    state.result1 = null;
    state.result2 = null;
    state.isProcessing = false;

    // Reset UI
    document.getElementById('uploadArea1').innerHTML = `
        <div class="upload-icon">📷</div>
        <p>Click or drag image here</p>
        <span class="file-info">PNG, JPG, GIF, BMP (max 16MB)</span>
    `;

    document.getElementById('uploadArea2').innerHTML = `
        <div class="upload-icon">🎖️</div>
        <p>Click or drag image here</p>
        <span class="file-info">PNG, JPG, GIF, BMP (max 16MB)</span>
    `;

    document.getElementById('fileInput1').value = '';
    document.getElementById('fileInput2').value = '';
    document.getElementById('detectBtn1').disabled = true;
    document.getElementById('detectBtn2').disabled = true;
    document.getElementById('resultsSection').style.display = 'none';
}

function showLoadingOverlay() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoadingOverlay() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

function showError(message) {
    alert(`Error: ${message}`);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    setupUploadArea('uploadArea1', 'fileInput1', 1);
    setupUploadArea('uploadArea2', 'fileInput2', 2);
});
