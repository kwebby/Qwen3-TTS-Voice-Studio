# 🚀 Quick Installation Guide

**Voice Studio** - AI Text-to-Speech by [Ramanpal Singh](https://promptslove.com)

This is a condensed installation guide. For detailed instructions, see [README.md](README.md).

---

## ⚡ Quick Start (5 Steps)

### 1. Install Prerequisites

**Windows:**
- [Python 3.11](https://www.python.org/downloads/) (check "Add to PATH")
- [Node.js 20 LTS](https://nodejs.org/)
- [FFmpeg](https://www.gyan.dev/ffmpeg/builds/) (add to PATH)

**Mac:**
```bash
brew install python@3.11 node@20 ffmpeg
```

### 2. Clone Repository
```bash
git clone https://github.com/yourusername/voice-studio.git
cd voice-studio
```

### 3. Download AI Models
```bash
pip install huggingface_hub[cli]
huggingface-cli download Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign --local-dir models/Qwen3-TTS-12Hz-1.7B-VoiceDesign
huggingface-cli download Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice --local-dir models/Qwen3-TTS-12Hz-1.7B-CustomVoice
huggingface-cli download Qwen/Qwen3-TTS-12Hz-1.7B-Base --local-dir models/Qwen3-TTS-12Hz-1.7B-Base
```

### 4. Setup Backend
```bash
cd backend
python -m venv venv

# Activate:
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

pip install -r requirements.txt
```

### 5. Setup Frontend
```bash
cd ..
npm install
npm run build
```

---

## 🎮 Run the App

```bash
cd backend
# Activate venv first
python main.py
```

Open: `http://localhost:8000`

---

## 💡 Development Mode

**Terminal 1 (Backend):**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python main.py
```

**Terminal 2 (Frontend):**
```bash
npm run dev
```

Open: `http://localhost:5173`

---

## ❓ Issues?

**Models not found?**
- Check `models/` folder structure
- Re-run huggingface-cli download commands

**Import errors?**
- Activate virtual environment
- Run: `pip install -r requirements.txt`

**Port already in use?**
- Kill existing process or change port in `main.py`

**Frontend won't build?**
- Delete `node_modules` and run `npm install` again

---

## 📚 Full Documentation

See [README.md](README.md) for:
- Detailed installation steps
- System requirements
- GPU setup instructions
- Troubleshooting guide
- Usage instructions

---

## 🙏 Credits

Created by [Ramanpal Singh](https://promptslove.com)  
🌐 [PromptsLove.com](https://promptslove.com) | 📺 [YouTube: @kwebby](https://www.youtube.com/@kwebby)

**Model Downloads:**
- [VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign)
- [CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice)
- [Base](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base)
