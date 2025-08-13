# Screen Recorder Pro - Chrome Extension

A Chrome extension for recording tabs, windows, or entire screens with customizable audio options and file export formats.

<!-- ## Features

- 🎥 **Multiple Recording Sources**: Tab, Window, or Entire Screen
- 🔊 **Flexible Audio Options**: System audio, microphone, or both
- 📁 **Export Formats**: WebM (instant) or MP4 (converted)
- 🏷️ **Custom File Names**: With optional date prefix (YYYYMMDD-)
- ⚡ **Background Recording**: Continues across tab navigation
- 🎨 **Clean UI**: Simple, intuitive interface

## Installation

### Developer Mode (Recommended for Testing)

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" 
5. Select the extension folder
6. The Screen Recorder Pro icon should appear in your extensions toolbar

### From Chrome Web Store

*Coming soon - extension will be published to Chrome Web Store*

## Usage

### Basic Recording

1. Click the Screen Recorder Pro extension icon
2. Choose your recording source:
   - **Current Tab**: Records the active browser tab
   - **Window**: Records an entire window
   - **Entire Screen**: Records your full screen
3. Configure audio options:
   - **System Audio**: Include sounds from browser/system
   - **Microphone**: Include your microphone input
4. Set your filename and choose format (WebM or MP4)
5. Click "Start Recording"
6. Chrome will show a picker - select what to share
7. Click "Stop Recording" when finished

### File Naming Options

- Enter a custom filename (default: "screen-recording")
- Check "Prefix with date" to add YYYYMMDD- to the beginning
- Example: `20250122-my-presentation.webm`

### Export Formats

- **WebM**: Native browser format, instant download, smaller file size
- **MP4**: Converted format, takes time to process, wider compatibility

## Technical Details

### Browser Compatibility

- Chrome 72+ (getDisplayMedia API)
- Chromium-based browsers (Edge, Brave, Opera)
- System audio recording available on:
  - macOS, Windows, Linux, ChromeOS (when recording tabs)

### Limitations

- **MP4 Conversion**: Requires client-side processing, may be slow for large files
- **System Audio**: Only available when recording browser tabs, not for full screen/window capture
- **File Size**: Large recordings may impact browser performance during processing

### Permissions

The extension requires these permissions:
- `desktopCapture`: For screen/window recording
- `tabs`: For tab recording and navigation handling
- `activeTab`: For current tab access
- `offscreen`: For background recording capability
- `storage`: For saving user preferences

## Development

### File Structure

```
Chrome-Recorder-Ext/
├── manifest.json          # Extension configuration
├── background.js          # Service worker
├── popup.html            # Extension popup UI
├── popup.js              # Popup functionality
├── offscreen.html        # Background recording document
├── offscreen.js          # Recording logic
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

### Key Technologies

- **Chrome Extension Manifest V3**
- **getDisplayMedia API**: Screen capture
- **MediaRecorder API**: Recording functionality
- **Offscreen Documents**: Background recording
- **Web Audio API**: Audio mixing for microphone + system audio

## Troubleshooting

### Recording Not Starting
- Ensure you granted screen sharing permissions
- Check if another application is using screen recording
- Refresh the extension in chrome://extensions/

### No Audio in Recording
- System audio only works when recording browser tabs
- Check microphone permissions in Chrome settings
- Ensure audio sources are not muted

### Large File Sizes
- WebM format is more efficient than MP4
- Consider shorter recording sessions
- System audio increases file size significantly

### MP4 Conversion Issues
- Conversion happens in-browser and may be slow
- Large files may cause browser to become unresponsive
- Consider using WebM for large recordings

## Future Enhancements

- [ ] FFmpeg.js integration for better MP4 conversion
- [ ] Recording quality settings
- [ ] Annotation tools during recording
- [ ] Cloud storage integration
- [ ] Scheduled recordings
- [ ] Video editing capabilities -->

