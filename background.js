// Background service worker for Screen Recorder Pro

chrome.runtime.onInstalled.addListener(() => {
  console.log('Screen Recorder Pro installed');
});

// Handle messages from popup and offscreen document
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'startRecording':
      startRecording(message.options);
      break;
    case 'stopRecording':
      stopRecording();
      break;
    case 'getRecordingStatus':
      sendResponse({ isRecording: isRecording() });
      break;
    case 'recordingStarted':
      // Recording started in offscreen document
      break;
    case 'recordingStopped':
      // Recording stopped in offscreen document, clear badge
      chrome.action.setBadgeText({ text: '' });
      recordingTabId = null;
      break;
    case 'recordingComplete':
      // Recording processing complete
      chrome.action.setBadgeText({ text: '' });
      recordingTabId = null;
      break;
    case 'recordingError':
      // Error occurred during recording
      chrome.action.setBadgeText({ text: '' });
      recordingTabId = null;
      break;
  }
});

let recordingTabId = null;
let offscreenCreated = false;

async function startRecording(options) {
  try {
    // Create offscreen document if it doesn't exist
    if (!offscreenCreated) {
      try {
        await chrome.offscreen.createDocument({
          url: 'offscreen.html',
          reasons: ['DISPLAY_MEDIA'],
          justification: 'Recording screen content'
        });
        offscreenCreated = true;
      } catch (error) {
        if (error.message.includes('Only a single offscreen document may be created')) {
          // Document already exists, update our flag
          offscreenCreated = true;
        } else {
          throw error;
        }
      }
    }

    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    recordingTabId = tab.id;

    // Send recording request to offscreen document
    chrome.runtime.sendMessage({
      action: 'startOffscreenRecording',
      options: options
    });

    // Update extension badge
    chrome.action.setBadgeText({ text: 'REC' });
    chrome.action.setBadgeBackgroundColor({ color: '#ea4335' });

  } catch (error) {
    console.error('Error starting recording:', error);
  }
}

async function stopRecording() {
  try {
    // Send stop message to offscreen document
    chrome.runtime.sendMessage({
      action: 'stopOffscreenRecording'
    });

    // Clear badge
    chrome.action.setBadgeText({ text: '' });
    recordingTabId = null;

  } catch (error) {
    console.error('Error stopping recording:', error);
  }
}

function isRecording() {
  return recordingTabId !== null;
}

// Listen for tab updates to handle navigation during recording
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tabId === recordingTabId && changeInfo.status === 'loading') {
    // Tab is navigating, offscreen document handles this
    console.log('Recording tab is navigating');
  }
});

// Clean up when extension is disabled or updated
chrome.runtime.onSuspend.addListener(() => {
  if (offscreenCreated) {
    chrome.offscreen.closeDocument();
    offscreenCreated = false;
  }
});