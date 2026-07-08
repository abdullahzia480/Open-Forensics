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

<img width="1892" height="851" alt="image" src="https://github.com/user-attachments/assets/09a651b2-4985-4982-925d-5098242f2fc4" />
<img width="1896" height="842" alt="image" src="https://github.com/user-attachments/assets/1c713550-680a-4910-bce9-fb55f701f38b" />
<img width="1900" height="845" alt="image" src="https://github.com/user-attachments/assets/2e2a4002-4701-48f7-b47d-de1e83653dc0" />
<img width="1902" height="840" alt="image" src="https://github.com/user-attachments/assets/960873c1-ed60-442c-a5e5-e911766659f1" />
<img width="1902" height="846" alt="image" src="https://github.com/user-attachments/assets/fe7e38af-8053-4f0b-9eb9-cf4ad50ab54f" />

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

Open Forensics is a custom-built, client-side digital forensics application. All core analytical modules, including Error Level Analysis (ELA), Clone Detection, Luminance Gradients, and Noise Analysis, were developed entirely from scratch while Open Forensics may appear visually or functionally similar to the popular tool "Forensically", **this is a completely separate and independent project**. The author of Forensically has not released their tool as open-source code.The custom interface and all underlying algorithms in this repository were researched from theoretical concepts and implemented independently.

---

## Future Roadmap

The next major phase of development will focus on implementing algorithmic detection modules for AI-generated images and synthetic media.
If you are a researcher or developer interested in collaborating on media forensics or AI detection, please reach out.

---
