// Offscreen document for handling screen recording

let mediaRecorder = null;
let recordedChunks = [];
let currentStream = null;
let recordingOptions = null;

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'startOffscreenRecording':
      startRecording(message.options);
      break;
    case 'stopOffscreenRecording':
      stopRecording();
      break;
  }
});

async function startRecording(options) {
  try {
    recordingOptions = options;
    recordedChunks = [];

    // Get display media stream
    const displayConstraints = {
      video: true,
      audio: options.systemAudio
    };

    currentStream = await navigator.mediaDevices.getDisplayMedia(displayConstraints);

    // Add microphone audio if requested
    if (options.micAudio) {
      try {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // Create audio context to mix streams
        const audioContext = new AudioContext();
        const destination = audioContext.createMediaStreamDestination();
        
        // Add display audio (if available)
        if (currentStream.getAudioTracks().length > 0) {
          const displaySource = audioContext.createMediaStreamSource(currentStream);
          displaySource.connect(destination);
        }
        
        // Add microphone audio
        const micSource = audioContext.createMediaStreamSource(micStream);
        micSource.connect(destination);
        
        // Replace audio track in current stream
        const audioTracks = currentStream.getAudioTracks();
        audioTracks.forEach(track => {
          currentStream.removeTrack(track);
          track.stop();
        });
        
        destination.stream.getAudioTracks().forEach(track => {
          currentStream.addTrack(track);
        });
        
      } catch (micError) {
        console.warn('Could not access microphone:', micError);
        // Continue with recording without mic
      }
    }

    // Set up MediaRecorder
    const mimeType = 'video/webm;codecs=vp9';
    
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      throw new Error('WebM recording not supported');
    }

    mediaRecorder = new MediaRecorder(currentStream, {
      mimeType: mimeType,
      videoBitsPerSecond: 2500000 // 2.5 Mbps
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      processRecording();
    };

    mediaRecorder.onerror = (event) => {
      console.error('MediaRecorder error:', event.error);
    };

    // Handle stream ending (user clicks stop sharing)
    currentStream.getVideoTracks()[0].addEventListener('ended', () => {
      stopRecording();
    });

    mediaRecorder.start(1000); // Collect data every second
    console.log('Recording started');

    // Notify popup that recording has started
    chrome.runtime.sendMessage({
      action: 'recordingStarted'
    });

  } catch (error) {
    console.error('Error starting recording:', error);
    chrome.runtime.sendMessage({
      action: 'recordingError',
      error: error.message
    });
  }
}

function stopRecording() {
  try {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }

    if (currentStream) {
      currentStream.getTracks().forEach(track => track.stop());
      currentStream = null;
    }

    console.log('Recording stopped');

    // Notify background script that recording has stopped
    chrome.runtime.sendMessage({
      action: 'recordingStopped'
    });

  } catch (error) {
    console.error('Error stopping recording:', error);
  }
}

async function processRecording() {
  try {
    console.log('Processing recording...');
    
    chrome.runtime.sendMessage({
      action: 'recordingProcessing'
    });

    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const filename = generateFilename(recordingOptions);

    if (recordingOptions.format === 'mp4') {
      // TODO: Implement MP4 conversion using FFmpeg.js
      console.log('MP4 conversion not yet implemented, saving as WebM');
      downloadFile(blob, filename.replace('.mp4', '.webm'));
    } else {
      downloadFile(blob, filename);
    }

    chrome.runtime.sendMessage({
      action: 'recordingComplete',
      filename: filename
    });

    // Clean up
    recordedChunks = [];
    mediaRecorder = null;

  } catch (error) {
    console.error('Error processing recording:', error);
    chrome.runtime.sendMessage({
      action: 'recordingError',
      error: error.message
    });
  }
}

function generateFilename(options) {
  let filename = options.filename || 'screen-recording';
  
  if (options.datePrefix) {
    const now = new Date();
    const dateStr = now.getFullYear() + 
                   String(now.getMonth() + 1).padStart(2, '0') + 
                   String(now.getDate()).padStart(2, '0');
    filename = `${dateStr}-${filename}`;
  }
  
  const extension = options.format === 'mp4' ? '.mp4' : '.webm';
  return filename + extension;
}

function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  // Clean up the blob URL
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}