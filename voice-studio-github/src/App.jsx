/**
 * Voice Studio by PromptsLove
 * Created by Ramanpal Singh
 * https://promptslove.com
 */

import { useEffect, useMemo, useState } from 'react'
import { apiFetch, fileToBase64 } from './apiClient'
import { PROMPT_CATEGORIES, PROMPT_LIBRARY } from './promptLibrary'
import { AudioPlayer } from './components/AudioPlayer'
import { HelpIcon, Tooltip } from './components/HelpIcon'
import { HelpContent } from './components/HelpContent'

function cn(...values) {
  return values.filter(Boolean).join(' ')
}

function FieldLabel({ children, right }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <label className="text-xs font-medium text-slate-600 dark:text-slate-300">{children}</label>
      {right ? <div className="text-xs text-slate-500 dark:text-slate-400">{right}</div> : null}
    </div>
  )
}

function Card({ title, subtitle, children, right }) {
  return (
    <section className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{subtitle}</p>
          ) : null}
        </div>
        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
      {children}
    </section>
  )
}

function RangeRow({ label, value, min, max, step, onChange, hint }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-900 dark:text-slate-200">{label}</div>
          {hint ? (
            <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">{hint}</div>
          ) : null}
        </div>
        <div className="shrink-0 text-xs text-slate-700 tabular-nums dark:text-slate-300">
          {value}
        </div>
      </div>
      <input
        className="mt-2 w-full accent-emerald-500"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export default function App() {
  const [activeTab, setActiveTab] = useState('studio')

  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  )

  const [text, setText] = useState(
    'Welcome to Qwen3 TTS Studio. Paste your script here and generate a voice with a single click.'
  )
  const [voiceInstruction, setVoiceInstruction] = useState(
    'Warm, confident narrator. Slight smile, medium pace, crisp articulation, subtle studio reverb.'
  )

  const [promptCategory, setPromptCategory] = useState('All')
  const [promptQuery, setPromptQuery] = useState('')

  const [mode, setMode] = useState('voice_design')
  const [language, setLanguage] = useState('Auto')
  const [speaker, setSpeaker] = useState('Vivian')
  const [cloneRefText, setCloneRefText] = useState('')
  const [cloneXVectorOnly, setCloneXVectorOnly] = useState(false)
  const [cloneRefFile, setCloneRefFile] = useState(null)
  const [clonePromptId, setClonePromptId] = useState('')

  const [maxNewTokens, setMaxNewTokens] = useState(1024)
  const [temperature, setTemperature] = useState(0.7)
  const [topP, setTopP] = useState(0.9)
  const [speed, setSpeed] = useState(1.0)
  const [pitch, setPitch] = useState(0)
  const [seed, setSeed] = useState(42)

  const [apiBaseUrl, setApiBaseUrl] = useState(() => localStorage.getItem('apiBaseUrl') || '')
  const [backendStatus, setBackendStatus] = useState('unknown')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [outputs, setOutputs] = useState([])

  const [historyItems, setHistoryItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('historyItems') || '[]')
    } catch {
      return []
    }
  })

  const [speakersLoading, setSpeakersLoading] = useState(false)
  const [speakersList, setSpeakersList] = useState([])
  const [languagesLoading, setLanguagesLoading] = useState(false)
  const [languagesList, setLanguagesList] = useState([])

  const [voiceDesignModelId, setVoiceDesignModelId] = useState('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign')
  const [customVoiceModelId, setCustomVoiceModelId] = useState('Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice')
  const [voiceCloneModelId, setVoiceCloneModelId] = useState('Qwen/Qwen3-TTS-12Hz-0.6B-Base')

  const [deviceMap, setDeviceMap] = useState('')
  const [dtype, setDtype] = useState('')
  const [attnImplementation, setAttnImplementation] = useState('sdpa')

  const [savedVoices, setSavedVoices] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('savedVoices') || '[]')
    } catch {
      return []
    }
  })

  const [editingSavedVoiceId, setEditingSavedVoiceId] = useState('')
  const [editingSavedVoiceDraft, setEditingSavedVoiceDraft] = useState(null)

  const effectiveApiBaseUrl = useMemo(() => {
    const v = (apiBaseUrl || '').trim()
    if (v) return v
    try {
      const port = window.location.port
      // If you're running the frontend dev server, default to the backend server.
      if (port && port !== '8000') return 'http://localhost:8000'
    } catch {
      // ignore
    }
    return ''
  }, [apiBaseUrl])

  const chars = text.length
  const estSeconds = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean).length
    const wpm = 160
    const minutes = words / wpm
    return Math.max(0, Math.round(minutes * 60))
  }, [text])

  const nav = useMemo(
    () => [
      { id: 'studio', label: 'Create', hint: 'Generate your voice' },
      { id: 'voices', label: 'Voice Library', hint: 'Browse & save voices' },
      { id: 'history', label: 'Previous', hint: 'Your past generations' },
      { id: 'help', label: 'Help', hint: 'Guide & tips' },
      { id: 'settings', label: 'Advanced', hint: 'Expert settings' },
    ],
    []
  )

  const voiceExamples = useMemo(
    () => [
      'Young Indian English voice, friendly tech reviewer, energetic but not loud.',
      'Deep cinematic trailer voice, slow pace, strong emphasis, dramatic pauses.',
      'Soft-spoken bedtime storyteller, calm and soothing, gentle breathiness.',
      'Bright radio host, upbeat, quick pace, clean diction, smile in the voice.',
    ],
    []
  )

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('theme', next)
    document.documentElement.classList.toggle('dark', next === 'dark')
  }

  const filteredPrompts = useMemo(() => {
    const q = promptQuery.trim().toLowerCase()
    return PROMPT_LIBRARY.filter((p) => {
      const catOk = promptCategory === 'All' || p.category === promptCategory
      if (!catOk) return false
      if (!q) return true
      const hay = `${p.name} ${p.category} ${p.instruction}`.toLowerCase()
      return hay.includes(q)
    })
  }, [promptCategory, promptQuery])

  function applyPrompt(preset) {
    setMode('voice_design')
    setVoiceInstruction(preset.instruction)
    setActiveTab('studio')
  }

  function applyPromptToCustomVoice(preset) {
    setMode('custom_voice')
    setVoiceInstruction(preset.instruction)
    setActiveTab('studio')
  }

  function fullUrl(path) {
    if (!path) return ''
    if (path.startsWith('http://') || path.startsWith('https://')) return path
    return `${effectiveApiBaseUrl}${path}`
  }

  async function refreshHealth() {
    try {
      await apiFetch('/api/health', { baseUrl: effectiveApiBaseUrl })
      setBackendStatus('ok')
    } catch {
      setBackendStatus('down')
    }
  }

  useEffect(() => {
    localStorage.setItem('apiBaseUrl', apiBaseUrl)
    refreshHealth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiBaseUrl])

  useEffect(() => {
    // Auto-load meta lists so dropdowns are populated without manual actions.
    if (backendStatus === 'down') return
    loadLanguages()
    loadSpeakers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveApiBaseUrl])

  useEffect(() => {
    // Normalize legacy saved voices (older VoiceDesign autosaves didn't have a type).
    setSavedVoices((prev) =>
      prev.map((v) => {
        if (v?.type) return v
        if (v?.promptId) return { ...v, type: 'voice_clone' }
        return v
      })
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('savedVoices', JSON.stringify(savedVoices))
    } catch {
      // ignore
    }
  }, [savedVoices])

  useEffect(() => {
    try {
      localStorage.setItem('historyItems', JSON.stringify(historyItems))
    } catch {
      // ignore
    }
  }, [historyItems])

  function newId(prefix) {
    try {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) return `${prefix}_${crypto.randomUUID()}`
    } catch {
      // ignore
    }
    return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`
  }

  function appendHistory({ mode: modeId, payload, results }) {
    const now = new Date().toISOString()
    const items = Array.isArray(results) ? results : []
    const next = items
      .filter((x) => x?.audio_url)
      .map((x) => ({
        id: newId('hist'),
        createdAt: now,
        mode: modeId,
        payload,
        result: x,
      }))
    if (!next.length) return
    setHistoryItems((prev) => [...next, ...prev].slice(0, 100))
  }

  function beginEditSavedVoice(v) {
    setEditingSavedVoiceId(v.id)
    setEditingSavedVoiceDraft({ ...v })
  }

  function cancelEditSavedVoice() {
    setEditingSavedVoiceId('')
    setEditingSavedVoiceDraft(null)
  }

  function saveEditSavedVoice() {
    if (!editingSavedVoiceId || !editingSavedVoiceDraft) return
    setSavedVoices((prev) => prev.map((x) => (x.id === editingSavedVoiceId ? editingSavedVoiceDraft : x)))
    cancelEditSavedVoice()
  }

  async function loadSpeakers() {
    setSpeakersLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/meta/speakers', {
        baseUrl: effectiveApiBaseUrl,
        method: 'GET',
      })
      setSpeakersList(Array.isArray(data?.speakers) ? data.speakers : [])
    } catch (e) {
      setError(String(e?.message || e))
    } finally {
      setSpeakersLoading(false)
    }
  }

  async function loadLanguages() {
    setLanguagesLoading(true)
    setError('')
    try {
      const data = await apiFetch('/api/meta/languages', {
        baseUrl: effectiveApiBaseUrl,
        method: 'GET',
      })
      setLanguagesList(Array.isArray(data?.languages) ? data.languages : [])
    } catch (e) {
      setError(String(e?.message || e))
    } finally {
      setLanguagesLoading(false)
    }
  }

  function baseGenerationPayload() {
    return {
      generation: {
        max_new_tokens: maxNewTokens,
        top_p: topP,
        temperature,
      },
      device_map: deviceMap || undefined,
      dtype: dtype || undefined,
      attn_implementation: attnImplementation,
    }
  }

  async function createClonePrompt() {
    setBusy(true)
    setError('')
    try {
      if (!cloneRefFile) throw new Error('Choose a reference audio file')
      const b64 = await fileToBase64(cloneRefFile)
      const payload = {
        ref_audio: b64,
        ref_text: cloneXVectorOnly ? null : cloneRefText,
        x_vector_only_mode: cloneXVectorOnly,
        model_id: voiceCloneModelId,
        ...baseGenerationPayload(),
      }
      const res = await apiFetch('/api/clone/prompt', {
        baseUrl: effectiveApiBaseUrl,
        method: 'POST',
        body: payload,
      })
      const promptId = res?.prompt_id || ''
      setClonePromptId(promptId)

      if (promptId) {
        const now = new Date().toISOString()
        const name = `VoiceClone • ${cloneRefFile?.name || 'ref'} • ${now.slice(0, 10)} ${now.slice(11, 16)}`
        setSavedVoices((prev) => {
          if (prev.some((x) => x?.promptId === promptId)) return prev
          return [
            {
              id: promptId,
              type: 'voice_clone',
              name,
              createdAt: now,
              language: language || 'Auto',
              promptId,
              referenceText: cloneXVectorOnly ? null : cloneRefText,
            },
            ...prev,
          ]
        })
      }
    } catch (e) {
      setError(String(e?.message || e))
    } finally {
      setBusy(false)
      refreshHealth()
    }
  }

  async function generate() {
    setBusy(true)
    setError('')
    setOutputs([])

    try {
      if (!text.trim()) throw new Error('Enter some text')

      if (mode === 'voice_design') {
        const payload = {
          text,
          language,
          instruct: voiceInstruction,
          model_id: voiceDesignModelId,
          ...baseGenerationPayload(),
        }
        const res = await apiFetch('/api/generate/voice-design', {
          baseUrl: effectiveApiBaseUrl,
          method: 'POST',
          body: payload,
        })
        setOutputs(Array.isArray(res) ? res : [])
        appendHistory({ mode: 'voice_design', payload, results: res })

        // Auto-save as reusable voice via clone prompt (VoiceDesign -> Base clone prompt)
        try {
          const items = Array.isArray(res) ? res : []
          const first = items[0]
          if (first?.audio_url) {
            const promptRes = await apiFetch('/api/clone/prompt', {
              baseUrl: effectiveApiBaseUrl,
              method: 'POST',
              body: {
                ref_audio: fullUrl(first.audio_url),
                ref_text: text,
                x_vector_only_mode: false,
                model_id: voiceCloneModelId,
                device_map: deviceMap || undefined,
                dtype: dtype || undefined,
                attn_implementation: attnImplementation,
              },
            })
            const promptId = promptRes?.prompt_id
            if (promptId) {
              const now = new Date().toISOString()
              const name = `VoiceDesign • ${language || 'Auto'} • ${now.slice(0, 10)} ${now.slice(11, 16)}`
              setSavedVoices((prev) => [
                {
                  id: promptId,
                  type: 'voice_clone',
                  name,
                  createdAt: now,
                  language: language || 'Auto',
                  promptId,
                  referenceAudioUrl: fullUrl(first.audio_url),
                  referenceText: text,
                  instruction: voiceInstruction,
                },
                ...prev,
              ])
            }
          }
        } catch {
          // autosave is best-effort
        }
        return
      }

      if (mode === 'custom_voice') {
        const payload = {
          text,
          language,
          speaker,
          instruct: voiceInstruction,
          model_id: customVoiceModelId,
          ...baseGenerationPayload(),
        }
        const res = await apiFetch('/api/generate/custom-voice', {
          baseUrl: effectiveApiBaseUrl,
          method: 'POST',
          body: payload,
        })
        setOutputs(Array.isArray(res) ? res : [])

        appendHistory({ mode: 'custom_voice', payload, results: res })

        // Auto-save custom voice preset for reuse
        try {
          const items = Array.isArray(res) ? res : []
          const first = items[0]
          const now = new Date().toISOString()
          const matchKey = `${customVoiceModelId}__${language || 'Auto'}__${speaker || ''}__${voiceInstruction || ''}`
          setSavedVoices((prev) => {
            const existing = prev.find(
              (x) => x?.type === 'custom_voice' && x?.matchKey === matchKey
            )
            if (existing) {
              return prev.map((x) => {
                if (x.id !== existing.id) return x
                return {
                  ...x,
                  updatedAt: now,
                  lastAudioUrl: first?.audio_url ? fullUrl(first.audio_url) : x.lastAudioUrl,
                }
              })
            }

            const name = `CustomVoice • ${speaker || 'Speaker'} • ${now.slice(0, 10)} ${now.slice(11, 16)}`
            return [
              {
                id: newId('cv'),
                type: 'custom_voice',
                matchKey,
                name,
                createdAt: now,
                updatedAt: now,
                language: language || 'Auto',
                speaker: speaker || '',
                instruction: voiceInstruction,
                modelId: customVoiceModelId,
                lastAudioUrl: first?.audio_url ? fullUrl(first.audio_url) : '',
              },
              ...prev,
            ]
          })
        } catch {
          // autosave is best-effort
        }
        return
      }

      if (mode === 'voice_clone') {
        let payload
        if (clonePromptId) {
          payload = {
            text,
            language,
            voice_clone_prompt_id: clonePromptId,
            model_id: voiceCloneModelId,
            ...baseGenerationPayload(),
          }
        } else {
          if (!cloneRefFile) throw new Error('Choose a reference audio file or create a prompt')
          const b64 = await fileToBase64(cloneRefFile)
          payload = {
            text,
            language,
            ref_audio: b64,
            ref_text: cloneXVectorOnly ? null : cloneRefText,
            x_vector_only_mode: cloneXVectorOnly,
            model_id: voiceCloneModelId,
            ...baseGenerationPayload(),
          }
        }

        const res = await apiFetch('/api/generate/voice-clone', {
          baseUrl: effectiveApiBaseUrl,
          method: 'POST',
          body: payload,
        })
        setOutputs(Array.isArray(res) ? res : [])
        appendHistory({ mode: 'voice_clone', payload, results: res })
        return
      }

      throw new Error('Unknown mode')
    } catch (e) {
      setError(String(e?.message || e))
    } finally {
      setBusy(false)
      refreshHealth()
    }
  }

  function NavButton({ id, label, hint }) {
    const active = activeTab === id
    return (
      <button
        type="button"
        onClick={() => setActiveTab(id)}
        className={cn(
          'group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition',
          active
            ? 'bg-gradient-to-r from-emerald-500/15 to-sky-500/15 ring-1 ring-emerald-500/20 dark:from-emerald-500/15 dark:to-sky-500/15'
            : 'hover:bg-slate-900/5 dark:hover:bg-white/5'
        )}
      >
        <div className="min-w-0">
          <div
            className={cn(
              'truncate text-sm font-semibold',
              active ? 'text-slate-900 dark:text-slate-50' : 'text-slate-800 dark:text-slate-200'
            )}
          >
            {label}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
            {hint}
          </div>
        </div>
        <div
          className={cn(
            'h-2 w-2 rounded-full transition',
            active ? 'bg-emerald-500' : 'bg-slate-300 group-hover:bg-slate-400 dark:bg-slate-700'
          )}
        />
      </button>
    )
  }

  function OutputsPanel() {
    return (
      <Card title="Outputs" subtitle="Generated audio clips">
        {outputs.length ? (
          <div className="space-y-3">
            {outputs.map((o) => (
              <div
                key={o.id}
                className="rounded-xl border border-slate-200 bg-white/70 px-3 py-3 dark:border-white/10 dark:bg-black/20"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{o.id}</div>
                  <a
                    className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                    href={fullUrl(o.audio_url)}
                    download
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download
                  </a>
                </div>
                <AudioPlayer src={fullUrl(o.audio_url)} title={`Generated Audio - ${o.sample_rate} Hz`} />
                <div className="mt-2 text-center text-[11px] text-slate-500 dark:text-slate-400">{o.sample_rate} Hz</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-3 text-sm text-slate-700 dark:border-white/10 dark:bg-black/20 dark:text-slate-300">
            No outputs yet.
          </div>
        )}
      </Card>
    )
  }

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-400/15" />
        <div className="absolute -right-24 top-10 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-400/15" />
        <div className="absolute left-1/2 top-[60%] h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-400/10 blur-3xl dark:bg-indigo-400/10" />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <aside className="rounded-2xl border border-slate-200/70 bg-white/70 p-3 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between gap-3 px-2 py-2">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500/30 to-sky-500/30 ring-1 ring-emerald-500/20 dark:from-emerald-500/20 dark:to-sky-500/20" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
                    Voice Studio
                  </div>
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    by PromptsLove
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
            </div>

            <div className="mt-2 space-y-1">
              {nav.map((n) => (
                <NavButton key={n.id} id={n.id} label={n.label} hint={n.hint} />
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-white/60 px-3 py-3 text-xs text-slate-600 dark:border-white/10 dark:bg-black/20 dark:text-slate-400">
              <div className="font-semibold text-slate-800 dark:text-slate-200">Connection</div>
              <div className="mt-1">Status: {backendStatus}</div>
              <div className="mt-1">Server: {effectiveApiBaseUrl || 'Local'}</div>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4 text-center dark:border-white/10">
              <a 
                href="https://promptslove.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
              >
                Created by Ramanpal Singh
              </a>
            </div>
          </aside>

          <main className="space-y-4">
            <header className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  {nav.find((n) => n.id === activeTab)?.label}
                </h1>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {nav.find((n) => n.id === activeTab)?.hint}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  onClick={() => setSeed((s) => (s + 1) % 100000)}
                >
                  New seed
                </button>
                <button
                  type="button"
                  className={cn(
                    'rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-sm',
                    busy ? 'opacity-60' : 'hover:brightness-110'
                  )}
                  onClick={generate}
                  disabled={busy}
                >
                  {busy ? 'Generating…' : 'Generate'}
                </button>
              </div>
            </header>

            {activeTab === 'studio' ? <OutputsPanel /> : null}

            {activeTab === 'studio' ? (
              <div className="grid gap-4 xl:grid-cols-2">
                <Card
                  title="Your Text"
                  subtitle="Type or paste the text you want to convert into speech"
                  right={<span className="text-xs text-slate-500 dark:text-slate-400">{chars} characters</span>}
                >
                  <FieldLabel right={`~${estSeconds}s audio`}>Your Message</FieldLabel>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={10}
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                    placeholder="Type or paste your text…"
                  />
                  <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    💡 Tip: Short paragraphs (2-3 sentences) sound more natural
                  </div>
                </Card>

                <div className="space-y-4">
                  <Card
                    title="Voice Style"
                    subtitle="Choose how you want to create your voice"
                  >
                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <FieldLabel>
                          <span className="flex items-center gap-1.5">
                            Style Type
                            <Tooltip text="Design Voice: Describe any voice | Choose Speaker: Pick preset | Clone Voice: Upload audio to replicate">
                              <HelpIcon className="w-3.5 h-3.5" />
                            </Tooltip>
                          </span>
                        </FieldLabel>
                        <select
                          value={mode}
                          onChange={(e) => setMode(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                          disabled={busy}
                        >
                          <option value="voice_design">🎨 Design Voice (describe it)</option>
                          <option value="custom_voice">👤 Choose Speaker (preset)</option>
                          <option value="voice_clone">🎙️ Clone Voice (upload audio)</option>
                        </select>
                      </div>
                      <div>
                        <FieldLabel>
                          <span className="flex items-center gap-1.5">
                            Language
                            <Tooltip text="Auto-detects language or specify: English, Chinese, etc.">
                              <HelpIcon className="w-3.5 h-3.5" />
                            </Tooltip>
                          </span>
                        </FieldLabel>
                        <input
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                          placeholder="Auto-detect"
                          disabled={busy}
                        />
                      </div>
                    </div>

                    {mode === 'custom_voice' ? (
                      <div className="mt-3 grid gap-3 md:grid-cols-2">
                        <div>
                          <FieldLabel right={speakersList.length ? `${speakersList.length} loaded` : undefined}>
                            Speaker
                          </FieldLabel>
                          {speakersList.length ? (
                            <select
                              value={speaker}
                              onChange={(e) => {
                                const v = e.target.value
                                if (v.startsWith('__myvoice_prompt__:')) {
                                  const promptId = v.split(':', 2)[1]
                                  const sv = savedVoices.find((x) => x?.promptId === promptId)
                                  setMode('voice_clone')
                                  setClonePromptId(promptId)
                                  setLanguage(sv?.language || 'Auto')
                                  setActiveTab('studio')
                                  return
                                }
                                if (v.startsWith('__myvoice_custom__:')) {
                                  const id = v.split(':', 2)[1]
                                  const sv = savedVoices.find((x) => x?.id === id)
                                  if (sv) {
                                    setMode('custom_voice')
                                    setLanguage(sv?.language || 'Auto')
                                    setSpeaker(sv?.speaker || speaker)
                                    setVoiceInstruction(sv?.instruction || '')
                                    setCustomVoiceModelId(sv?.modelId || customVoiceModelId)
                                  }
                                  return
                                }
                                setSpeaker(v)
                              }}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                              disabled={busy}
                            >
                              <optgroup label="Premium speakers">
                                {speakersList.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </optgroup>

                              {savedVoices.some((x) => x?.type === 'custom_voice') ? (
                                <optgroup label="My Custom Voices">
                                  {savedVoices
                                    .filter((x) => x?.type === 'custom_voice')
                                    .slice(0, 30)
                                    .map((x) => (
                                      <option key={x.id} value={`__myvoice_custom__:${x.id}`}>
                                        {x.name}
                                      </option>
                                    ))}
                                </optgroup>
                              ) : null}

                              {savedVoices.some((x) => x?.promptId) ? (
                                <optgroup label="My Voice Clones (switches mode)">
                                  {savedVoices
                                    .filter((x) => x?.promptId)
                                    .slice(0, 30)
                                    .map((x) => (
                                      <option key={x.promptId} value={`__myvoice_prompt__:${x.promptId}`}>
                                        {x.name}
                                      </option>
                                    ))}
                                </optgroup>
                              ) : null}
                            </select>
                          ) : (
                            <input
                              value={speaker}
                              onChange={(e) => setSpeaker(e.target.value)}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                              placeholder="e.g., Vivian"
                              disabled={busy}
                            />
                          )}
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-black/20 dark:text-slate-300">
                          Speakers: {speakersLoading ? 'Loading…' : speakersList.length ? `${speakersList.length} loaded` : 'unavailable'}
                        </div>
                      </div>
                    ) : null}

                    {mode === 'voice_clone' ? (
                      <div className="mt-3 space-y-3">
                        <div>
                          <FieldLabel>
                            <span className="flex items-center gap-1.5">
                              Upload Audio Sample (3+ seconds)
                              <Tooltip text="Upload a clear audio clip of the voice you want to clone. Longer samples work better.">
                                <HelpIcon className="w-3.5 h-3.5" />
                              </Tooltip>
                            </span>
                          </FieldLabel>
                          <input
                            type="file"
                            accept="audio/*"
                            onChange={(e) => setCloneRefFile(e.target.files?.[0] || null)}
                            className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900/5 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-800 hover:file:bg-slate-900/10 dark:border-white/10 dark:bg-black/30 dark:text-slate-200 dark:file:bg-white/10 dark:file:text-slate-100 dark:hover:file:bg-white/15"
                            disabled={busy}
                          />
                        </div>
                        <div>
                          <FieldLabel>
                            <span className="flex items-center gap-1.5">
                              What the Audio Says (optional)
                              <Tooltip text="Type out what's said in the audio. This helps improve accuracy but can be left empty for quick cloning.">
                                <HelpIcon className="w-3.5 h-3.5" />
                              </Tooltip>
                            </span>
                          </FieldLabel>
                          <textarea
                            value={cloneRefText}
                            onChange={(e) => setCloneRefText(e.target.value)}
                            rows={3}
                            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                            placeholder="Transcript of the reference audio"
                            disabled={busy || cloneXVectorOnly}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                            <input
                              type="checkbox"
                              checked={cloneXVectorOnly}
                              onChange={(e) => setCloneXVectorOnly(e.target.checked)}
                              disabled={busy}
                            />
                            Quick mode (skip transcript)
                          </label>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                              onClick={() => setClonePromptId('')}
                              disabled={busy}
                            >
                              Reset
                            </button>
                            <button
                              type="button"
                              className={cn(
                                'rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-sm',
                                busy ? 'opacity-60' : 'hover:brightness-110'
                              )}
                              onClick={createClonePrompt}
                              disabled={busy}
                            >
                              Prepare Voice
                            </button>
                          </div>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 text-xs text-slate-600 dark:border-white/10 dark:bg-black/20 dark:text-slate-400">
                          Voice ID: {clonePromptId || '(not prepared yet)'}
                          {clonePromptId ? (
                            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                              ✓ Ready! Now click Generate to create audio with this voice.
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-3">
                      <FieldLabel>
                        <span className="flex items-center gap-1.5">
                          Voice Description
                          <Tooltip text="Describe the voice you want: age, gender, emotion, accent, pace, tone. Be creative!">
                            <HelpIcon className="w-3.5 h-3.5" />
                          </Tooltip>
                        </span>
                      </FieldLabel>
                      <textarea
                        value={voiceInstruction}
                        onChange={(e) => setVoiceInstruction(e.target.value)}
                        rows={4}
                        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                        placeholder="e.g., Warm female narrator, mid-30s, calm and professional with a slight smile in her voice"
                        disabled={busy}
                      />

                      <div className="mt-3">
                        <div className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                          Quick Examples (click to use)
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {voiceExamples.map((ex) => (
                            <button
                              key={ex}
                              type="button"
                              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                              onClick={() => setVoiceInstruction(ex)}
                              disabled={busy}
                            >
                              {ex}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {error ? (
                      <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
                        {error}
                      </div>
                    ) : null}
                  </Card>

                  <Card title="Fine-Tune Settings (Optional)" subtitle="Adjust these for more control over your voice">
                    <div className="grid gap-3 md:grid-cols-2">
                      <RangeRow
                        label="Creativity"
                        value={temperature.toFixed(2)}
                        min={0}
                        max={1.2}
                        step={0.01}
                        onChange={setTemperature}
                        hint="Higher = more expressive"
                      />
                      <RangeRow
                        label="Consistency"
                        value={topP.toFixed(2)}
                        min={0.1}
                        max={1}
                        step={0.01}
                        onChange={setTopP}
                        hint="Lower = more predictable"
                      />
                      <RangeRow
                        label="Speaking Speed"
                        value={speed.toFixed(2)}
                        min={0.6}
                        max={1.4}
                        step={0.01}
                        onChange={setSpeed}
                        hint="1.0 = normal pace"
                      />
                      <RangeRow
                        label="Pitch Shift"
                        value={`${pitch > 0 ? '+' : ''}${pitch}`}
                        min={-6}
                        max={6}
                        step={1}
                        onChange={setPitch}
                        hint="Adjust voice tone"
                      />
                    </div>

                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
                        <FieldLabel>
                          <span className="flex items-center gap-1.5">
                            Max Audio Length
                            <Tooltip text="Controls how long the generated audio can be. 1024 tokens ≈ 30 seconds">
                              <HelpIcon className="w-3.5 h-3.5" />
                            </Tooltip>
                          </span>
                        </FieldLabel>
                        <input
                          value={maxNewTokens}
                          onChange={(e) => setMaxNewTokens(Number(e.target.value || 0))}
                          type="number"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                          min={16}
                        />
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
                        <FieldLabel>
                          <span className="flex items-center gap-1.5">
                            Random Seed
                            <Tooltip text="Use the same number to get identical results. Click 'New seed' button for random output.">
                              <HelpIcon className="w-3.5 h-3.5" />
                            </Tooltip>
                          </span>
                        </FieldLabel>
                        <input
                          value={seed}
                          onChange={(e) => setSeed(Number(e.target.value || 0))}
                          type="number"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                          min={0}
                        />
                        <select
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                          disabled
                          value="none"
                          onChange={() => {}}
                        >
                          <option value="none">None (connect backend)</option>
                        </select>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            ) : null}

            {activeTab === 'voices' ? (
              <Card
                title="Prompt Library"
                subtitle="Pick a preset formatted in the exact schema and apply it to Voice Design."
                right={<span className="text-xs text-slate-500 dark:text-slate-400">{PROMPT_LIBRARY.length} presets</span>}
              >
                <div className="mb-4 rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-white/10 dark:bg-black/20">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">My Voices</div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Auto-saved from Voice Design and Custom Voice.
                      </div>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{savedVoices.length} saved</div>
                  </div>

                  {savedVoices.length ? (
                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      {savedVoices.slice(0, 8).map((v) => (
                        <div
                          key={v.id}
                          className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-white/10 dark:bg-black/20"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {v.name}
                              </div>
                              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {v.type === 'custom_voice' ? (
                                  <span>
                                    speaker: {v.speaker || '(none)'}
                                  </span>
                                ) : (
                                  <span>
                                    prompt_id: {v.promptId}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {editingSavedVoiceId === v.id ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={saveEditSavedVoice}
                                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={cancelEditSavedVoice}
                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (v.type === 'custom_voice') {
                                        setMode('custom_voice')
                                        setLanguage(v.language || 'Auto')
                                        setSpeaker(v.speaker || speaker)
                                        setVoiceInstruction(v.instruction || '')
                                        setCustomVoiceModelId(v.modelId || customVoiceModelId)
                                        setActiveTab('studio')
                                        return
                                      }
                                      setMode('voice_clone')
                                      setClonePromptId(v.promptId)
                                      setLanguage(v.language || 'Auto')
                                      setActiveTab('studio')
                                    }}
                                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
                                  >
                                    Use
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => beginEditSavedVoice(v)}
                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                                  >
                                    Edit
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => setSavedVoices((prev) => prev.filter((x) => x.id !== v.id))}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          {editingSavedVoiceId === v.id && editingSavedVoiceDraft ? (
                            <div className="mt-3 grid gap-3 md:grid-cols-2">
                              <div className="md:col-span-2">
                                <FieldLabel>Name</FieldLabel>
                                <input
                                  value={editingSavedVoiceDraft.name || ''}
                                  onChange={(e) =>
                                    setEditingSavedVoiceDraft((d) => ({ ...d, name: e.target.value }))
                                  }
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                                />
                              </div>
                              <div>
                                <FieldLabel>Language</FieldLabel>
                                <input
                                  value={editingSavedVoiceDraft.language || 'Auto'}
                                  onChange={(e) =>
                                    setEditingSavedVoiceDraft((d) => ({ ...d, language: e.target.value }))
                                  }
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                                />
                              </div>
                              {editingSavedVoiceDraft.type === 'custom_voice' ? (
                                <div>
                                  <FieldLabel>Speaker</FieldLabel>
                                  <input
                                    value={editingSavedVoiceDraft.speaker || ''}
                                    onChange={(e) =>
                                      setEditingSavedVoiceDraft((d) => ({ ...d, speaker: e.target.value }))
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                                  />
                                </div>
                              ) : null}
                              {editingSavedVoiceDraft.type === 'custom_voice' ? (
                                <div className="md:col-span-2">
                                  <FieldLabel>Instruction</FieldLabel>
                                  <textarea
                                    value={editingSavedVoiceDraft.instruction || ''}
                                    onChange={(e) =>
                                      setEditingSavedVoiceDraft((d) => ({ ...d, instruction: e.target.value }))
                                    }
                                    rows={3}
                                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                                  />
                                </div>
                              ) : null}
                            </div>
                          ) : null}

                          {v.referenceAudioUrl ? (
                            <audio className="mt-3 w-full" controls src={v.referenceAudioUrl} />
                          ) : null}

                          {!v.referenceAudioUrl && v.lastAudioUrl ? (
                            <audio className="mt-3 w-full" controls src={v.lastAudioUrl} />
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-white/70 px-3 py-3 text-sm text-slate-700 dark:border-white/10 dark:bg-black/20 dark:text-slate-300">
                      No saved voices yet. Generate once in Voice Design or Custom Voice to auto-save.
                    </div>
                  )}
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div className="md:col-span-1">
                    <FieldLabel>Category</FieldLabel>
                    <select
                      value={promptCategory}
                      onChange={(e) => setPromptCategory(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                    >
                      <option value="All">All</option>
                      {PROMPT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <FieldLabel right={`${filteredPrompts.length} shown`}>Search</FieldLabel>
                    <input
                      value={promptQuery}
                      onChange={(e) => setPromptQuery(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                      placeholder="e.g., british, cinematic, hype, calm, trailer…"
                    />
                  </div>
                </div>

                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  {filteredPrompts.slice(0, 100).map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-white/10 dark:bg-black/20"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {p.name}
                          </div>
                          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.category}</div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => applyPrompt(p)}
                            className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
                          >
                            Voice Design
                          </button>
                          <button
                            type="button"
                            onClick={() => applyPromptToCustomVoice(p)}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                          >
                            Custom Voice
                          </button>
                        </div>
                      </div>

                      <pre className="mt-3 max-h-48 overflow-auto rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] leading-5 text-slate-800 dark:border-white/10 dark:bg-black/30 dark:text-slate-200">
                        {p.instruction}
                      </pre>
                    </div>
                  ))}
                </div>

                {filteredPrompts.length > 100 ? (
                  <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    Showing first 100 results. Refine search to narrow down.
                  </div>
                ) : null}
              </Card>
            ) : null}

            {activeTab === 'help' ? (
              <Card title="How to Use Voice Studio" subtitle="Everything you need to know to get started">
                <HelpContent />
              </Card>
            ) : null}

            {activeTab === 'history' ? (
              <Card
                title="Previous Generations"
                subtitle="Your recently created audio files"
                right={
                  <button
                    type="button"
                    onClick={() => setHistoryItems([])}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    Clear All
                  </button>
                }
              >
                {historyItems.length ? (
                  <div className="space-y-3">
                    {historyItems.map((h) => (
                      <div
                        key={h.id}
                        className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-white/10 dark:bg-black/20"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {h.mode}
                            </div>
                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {h.createdAt}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                if (h.mode === 'voice_design') {
                                  setMode('voice_design')
                                  setLanguage(h.payload?.language || 'Auto')
                                  setVoiceInstruction(h.payload?.instruct || '')
                                  setActiveTab('studio')
                                  return
                                }
                                if (h.mode === 'custom_voice') {
                                  setMode('custom_voice')
                                  setLanguage(h.payload?.language || 'Auto')
                                  setSpeaker(h.payload?.speaker || speaker)
                                  setVoiceInstruction(h.payload?.instruct || '')
                                  setCustomVoiceModelId(h.payload?.model_id || customVoiceModelId)
                                  setActiveTab('studio')
                                  return
                                }
                                if (h.mode === 'voice_clone') {
                                  setMode('voice_clone')
                                  setLanguage(h.payload?.language || 'Auto')
                                  setClonePromptId(h.payload?.voice_clone_prompt_id || '')
                                  setActiveTab('studio')
                                }
                              }}
                              className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
                            >
                              Reuse settings
                            </button>
                            <a
                              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                              href={fullUrl(h.result?.audio_url)}
                              download
                              target="_blank"
                              rel="noreferrer"
                            >
                              Download
                            </a>
                          </div>
                        </div>

                        {h.payload?.text ? (
                          <div className="mt-3 text-xs text-slate-600 dark:text-slate-300">
                            <span className="font-semibold">Text:</span> {String(h.payload.text).slice(0, 220)}
                            {String(h.payload.text).length > 220 ? '…' : ''}
                          </div>
                        ) : null}

                        <div className="mt-3">
                          <AudioPlayer src={fullUrl(h.result?.audio_url)} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-3 text-sm text-slate-700 dark:border-white/10 dark:bg-black/20 dark:text-slate-300">
                    No generations yet. Go to <strong>Create</strong> and make your first voice!
                  </div>
                )}
              </Card>
            ) : null}

            {activeTab === 'settings' ? (
              <Card title="Advanced Settings" subtitle="Expert configuration for AI models and server connection">
                <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800 dark:border-blue-900/30 dark:bg-blue-950/20 dark:text-blue-200">
                  ⚙️ <strong>Note:</strong> These settings are for advanced users. Default values work for most cases.
                </div>
                
                <div className="mt-1 grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
                    <FieldLabel>
                      <span className="flex items-center gap-1.5">
                        Server URL
                        <Tooltip text="Leave empty to use local server. Enter custom URL if running backend elsewhere.">
                          <HelpIcon className="w-3.5 h-3.5" />
                        </Tooltip>
                      </span>
                    </FieldLabel>
                    <input
                      value={apiBaseUrl}
                      onChange={(e) => setApiBaseUrl(e.target.value.trim())}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                      placeholder="http://localhost:8000"
                    />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
                    <FieldLabel>
                      <span className="flex items-center gap-1.5">
                        Processing Device
                        <Tooltip text="mps for Mac, cuda:0 for NVIDIA GPU, cpu for CPU. Leave empty for auto-detect.">
                          <HelpIcon className="w-3.5 h-3.5" />
                        </Tooltip>
                      </span>
                    </FieldLabel>
                    <input
                      value={deviceMap}
                      onChange={(e) => setDeviceMap(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                      placeholder="Auto-detect"
                    />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
                    <FieldLabel>
                      <span className="flex items-center gap-1.5">
                        Precision Mode
                        <Tooltip text="float16 for faster generation (may be unstable), float32 for stability. Leave empty for auto.">
                          <HelpIcon className="w-3.5 h-3.5" />
                        </Tooltip>
                      </span>
                    </FieldLabel>
                    <input
                      value={dtype}
                      onChange={(e) => setDtype(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500"
                      placeholder="Auto"
                    />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
                    <FieldLabel>
                      <span className="flex items-center gap-1.5">
                        Attention Method
                        <Tooltip text="sdpa (default) or flash_attention_2 for faster processing if available.">
                          <HelpIcon className="w-3.5 h-3.5" />
                        </Tooltip>
                      </span>
                    </FieldLabel>
                    <select
                      value={attnImplementation}
                      onChange={(e) => setAttnImplementation(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                    >
                      <option value="sdpa">Standard (sdpa)</option>
                      <option value="flash_attention_2">Flash Attention 2</option>
                    </select>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
                    <FieldLabel>Design Voice AI Model</FieldLabel>
                    <input
                      value={voiceDesignModelId}
                      onChange={(e) => setVoiceDesignModelId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                    />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20">
                    <FieldLabel>Choose Speaker AI Model</FieldLabel>
                    <input
                      value={customVoiceModelId}
                      onChange={(e) => setCustomVoiceModelId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                    />
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-black/20 md:col-span-2">
                    <FieldLabel>Clone Voice AI Model</FieldLabel>
                    <input
                      value={voiceCloneModelId}
                      onChange={(e) => setVoiceCloneModelId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/40 dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
                    />
                  </div>
                </div>
              </Card>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  )
}
