# 🚀 TELEMETRA – From Video to Knowledge

**TELEMETRA** is a Video-to-SOP application prototype designed to organize process documentation by transforming process videos into structured Standard Operating Procedures (SOPs).

The project explores how video-based workflows can make process documentation more organized and accessible.

### Dashboard

![TELEMETRA Dashboard](https://github.com/Karthikeyanmac/TELEMETRA/blob/main/Telemetra%20dashboard.jpg)

## 🎬 Project Demonstration

![Click here for Project Demo Video](https://github.com/Karthikeyanmac/TELEMETRA/blob/main/Telemetra%20project%20demonstration%20video.mp4)

## 🌌 About the Name

I named it **TELEMETRA**, inspired by the concept of telemetry — capturing information and transforming it into meaningful knowledge.

It reflects the idea behind the project: **From Video to Knowledge.**

## ✨ Key Features

- 📹 Video upload interface
- ⚙️ Configurable SOP settings
- 🔄 Structured processing workflow
- 📋 Organized SOP result presentation
- 📄 PDF document download
- 🎨 Modern graphite and emerald user interface

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- Uvicorn
- Pydantic

## 🏗️ Project Architecture

```text
TELEMETRA/
│
├── backend/
│   ├── main.py
│   └── requirements.txt
│
├── public/
│
├── src/
│   ├── assets/
│   ├── features/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## 💻 Installation and Setup

### Prerequisites
- Python
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Karthikeyanmac/TELEMETRA.git
cd TELEMETRA
```

### 2. Set up the frontend

```bash
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

### 3. Set up the backend

Open another terminal:

```bash
python -m venv backend/venv
```

Activate the virtual environment on Windows:

```powershell
.\backend\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Start the FastAPI server from the project root:

```bash
uvicorn main:app --reload --app-dir backend
```

Backend runs at:

`http://127.0.0.1:8000`

## 📸 Project Preview

Screenshots and application demonstration videos will be added here.

## 🚧 Current Development Status

TELEMETRA is currently a working application prototype. The existing workflow demonstrates the interface and simulated SOP processing experience.

Actual AI-powered video analysis and automated SOP extraction are potential future development improvements.

## 🔮 Future Enhancements

- AI-based video understanding
- Automated process-step extraction
- Improved SOP generation
- Enhanced document export options
- Deployment and cloud integration

## 🎯 Learning Outcomes

This project provided hands-on experience in:

- Frontend development using React
- Backend development using FastAPI
- Frontend and backend integration
- UI/UX design
- Application workflow development
- Software product demonstration

---

**Built with curiosity, creativity, and a passion for learning by building.** 🚀

