# Open Forensics

A powerful, browser-based image forensic analysis tool.

Open Forensics provides a suite of advanced image analysis tools designed to detect digital manipulation, hidden information, and structural anomalies in photos. Built with a modern, high-contrast, and responsive interface, the entire analysis pipeline runs securely and entirely within your browser.

## Key Features

### Error Level Analysis (ELA)
Highlights areas of an image that are at different compression levels, helping identify spliced or pasted elements.

![ELA Screenshot](path/to/ela_screenshot.png)

### Clone Detection
Detects regions that have been copied and pasted within the same image (cloning/stamping).

![Clone Detection Screenshot](path/to/clone_screenshot.png)

### Noise Analysis
Enhances and isolates image noise patterns to reveal inconsistencies where manipulation or airbrushing may have occurred.

![Noise Analysis Screenshot](path/to/noise_screenshot.png)

### Level Sweep
Sweeps through image intensity levels to uncover hidden details, subtle edges, or suppressed information.

![Level Sweep Screenshot](path/to/sweep_screenshot.png)

### Luminance Gradient
Visualizes structural changes in brightness gradients to detect lighting inconsistencies.

![Luminance Gradient Screenshot](path/to/luminance_screenshot.png)

### Principal Component Analysis (PCA)
Extracts distinct structural features from the image to highlight irregularities and edge tampering.

![PCA Screenshot](path/to/pca_screenshot.png)

### Thumbnail Extraction
Recovers original, unaltered thumbnails often embedded by the camera, which can reveal what the image looked like before editing.

![Thumbnail Extraction Screenshot](path/to/thumbnail_screenshot.png)

### Geo Tags
Extracts hidden GPS coordinates and provides a direct link to view the location on a map.

![Geo Tags Screenshot](path/to/geo_screenshot.png)

### Meta Data (EXIF)
Analyzes detailed camera data, timestamps, software signatures, and capture settings.

![Meta Data Screenshot](path/to/exif_screenshot.png)

### String Extraction
Extracts hidden text strings embedded deep within the binary file data.

![String Extraction Screenshot](path/to/strings_screenshot.png)

## Privacy & Security

**100% Client-Side Processing:** Your privacy is guaranteed. Images are processed locally by your computer's browser. They are never uploaded to any server or cloud service.

## Setup & Installation

To run Open Forensics locally on your machine:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open the app:**
   Navigate to `http://localhost:5173` in your preferred web browser.

## Usage

1. Click **Open image** in the top right corner to select a photo.
2. Select any tool from the sidebar to begin analysis.
3. Use the control panel at the bottom to adjust tool-specific settings (like opacity, intensity, or thresholds) in real-time.
4. Toggle between Light and Dark mode using the sun/moon icon in the header for optimal viewing contrast.

## Disclaimer

While Open Forensics may appear visually or functionally similar to the popular tool "Forensically", **this is a completely separate and independent project**. The author of Forensically has not released their tool as open-source code. Open Forensics was built independently from the ground up to provide a modern, accessible, and open alternative for image analysis.
