# Gemini Solver v3.0

**Gemini Solver** is a powerful Chrome Extension (Manifest V3) designed to provide instant, AI-driven insights from any part of your screen. By leveraging Google’s Gemini Vision models, it allows users to capture specific areas of their browser and receive context-aware explanations, direct answers, or simplified summaries.

---

## 🚀 Key Features

* **Custom Screen Selection**: Use a precision crosshair tool to select any area of your active tab for immediate analysis.
* **Gemini API Integration**: Supports high-performance models including **Gemini 1.5 Flash**, **2.0 Flash (Exp)**, and the latest **2.5 Pro**.
* **Intelligent Response Modes**:
* **Advanced**: In-depth, expert-level analysis for complex topics.
* **Simple**: Easy-to-understand explanations designed for non-experts.
* **Direct**: Maximum conciseness, providing only the final result or key info.
* **Custom**: Define your own system instructions for specialized tasks.


* **Dynamic Theme Engine**: Automatic detection of website background colors to switch between **Light** and **Dark** UI modes, ensuring readability.
* **Productivity Shortcuts**: Quick start via `Ctrl+Shift+S` (Windows/Linux) or `Command+Shift+S` (macOS).

---

## 📊 Global Impact & Stats

*As of February 2026, Gemini Solver has started to build a diverse global user base:*

* **Total Installations**: 55.
* **Global Reach**: Primarily used in the **United States** (40 installs), with growing adoption in **Canada**, **India**, and **Taiwan**.
* **Platform Popularity**:
* **ChromeOS**: 31 users.
* **Windows**: 17 users.
* **macOS**: 5 users.


* **Top Languages**: Predominantly used by **English (US/UK)** and **Chinese (Taiwan)** speakers.

---

## 🛠️ Installation & Setup

1. **Download/Clone** the repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked** and select the extension folder.
5. **Configure API Key**:
* Right-click the extension icon and select **Options**.
* Enter your **Gemini API Key**.
* Select your preferred **Model** and **Language** (English or Polish).



## 💻 Tech Stack

* **Core**: JavaScript (ES6+), Chrome Extension API V3.
* **AI Engine**: Google Generative AI (Gemini API).
* **Rendering**:
* `Marked.js`: For high-quality Markdown response rendering.
* `DOMPurify`: To ensure secure HTML injection in the browser.


* **Styling**: Modern CSS with CSS Variables for theme switching.

---

## 📖 How to Use

1. **Trigger**: Press `Ctrl+Shift+S` or click the extension icon.
2. **Select**: Click and drag your mouse to highlight the area you want to analyze.
3. **Wait**: A floating "🧠🧠🧠..." indicator appears during processing.
4. **Interact**: The response appears in a **draggable and resizable** window. You can move it around to see the original content behind it.
