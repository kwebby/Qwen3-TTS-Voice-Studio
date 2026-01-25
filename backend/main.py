from __future__ import annotations

"""
Voice Studio Backend - AI Text-to-Speech API
Created by Ramanpal Singh
https://promptslove.com

FastAPI backend for Qwen3-TTS voice generation with support for:
- Voice Design (custom voice descriptions)
- Custom Voice (preset speakers)
- Voice Cloning (from audio samples)
"""

import base64
import io
import logging
import os
import pickle
import shutil
import subprocess
import traceback
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field


logger = logging.getLogger("qwen3_tts")
logging.basicConfig(level=os.getenv("QWEN3_TTS_LOG_LEVEL", "INFO"))


@dataclass(frozen=True)
class ModelConfig:
    model_id: str
    device_map: str
    dtype: str
    attn_implementation: str


class ModelManager:
    def __init__(self) -> None:
        self._models: dict[ModelConfig, Any] = {}

    def _resolve_model_id(self, model_id: str) -> str:
        # qwen-tts supports both Hugging Face model ids and local directories.
        # Prefer local copies if they exist to avoid re-downloading and to support offline runs.
        if "/" not in model_id:
            return model_id
        repo_name = model_id.split("/", 1)[1]

        candidates = [
            PROJECT_ROOT / "models" / repo_name,
            PROJECT_ROOT.parent / "models" / repo_name,
        ]

        for c in candidates:
            if c.exists() and c.is_dir():
                return str(c)
        return model_id

    def _load_model(self, cfg: ModelConfig) -> Any:
        try:
            import torch
            from qwen_tts import Qwen3TTSModel
        except Exception as e:  # pragma: no cover
            raise RuntimeError(
                "Missing runtime dependencies for Qwen3-TTS. Install backend/requirements.txt"
            ) from e

        dtype_obj = getattr(torch, cfg.dtype, None)
        if dtype_obj is None:
            raise RuntimeError(f"Unsupported dtype: {cfg.dtype}")

        resolved_id = self._resolve_model_id(cfg.model_id)

        model = Qwen3TTSModel.from_pretrained(
            resolved_id,
            device_map=cfg.device_map,
            dtype=dtype_obj,
            attn_implementation=cfg.attn_implementation,
        )
        return model

    def get(self, cfg: ModelConfig) -> Any:
        if cfg not in self._models:
            self._models[cfg] = self._load_model(cfg)
        return self._models[cfg]


def _default_device_map() -> str:
    try:
        import torch

        if hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
            return "mps"

        if torch.cuda.is_available():
            return "cuda:0"
        return "cpu"
    except Exception:
        return "cpu"


def _default_dtype() -> str:
    try:
        import torch

        if hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
            return "float16"

        if torch.cuda.is_available():
            return "bfloat16"
        return "float32"
    except Exception:
        return "float32"


APP_ROOT = Path(__file__).resolve().parent
PROJECT_ROOT = APP_ROOT.parent
DIST_DIR = PROJECT_ROOT / "dist"
OUTPUTS_DIR = APP_ROOT / "outputs"
OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
PROMPTS_DIR = APP_ROOT / "prompts"
PROMPTS_DIR.mkdir(parents=True, exist_ok=True)


app = FastAPI(title="Qwen3 TTS Studio API")


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    logger.warning("HTTP %s on %s %s", exc.status_code, request.method, request.url.path)
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    tb = traceback.format_exc()
    logger.error("Unhandled error on %s %s\n%s", request.method, request.url.path, tb)

    debug = os.getenv("QWEN3_TTS_DEBUG", "0") == "1"
    detail = tb if debug else "Internal Server Error"
    return JSONResponse(status_code=500, content={"detail": detail})


allowed_origins_env = os.getenv("QWEN3_TTS_ALLOWED_ORIGINS", "*")
allowed_origins = [o.strip() for o in allowed_origins_env.split(",") if o.strip()] or ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

manager = ModelManager()


class GenerationKwargs(BaseModel):
    max_new_tokens: int | None = None
    top_p: float | None = None
    temperature: float | None = None


class VoiceDesignRequest(BaseModel):
    text: str | list[str]
    language: str | list[str] = "Auto"
    instruct: str | list[str] = ""
    model_id: str = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
    device_map: str = Field(default_factory=_default_device_map)
    dtype: str = Field(default_factory=_default_dtype)
    attn_implementation: str = "sdpa"
    generation: GenerationKwargs = Field(default_factory=GenerationKwargs)


class CustomVoiceRequest(BaseModel):
    text: str | list[str]
    language: str | list[str] = "Auto"
    speaker: str | list[str]
    instruct: str | list[str] = ""
    model_id: str = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"
    device_map: str = Field(default_factory=_default_device_map)
    dtype: str = Field(default_factory=_default_dtype)
    attn_implementation: str = "sdpa"
    generation: GenerationKwargs = Field(default_factory=GenerationKwargs)


class VoiceCloneRequest(BaseModel):
    text: str | list[str]
    language: str | list[str] = "Auto"
    ref_audio: str | None = None
    ref_text: str | None = None
    x_vector_only_mode: bool = False
    voice_clone_prompt_id: str | None = None
    model_id: str = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
    device_map: str = Field(default_factory=_default_device_map)
    dtype: str = Field(default_factory=_default_dtype)
    attn_implementation: str = "sdpa"
    generation: GenerationKwargs = Field(default_factory=GenerationKwargs)


class CreateClonePromptRequest(BaseModel):
    ref_audio: str
    ref_text: str | None = None
    x_vector_only_mode: bool = False
    model_id: str = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
    device_map: str = Field(default_factory=_default_device_map)
    dtype: str = Field(default_factory=_default_dtype)
    attn_implementation: str = "sdpa"


class GenerationResponseItem(BaseModel):
    id: str
    audio_url: str
    sample_rate: int


class CreateClonePromptResponse(BaseModel):
    prompt_id: str


_PROMPTS: dict[str, Any] = {}


def _prompt_path(prompt_id: str) -> Path:
    return PROMPTS_DIR / f"{prompt_id}.pkl"


def _load_prompt_from_disk(prompt_id: str) -> Any | None:
    p = _prompt_path(prompt_id)
    if not p.exists():
        return None
    try:
        with p.open("rb") as f:
            return pickle.load(f)
    except Exception:
        return None


def _decode_audio_bytes(raw: bytes) -> tuple[np.ndarray, int]:
    try:
        arr, sr = sf.read(io.BytesIO(raw), dtype="float32")
    except Exception as e_sf:
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Unable to decode ref_audio. If you uploaded .m4a/.mp4, install ffmpeg or upload a .wav/.mp3 file."
                ),
            ) from e_sf
        try:
            proc = subprocess.run(
                [
                    ffmpeg,
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-i",
                    "pipe:0",
                    "-f",
                    "wav",
                    "pipe:1",
                ],
                input=raw,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                check=True,
            )
        except subprocess.CalledProcessError as e_ff:
            raise HTTPException(
                status_code=400,
                detail="ffmpeg failed to decode ref_audio. Please upload a valid audio file (wav/mp3 recommended).",
            ) from e_ff
        try:
            arr, sr = sf.read(io.BytesIO(proc.stdout), dtype="float32")
        except Exception as e_post:
            raise HTTPException(
                status_code=400,
                detail="Failed to decode ref_audio after ffmpeg conversion. Please upload wav/mp3.",
            ) from e_post

    if arr.ndim > 1:
        arr = np.mean(arr, axis=1)
    return arr, sr


def _parse_ref_audio(value: str) -> str | tuple[np.ndarray, int]:
    v = value.strip()
    if v.startswith("http://") or v.startswith("https://"):
        return v
    if os.path.exists(v):
        try:
            arr, sr = sf.read(v, dtype="float32")
            if arr.ndim > 1:
                arr = np.mean(arr, axis=1)
            return arr, sr
        except Exception:
            ffmpeg = shutil.which("ffmpeg")
            if not ffmpeg:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        "Unable to decode ref_audio file. If it's .m4a/.mp4, install ffmpeg or convert to wav/mp3."
                    ),
                )
            try:
                proc = subprocess.run(
                    [
                        ffmpeg,
                        "-hide_banner",
                        "-loglevel",
                        "error",
                        "-i",
                        v,
                        "-f",
                        "wav",
                        "pipe:1",
                    ],
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    check=True,
                )
            except subprocess.CalledProcessError as e_ff:
                raise HTTPException(
                    status_code=400,
                    detail="ffmpeg failed to decode ref_audio path. Please upload wav/mp3.",
                ) from e_ff
            return _decode_audio_bytes(proc.stdout)
    if v.startswith("data:"):
        try:
            _, b64 = v.split(",", 1)
            raw = base64.b64decode(b64)
        except Exception as e:
            raise HTTPException(status_code=400, detail="Invalid data URL for ref_audio") from e
        return _decode_audio_bytes(raw)
    try:
        raw = base64.b64decode(v, validate=False)
        return _decode_audio_bytes(raw)
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="ref_audio must be a file path, URL, data URL, or base64-encoded audio file",
        )


def _write_wavs(wavs: list[np.ndarray], sr: int) -> list[GenerationResponseItem]:
    items: list[GenerationResponseItem] = []
    for wav in wavs:
        out_id = str(uuid.uuid4())
        out_path = OUTPUTS_DIR / f"{out_id}.wav"
        sf.write(out_path, wav, sr, subtype="PCM_16")
        items.append(
            GenerationResponseItem(id=out_id, audio_url=f"/outputs/{out_id}.wav", sample_rate=sr)
        )
    return items


def _apply_generation_kwargs(kwargs: dict[str, Any], generation: GenerationKwargs) -> dict[str, Any]:
    if generation.max_new_tokens is not None:
        kwargs["max_new_tokens"] = generation.max_new_tokens
    if generation.top_p is not None:
        kwargs["top_p"] = generation.top_p
    if generation.temperature is not None:
        kwargs["temperature"] = generation.temperature
    return kwargs


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/meta/models")
def get_models() -> dict[str, Any]:
    return {
        "models": [
            {
                "id": "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign",
                "kind": "voice_design",
            },
            {
                "id": "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice",
                "kind": "custom_voice",
            },
            {
                "id": "Qwen/Qwen3-TTS-12Hz-1.7B-Base",
                "kind": "voice_clone",
            },
            {
                "id": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
                "kind": "custom_voice",
            },
            {
                "id": "Qwen/Qwen3-TTS-12Hz-0.6B-Base",
                "kind": "voice_clone",
            },
        ]
    }


@app.post("/api/clone/prompt", response_model=CreateClonePromptResponse)
def create_clone_prompt(req: CreateClonePromptRequest) -> CreateClonePromptResponse:
    if not req.x_vector_only_mode and not req.ref_text:
        raise HTTPException(status_code=400, detail="ref_text is required unless x_vector_only_mode=true")

    cfg = ModelConfig(
        model_id=req.model_id,
        device_map=req.device_map,
        dtype=req.dtype,
        attn_implementation=req.attn_implementation,
    )
    model = manager.get(cfg)

    ref_audio = _parse_ref_audio(req.ref_audio)
    prompt_items = model.create_voice_clone_prompt(
        ref_audio=ref_audio,
        ref_text=req.ref_text,
        x_vector_only_mode=req.x_vector_only_mode,
    )
    prompt_id = str(uuid.uuid4())
    _PROMPTS[prompt_id] = prompt_items
    try:
        with _prompt_path(prompt_id).open("wb") as f:
            pickle.dump(prompt_items, f)
    except Exception as e:
        logger.warning("Failed to persist clone prompt %s: %s", prompt_id, e)
    return CreateClonePromptResponse(prompt_id=prompt_id)


@app.get("/api/meta/languages")
def get_supported_languages(
    model_id: str = Query(default="Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"),
) -> dict[str, Any]:
    # Avoid loading a huge model just to list options.
    return {
        "model_id": model_id,
        "languages": [
            "Auto",
            "Chinese",
            "English",
            "Japanese",
            "Korean",
            "German",
            "French",
            "Russian",
            "Portuguese",
            "Spanish",
            "Italian",
        ],
    }


@app.get("/api/meta/speakers")
def get_supported_speakers(
    model_id: str = Query(default="Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"),
) -> dict[str, Any]:
    # Known speaker set from Qwen3-TTS README for CustomVoice models.
    return {
        "model_id": model_id,
        "speakers": [
            "Vivian",
            "Serena",
            "Uncle_Fu",
            "Dylan",
            "Eric",
            "Ryan",
            "Aiden",
            "Ono_Anna",
            "Sohee",
        ],
    }


@app.post("/api/generate/voice-design")
def generate_voice_design(req: VoiceDesignRequest) -> list[GenerationResponseItem]:
    cfg = ModelConfig(
        model_id=req.model_id,
        device_map=req.device_map,
        dtype=req.dtype,
        attn_implementation=req.attn_implementation,
    )
    model = manager.get(cfg)

    kwargs: dict[str, Any] = {}
    _apply_generation_kwargs(kwargs, req.generation)

    wavs, sr = model.generate_voice_design(
        text=req.text,
        language=req.language,
        instruct=req.instruct,
        **kwargs,
    )
    return _write_wavs(wavs, sr)


@app.post("/api/generate/custom-voice")
def generate_custom_voice(req: CustomVoiceRequest) -> list[GenerationResponseItem]:
    cfg = ModelConfig(
        model_id=req.model_id,
        device_map=req.device_map,
        dtype=req.dtype,
        attn_implementation=req.attn_implementation,
    )
    model = manager.get(cfg)

    kwargs: dict[str, Any] = {}
    _apply_generation_kwargs(kwargs, req.generation)

    try:
        wavs, sr = model.generate_custom_voice(
            text=req.text,
            language=req.language,
            speaker=req.speaker,
            instruct=req.instruct,
            **kwargs,
        )
    except RuntimeError as e:
        # On Apple Silicon MPS, float16 sampling can occasionally produce NaNs/Infs.
        # Retry with float32 for stability.
        msg = str(e)
        if (
            "probability tensor contains" in msg
            and str(req.device_map).lower() == "mps"
            and str(req.dtype).lower() in {"float16", "bfloat16"}
        ):
            logger.warning("CustomVoice generation unstable on MPS %s; retrying with float32", req.dtype)
            cfg_f32 = ModelConfig(
                model_id=req.model_id,
                device_map=req.device_map,
                dtype="float32",
                attn_implementation=req.attn_implementation,
            )
            model_f32 = manager.get(cfg_f32)
            wavs, sr = model_f32.generate_custom_voice(
                text=req.text,
                language=req.language,
                speaker=req.speaker,
                instruct=req.instruct,
                **kwargs,
            )
        else:
            raise
    return _write_wavs(wavs, sr)


@app.post("/api/generate/voice-clone")
def generate_voice_clone(req: VoiceCloneRequest) -> list[GenerationResponseItem]:
    if req.voice_clone_prompt_id and req.ref_audio:
        raise HTTPException(status_code=400, detail="Provide either voice_clone_prompt_id or ref_audio")

    if not req.voice_clone_prompt_id and not req.ref_audio:
        raise HTTPException(status_code=400, detail="ref_audio is required when no prompt_id is provided")

    if not req.voice_clone_prompt_id and (not req.x_vector_only_mode) and (not req.ref_text):
        raise HTTPException(status_code=400, detail="ref_text is required unless x_vector_only_mode=true")

    cfg = ModelConfig(
        model_id=req.model_id,
        device_map=req.device_map,
        dtype=req.dtype,
        attn_implementation=req.attn_implementation,
    )
    model = manager.get(cfg)

    kwargs: dict[str, Any] = {}
    _apply_generation_kwargs(kwargs, req.generation)

    voice_clone_prompt = None
    if req.voice_clone_prompt_id:
        voice_clone_prompt = _PROMPTS.get(req.voice_clone_prompt_id)
        if voice_clone_prompt is None:
            voice_clone_prompt = _load_prompt_from_disk(req.voice_clone_prompt_id)
            if voice_clone_prompt is not None:
                _PROMPTS[req.voice_clone_prompt_id] = voice_clone_prompt
        if voice_clone_prompt is None:
            raise HTTPException(status_code=404, detail="Unknown voice_clone_prompt_id")

    if voice_clone_prompt is not None:
        try:
            wavs, sr = model.generate_voice_clone(
                text=req.text,
                language=req.language,
                voice_clone_prompt=voice_clone_prompt,
                **kwargs,
            )
        except RuntimeError as e:
            msg = str(e)
            if (
                "probability tensor contains" in msg
                and str(req.device_map).lower() == "mps"
                and str(req.dtype).lower() in {"float16", "bfloat16"}
            ):
                logger.warning("VoiceClone generation unstable on MPS %s; retrying with float32", req.dtype)
                cfg_f32 = ModelConfig(
                    model_id=req.model_id,
                    device_map=req.device_map,
                    dtype="float32",
                    attn_implementation=req.attn_implementation,
                )
                model_f32 = manager.get(cfg_f32)
                wavs, sr = model_f32.generate_voice_clone(
                    text=req.text,
                    language=req.language,
                    voice_clone_prompt=voice_clone_prompt,
                    **kwargs,
                )
            else:
                raise
    else:
        ref_audio = _parse_ref_audio(req.ref_audio)
        try:
            wavs, sr = model.generate_voice_clone(
                text=req.text,
                language=req.language,
                ref_audio=ref_audio,
                ref_text=req.ref_text,
                x_vector_only_mode=req.x_vector_only_mode,
                **kwargs,
            )
        except RuntimeError as e:
            msg = str(e)
            if (
                "probability tensor contains" in msg
                and str(req.device_map).lower() == "mps"
                and str(req.dtype).lower() in {"float16", "bfloat16"}
            ):
                logger.warning("VoiceClone generation unstable on MPS %s; retrying with float32", req.dtype)
                cfg_f32 = ModelConfig(
                    model_id=req.model_id,
                    device_map=req.device_map,
                    dtype="float32",
                    attn_implementation=req.attn_implementation,
                )
                model_f32 = manager.get(cfg_f32)
                wavs, sr = model_f32.generate_voice_clone(
                    text=req.text,
                    language=req.language,
                    ref_audio=ref_audio,
                    ref_text=req.ref_text,
                    x_vector_only_mode=req.x_vector_only_mode,
                    **kwargs,
                )
            else:
                raise

    return _write_wavs(wavs, sr)


app.mount("/outputs", StaticFiles(directory=OUTPUTS_DIR), name="outputs")


if DIST_DIR.exists():
    app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")

    @app.get("/")
    def spa_root() -> FileResponse:
        return FileResponse(DIST_DIR / "index.html")

    @app.get("/{path:path}")
    def spa_fallback(path: str) -> FileResponse:
        index = DIST_DIR / "index.html"
        candidate = DIST_DIR / path
        if candidate.exists() and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(index)


if __name__ == "__main__":
    import uvicorn
    
    logger.info("Starting Voice Studio Backend Server...")
    logger.info(f"Project root: {PROJECT_ROOT}")
    logger.info(f"Output directory: {OUTPUTS_DIR}")
    logger.info("Server will run on http://0.0.0.0:8000")
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info",
    )
