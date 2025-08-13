// Popup script for Screen Recorder Pro

document.addEventListener('DOMContentLoaded', function() {
  const startBtn = document.getElementById('startRecord');
  const stopBtn = document.getElementById('stopRecord');
  const status = document.getElementById('status');

  // Load saved settings
  loadSettings();

  // Event listeners
  startBtn.addEventListener('click', startRecording);
  stopBtn.addEventListener('click', stopRecording);

  // Save settings when changed
  const inputs = document.querySelectorAll('input');
  inputs.forEach(input => {
    input.addEventListener('change', saveSettings);
  });

  // Check recording status on popup open
  checkRecordingStatus();

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((message) => {
    switch (message.action) {
      case 'recordingStarted':
        updateUI('recording');
        break;
      case 'recordingProcessing':
        updateUI('processing');
        break;
      case 'recordingComplete':
        updateUI('complete', `Recording saved: ${message.filename}`);
        break;
      case 'recordingError':
        updateUI('error', `Error: ${message.error}`);
        break;
    }
  });
});

function startRecording() {
  const options = getRecordingOptions();
  
  // Validate filename
  if (!options.filename.trim()) {
    showStatus('error', 'Please enter a filename');
    return;
  }

  // Send recording request to background script
  chrome.runtime.sendMessage({
    action: 'startRecording',
    options: options
  });

  updateUI('starting');
}

function stopRecording() {
  chrome.runtime.sendMessage({
    action: 'stopRecording'
  });

  updateUI('stopping');
}

function getRecordingOptions() {
  const format = document.querySelector('input[name="format"]:checked').value;
  const micAudio = document.getElementById('micAudio').checked;
  const filename = document.getElementById('filename').value.trim();
  const datePrefix = document.getElementById('datePrefix').checked;

  return {
    format,
    systemAudio: true, // Always try to capture system/tab audio
    micAudio,
    filename,
    datePrefix
  };
}

function updateUI(state, message = '') {
  const startBtn = document.getElementById('startRecord');
  const stopBtn = document.getElementById('stopRecord');
  const status = document.getElementById('status');

  switch (state) {
    case 'starting':
      startBtn.disabled = true;
      startBtn.textContent = 'Starting...';
      showStatus('processing', 'Initializing recording...');
      break;

    case 'recording':
      startBtn.classList.add('hidden');
      stopBtn.classList.remove('hidden');
      showStatus('recording', 'Recording in progress...');
      break;

    case 'stopping':
      stopBtn.disabled = true;
      stopBtn.textContent = 'Stopping...';
      showStatus('processing', 'Stopping recording...');
      break;

    case 'processing':
      showStatus('processing', 'Processing recording...');
      break;

    case 'complete':
      resetUI();
      showStatus('success', message);
      setTimeout(() => {
        status.classList.add('hidden');
      }, 5000);
      break;

    case 'error':
      resetUI();
      showStatus('error', message);
      setTimeout(() => {
        status.classList.add('hidden');
      }, 5000);
      break;
  }
}

function resetUI() {
  const startBtn = document.getElementById('startRecord');
  const stopBtn = document.getElementById('stopRecord');

  startBtn.classList.remove('hidden');
  startBtn.disabled = false;
  startBtn.textContent = 'Start Recording';

  stopBtn.classList.add('hidden');
  stopBtn.disabled = false;
  stopBtn.textContent = 'Stop Recording';
}

function showStatus(type, message) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  status.classList.remove('hidden');
}

function checkRecordingStatus() {
  chrome.runtime.sendMessage({
    action: 'getRecordingStatus'
  }, (response) => {
    if (response && response.isRecording) {
      updateUI('recording');
    }
  });
}

function saveSettings() {
  const settings = getRecordingOptions();
  chrome.storage.local.set({ recordingSettings: settings });
}

function loadSettings() {
  chrome.storage.local.get(['recordingSettings'], (result) => {
    if (result.recordingSettings) {
      const settings = result.recordingSettings;
      
      // Set format
      if (settings.format) {
        document.getElementById(settings.format).checked = true;
      }
      
      // Set audio options
      document.getElementById('micAudio').checked = settings.micAudio || false;
      
      // Set filename and date prefix
      if (settings.filename) {
        document.getElementById('filename').value = settings.filename;
      }
      document.getElementById('datePrefix').checked = settings.datePrefix !== false;
    }
  });
}