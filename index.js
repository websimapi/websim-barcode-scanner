import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';

const videoContainer = document.getElementById('video-container');
const videoElement = document.getElementById('video');
const scanButton = document.getElementById('scan-button');
const resultElement = document.getElementById('result');

const codeReader = new BrowserMultiFormatReader();
let isScanning = false;
let controls = null;

function playBeep() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.15);
}

function updateButtonState() {
    if (isScanning) {
        scanButton.textContent = 'Stop Scanner';
        scanButton.classList.add('scanning');
        videoContainer.style.display = 'block';
    } else {
        scanButton.textContent = 'Start Scanner';
        scanButton.classList.remove('scanning');
        videoContainer.style.display = 'none';
    }
}

async function startScanner() {
    try {
        resultElement.textContent = 'Requesting camera access...';
        isScanning = true;
        updateButtonState();

        const constraints = { video: { facingMode: 'environment' } };
        controls = await codeReader.decodeFromConstraints(constraints, 'video', (result, err) => {
            if (result) {
                resultElement.textContent = result.getText();
                playBeep();
                stopScanner();
            }
            if (err && !(err instanceof NotFoundException)) {
                console.error(err);
                resultElement.textContent = `An error occurred: ${err.message}`;
                stopScanner();
            }
        });
        resultElement.textContent = 'Scanning...';
    } catch (err) {
        console.error('Scanner initialization failed:', err);
        resultElement.textContent = `Error: ${err.message}. Please grant camera permissions.`;
        isScanning = false;
        updateButtonState();
    }
}

function stopScanner() {
    if (controls) {
        controls.stop();
        controls = null;
    }
    isScanning = false;
    updateButtonState();
    if(resultElement.textContent.includes('Scanning')){
        resultElement.textContent = 'No barcode scanned yet.';
    }
}

scanButton.addEventListener('click', () => {
    if (isScanning) {
        stopScanner();
    } else {
        startScanner();
    }
});

// Initial state
updateButtonState();

