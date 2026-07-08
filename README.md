<div align="center">

# Open Forensics

*A powerful, browser-based image forensic analysis tool.*

</div>

Open Forensics provides a suite of advanced image analysis tools designed to detect digital manipulation, hidden information, and structural anomalies in photos. Built with a modern, high-contrast, and responsive interface, the entire analysis pipeline runs securely and entirely within your browser.

---

## Key Features

<table>
<tr>
<td>

**Error Level Analysis (ELA)**

Highlights areas of an image that are at different compression levels, helping identify spliced or pasted elements.

</td>
<td>

**Clone Detection**

Detects regions that have been copied and pasted within the same image (cloning/stamping).

</td>
</tr>

<tr>
<td>

**Noise Analysis**

Enhances and isolates image noise patterns to reveal inconsistencies where manipulation or airbrushing may have occurred.

</td>
<td>

**Level Sweep**

Sweeps through image intensity levels to uncover hidden details, subtle edges, or suppressed information.

</td>
</tr>

<tr>
<td>

**Luminance Gradient**

Visualizes structural changes in brightness gradients to detect lighting inconsistencies.

</td>
<td>

**Principal Component Analysis (PCA)**

Extracts distinct structural features from the image to highlight irregularities and edge tampering.

</td>
</tr>

<tr>
<td>

**Thumbnail Extraction**

Recovers original, unaltered thumbnails often embedded by the camera, which can reveal what the image looked like before editing.

</td>
<td>

**Geo Tags**

Extracts hidden GPS coordinates and provides a direct link to view the location on a map.

</td>
</tr>

<tr>
<td>

**Meta Data (EXIF)**

Analyzes detailed camera data, timestamps, software signatures, and capture settings.

</td>
<td>

**String Extraction**

Extracts hidden text strings embedded deep within the binary file data.

</td>
</tr>
</table>

---

## Screenshots

<img width="1887" height="862" alt="image" src="https://github.com/user-attachments/assets/14a63a56-0d4d-4989-bf6a-911c21147938" />
<img width="1892" height="837" alt="image" src="https://github.com/user-attachments/assets/9b5acea0-50e2-438f-9176-85760fce28ed" />
<img width="1897" height="837" alt="image" src="https://github.com/user-attachments/assets/a8acbd3f-3af0-476d-8ad3-40b78fbcc5e9" />
<img width="1897" height="837" alt="image" src="https://github.com/user-attachments/assets/3f727929-105e-445e-be80-d2218cd5ba62" />
<img width="1901" height="837" alt="image" src="https://github.com/user-attachments/assets/8c55417e-10ed-44cb-a8fc-22ef35ee824d" />

---

## Privacy & Security

**100% Client-Side Processing:** Your privacy is guaranteed. Images are processed locally by your computer's browser. They are never uploaded to any server or cloud service.

---

## Setup & Installation

To run Open Forensics locally on your machine:

**Install dependencies**

```bash
npm install
```

**Start the development server**

```bash
npm run dev
```

**Open the app**

Navigate to `http://localhost:5173` in your preferred web browser.

---

## Usage

1. Click **Open image** in the top right corner to select a photo.
2. Select any tool from the sidebar to begin analysis.
3. Use the control panel at the bottom to adjust tool-specific settings (like opacity, intensity, or thresholds) in real-time.
4. Toggle between Light and Dark mode using the sun/moon icon in the header for optimal viewing contrast.

---

## Disclaimer

While Open Forensics may appear visually or functionally similar to the popular tool "Forensically", **this is a completely separate and independent project**. The author of Forensically has not released their tool as open-source code. Open Forensics was built independently from the ground up to provide a modern, accessible, and open alternative for image analysis.
