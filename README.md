# 🎙️ Voice Studio - Local AI Text-to-Speech QWEN3

Transform your text into natural-sounding speech with AI-powered voice generation. Create custom voices, clone voices from audio samples, and generate professional audio in seconds.

**Created by [Ramanpal Singh](https://promptslove.com)**  
🌐 Website: [PromptsLove.com](https://promptslove.com)  
🔐 Signup: [Members Portal](https://members.promptslove.com/login)  
📺 YouTube: [@kwebby](https://www.youtube.com/@kwebby)

---

## ✨ Features

### Voice Generation
- 🎨 **Voice Design**: Describe any voice you can imagine with natural language
- 👤 **Unified Voice Selector**: Choose from preset speakers AND saved voices in one dropdown
- 🎙️ **Voice Cloning**: Upload or record audio samples to replicate any voice
- 🌍 **10 Language Support**: Auto, Chinese (zh), English (en), Japanese (ja), Korean (ko), German (de), French (fr), Russian (ru), Portuguese (pt), Spanish (es), Italian (it)

### Voice Library
- 💾 **Auto-Save**: Automatically save your created voices for reuse
- ✏️ **Rename & Organize**: Edit voice names and filter by language
- 🏷️ **Language Tags**: Each saved voice shows language code badges
- � **Language Filter**: Filter library by specific language
- 🗑️ **Bulk Delete**: Select multiple voices/generations to delete at once

### User Experience
- � **Prompt Library**: 100+ pre-written voice descriptions for inspiration
- 📜 **History Tracking**: Review and download all past generations with metadata
- 🔄 **Redo Button**: Regenerate any previous voice with one click
- 🌓 **Dark/Light Mode**: Beautiful UI with emerald/sky gradient theme
- ⚡ **Real-time Generation**: Fast AI-powered voice synthesis
- 🎵 **Waveform Player**: Custom-designed player with visual feedback
- 📱 **Responsive Design**: Works on desktop and tablet screens

---

## 🖥️ System Requirements

### Minimum Requirements
- **OS**: Windows 10/11 (64-bit) or macOS 10.15+
- **RAM**: 8 GB (16 GB recommended)
- **Storage**: 10 GB free space (for models and dependencies)
- **Python**: 3.10, 3.11, or 3.12
- **Node.js**: 18.x or 20.x LTS (for Next.js frontend)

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
huggingface-cli download Qwen/Qwen3-TTS-Tokenizer-12Hz --local-dir models/Qwen3-TTS-Tokenizer-12Hz
huggingface-cli download Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign --local-dir models/Qwen3-TTS-12Hz-1.7B-VoiceDesign
huggingface-cli download Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice --local-dir models/Qwen3-TTS-12Hz-1.7B-CustomVoice
huggingface-cli download Qwen/Qwen3-TTS-12Hz-0.6B-Base --local-dir models/Qwen3-TTS-12Hz-0.6B-Base
```

#### Option B: Manual Download
Download from these links and extract to `models/` folder:

1. **Speech Tokenizer** (Required)  
   https://huggingface.co/Qwen/Qwen3-TTS-Tokenizer-12Hz/tree/main

2. **Voice Design Model** (1.7B parameters)  
   https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign/tree/main

3. **Custom Voice Model** (1.7B parameters)  
   https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice/tree/main

4. **Base Model for Voice Cloning** (0.6B parameters)  
   https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base/tree/main

**Final structure:**
```
voice-studio/
├── models/
│   ├── Qwen3-TTS-Tokenizer-12Hz/
│   ├── Qwen3-TTS-12Hz-1.7B-VoiceDesign/
│   ├── Qwen3-TTS-12Hz-1.7B-CustomVoice/
│   └── Qwen3-TTS-12Hz-0.6B-Base/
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

### 5️⃣ Setup Frontend (Next.js)

```bash
# Return to root directory
cd ..

# Install dependencies
npm install
```

---

## 🚀 Running the Application

### Quick Start (Both Servers)
```bash
# Start both frontend and backend with one command
npm run dev:all
```
- Frontend will run on `http://localhost:3000`
- Backend will run on `http://localhost:8000`

### Or Run Separately

**Terminal 1 (Backend):**
```bash
cd backend
# Activate venv first (if not already active)
# Windows: venv\Scripts\activate
# macOS: source venv/bin/activate

python main.py
```
Backend runs on `http://localhost:8000`

**Terminal 2 (Frontend):**
```bash
npm run dev
```
Frontend runs on `http://localhost:3000`

### Production Mode
```bash
# Build Next.js frontend
npm run build

# Start Next.js production server
npm start
```
Then start the Python backend in a separate terminal.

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
│   ├── outputs/         # Generated audio files
│   └── prompts/         # Stored voice clones
├── app/                 # Next.js frontend
│   ├── page.jsx        # Main page component
│   ├── layout.jsx      # Root layout
│   ├── globals.css     # Global styles
│   ├── components/     # UI components
│   ├── lib/            # Utilities (API client, prompts)
│   └── public/         # Static assets
├── models/             # AI models (download separately)
├── next.config.js      # Next.js configuration
├── tailwind.config.js  # Tailwind CSS config
└── package.json        # Node dependencies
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
- [Next.js](https://nextjs.org/) - React framework for production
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
