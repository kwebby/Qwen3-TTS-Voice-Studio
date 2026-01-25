# 🎙️ Qwen3-TTS Voice Studio - AI Text-to-Speech

Transform your text into natural-sounding speech with AI-powered voice generation. Create custom voices, clone voices from audio samples, and generate professional audio in seconds.

**Created by [Ramanpal Singh](https://promptslove.com)**  
🌐 Website: [PromptsLove.com](https://promptslove.com)  
🔐 Signup: [Members Portal](https://members.promptslove.com/login)  
📺 YouTube: [@kwebby](https://www.youtube.com/@kwebby)

---

## ✨ Features

- 🎨 **Voice Design**: Describe any voice you can imagine with natural language
- 👤 **Custom Voice**: Choose from 9 pre-designed professional speakers
- 🎙️ **Voice Cloning**: Upload audio samples to replicate any voice
- 💾 **Auto-Save**: Automatically save your created voices for reuse
- 📚 **Prompt Library**: 100+ pre-written voice descriptions for inspiration
- 📜 **History Tracking**: Review and download all your past generations
- 🌓 **Dark/Light Mode**: Beautiful UI with green/blue gradient theme
- ⚡ **Real-time Generation**: Fast AI-powered voice synthesis
- 🎵 **Modern Audio Player**: Custom-designed player with visual controls

---

## 🖥️ System Requirements

### Minimum Requirements
- **OS**: Windows 10/11 (64-bit) or macOS 10.15+
- **RAM**: 8 GB (16 GB recommended)
- **Storage**: 10 GB free space (for models and dependencies)
- **Python**: 3.10, 3.11, or 3.12
- **Node.js**: 18.x or 20.x LTS

### GPU Support (Optional but Recommended)
- **Windows**: NVIDIA GPU with CUDA 11.8+ (for faster generation)
- **Mac**: Apple Silicon (M1/M2/M3) with MPS support
- **Linux**: NVIDIA GPU with CUDA or AMD with ROCm

### Software Dependencies
- Python 3.10+ with pip
- Node.js 18+ with npm
- FFmpeg (for audio processing)
- Git (for cloning repository)

---

## 📦 Installation Guide

### 1️⃣ Install Prerequisites

<details>
<summary><b>Windows Installation</b></summary>

#### Python 3.11
1. Download Python from [python.org](https://www.python.org/downloads/)
2. Run installer and **check "Add Python to PATH"**
3. Verify installation:
   ```bash
   python --version
   pip --version
   ```

#### Node.js 20 LTS
1. Download from [nodejs.org](https://nodejs.org/en/download/)
2. Run installer with default settings
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

#### FFmpeg
1. Download from [gyan.dev](https://www.gyan.dev/ffmpeg/builds/)
2. Extract to `C:\ffmpeg`
3. Add `C:\ffmpeg\bin` to System PATH:
   - Search "Environment Variables" in Start menu
   - Edit "Path" in System Variables
   - Add new entry: `C:\ffmpeg\bin`
4. Verify installation:
   ```bash
   ffmpeg -version
   ```

#### Git (Optional)
Download from [git-scm.com](https://git-scm.com/download/win)

</details>

<details>
<summary><b>macOS Installation</b></summary>

#### Homebrew (Package Manager)
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

#### Python 3.11
```bash
brew install python@3.11
python3.11 --version
pip3.11 --version
```

#### Node.js 20 LTS
```bash
brew install node@20
node --version
npm --version
```

#### FFmpeg
```bash
brew install ffmpeg
ffmpeg -version
```

#### Xcode Command Line Tools
```bash
xcode-select --install
```

</details>

---

### 2️⃣ Clone Repository

```bash
git clone https://github.com/yourusername/voice-studio.git
cd voice-studio
```

Or download ZIP and extract it.

---

### 3️⃣ Download AI Models

The application requires three Qwen3-TTS models. Create a `models` folder and download:

#### Option A: Using Hugging Face CLI (Recommended)
```bash
# Install Hugging Face CLI
pip install huggingface_hub[cli]

# Download all models
huggingface-cli download Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign --local-dir models/Qwen3-TTS-12Hz-1.7B-VoiceDesign
huggingface-cli download Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice --local-dir models/Qwen3-TTS-12Hz-1.7B-CustomVoice
huggingface-cli download Qwen/Qwen3-TTS-12Hz-1.7B-Base --local-dir models/Qwen3-TTS-12Hz-1.7B-Base
```

#### Option B: Manual Download
Download from these links and extract to `models/` folder:

1. **Voice Design Model** (1.7B parameters)  
   https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign/tree/main

2. **Custom Voice Model** (1.7B parameters)  
   https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice/tree/main

3. **Base Model** (1.7B parameters)  
   https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base/tree/main

**Final structure:**
```
voice-studio/
├── models/
│   ├── Qwen3-TTS-12Hz-1.7B-VoiceDesign/
│   ├── Qwen3-TTS-12Hz-1.7B-CustomVoice/
│   └── Qwen3-TTS-12Hz-1.7B-Base/
```

---

### 4️⃣ Setup Backend (Python)

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Verify installation
python -c "import torch; print(torch.__version__)"
```

#### GPU Setup (Optional)

**Windows (NVIDIA GPU):**
```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

**macOS (Apple Silicon):**
PyTorch with MPS support is included by default.

---

### 5️⃣ Setup Frontend (React)

```bash
# Return to root directory
cd ..

# Install dependencies
npm install

# Build frontend
npm run build
```

---

## 🚀 Running the Application

### Start Backend Server
```bash
cd backend
# Activate venv first (if not already active)
# Windows: venv\Scripts\activate
# macOS: source venv/bin/activate

python main.py
```
Backend will run on `http://localhost:8000`

### Start Frontend Dev Server (Development)
Open a new terminal:
```bash
npm run dev
```
Frontend will run on `http://localhost:5173`

### Production Mode
For production, the backend serves the built frontend automatically.  
Just run the backend server and visit `http://localhost:8000`

---

## 📖 Usage Guide

### Quick Start
1. **Open the app** in your browser
2. **Go to Create tab**
3. **Type your text** in the message box
4. **Choose a voice style:**
   - 🎨 Design Voice: Describe custom voice (e.g., "warm female narrator")
   - 👤 Choose Speaker: Select from 9 preset voices
   - 🎙️ Clone Voice: Upload 3+ second audio sample
5. **Click Generate** and wait for your audio!

### Voice Description Tips
- Be specific: mention age, gender, emotion, accent, pace
- Examples:
  - "Cheerful young woman, upbeat and energetic"
  - "Deep authoritative male, slow and calm"
  - "Professional news anchor, clear and neutral"

### Voice Cloning
1. Upload clear audio (WAV, MP3, M4A)
2. Optionally provide transcript for better accuracy
3. Click "Prepare Voice" to create voice profile
4. Click "Generate" to create speech with cloned voice

---

## 🔧 Configuration

### Backend Settings
Edit `backend/main.py` or use Advanced Settings tab:
- **Device**: `mps` (Mac), `cuda:0` (NVIDIA), `cpu` (CPU)
- **Precision**: `float16` (fast), `float32` (stable)
- **Port**: Default 8000

### Frontend Settings
Edit `vite.config.js` for dev server configuration.

---

## 🐛 Troubleshooting

<details>
<summary><b>Backend won't start</b></summary>

- Verify Python version: `python --version` (must be 3.10+)
- Ensure virtual environment is activated
- Check models are downloaded in correct folders
- Install missing packages: `pip install -r requirements.txt`

</details>

<details>
<summary><b>CUDA/GPU errors (Windows)</b></summary>

- Install/update NVIDIA drivers
- Install CUDA toolkit 11.8+
- Reinstall PyTorch with CUDA:
  ```bash
  pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
  ```
- Or switch to CPU mode in settings

</details>

<details>
<summary><b>Audio generation fails</b></summary>

- Check FFmpeg is installed: `ffmpeg -version`
- Verify models are complete (check file sizes)
- Try float32 instead of float16 in Advanced Settings
- Check console logs for error details

</details>

<details>
<summary><b>Frontend build errors</b></summary>

- Delete `node_modules` and reinstall:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```
- Clear cache: `npm cache clean --force`
- Update Node.js to LTS version

</details>

---

## 📁 Project Structure

```
voice-studio/
├── backend/              # FastAPI backend
│   ├── main.py          # Main server file
│   ├── requirements.txt # Python dependencies
│   └── clone_prompts/   # Stored voice clones
├── src/                 # React frontend
│   ├── App.jsx         # Main component
│   ├── components/     # UI components
│   ├── promptLibrary.js # Voice presets
│   └── apiClient.js    # API calls
├── public/             # Static assets
│   └── favicon.svg    # App icon
├── models/            # AI models (download separately)
├── dist/              # Built frontend
└── package.json       # Node dependencies
```

---

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📄 License

This project uses Qwen3-TTS models which are subject to their respective licenses.  
Please review model licenses at Hugging Face before commercial use.

---

## 🙏 Credits & Acknowledgments

**Developed by:** [Ramanpal Singh](https://promptslove.com)  
**Website:** [PromptsLove.com](https://promptslove.com)  
**YouTube:** [@kwebby](https://www.youtube.com/@kwebby)  
**Members Portal:** [Join Here](https://members.promptslove.com/login)

**Powered by:**
- [Qwen3-TTS](https://huggingface.co/Qwen) - Advanced text-to-speech models by Alibaba
- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework
- [React](https://react.dev/) - UI framework
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [PyTorch](https://pytorch.org/) - Deep learning framework

---

## 📞 Support

- 🌐 Visit: [PromptsLove.com](https://promptslove.com)
- 📺 Watch: [@kwebby on YouTube](https://www.youtube.com/@kwebby)
- 💬 Join: [Members Community](https://members.promptslove.com/login)

---

## ⭐ Star this repo if you found it helpful!

Made with ❤️ by [Ramanpal Singh](https://promptslove.com)
