/**
 * Voice Studio by PromptsLove
 * Created by Ramanpal Singh
 * https://promptslove.com
 */

export function HelpContent() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-sky-50 p-6 dark:border-emerald-900/30 dark:from-emerald-950/20 dark:to-sky-950/20">
        <h2 className="mb-4 text-xl font-bold text-slate-900 dark:text-slate-50">
          Welcome to Voice Studio! 🎙️
        </h2>
        <p className="text-slate-700 dark:text-slate-300">
          Transform your text into natural-sounding speech with AI. No technical knowledge required!
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white/70 p-6 dark:border-white/10 dark:bg-white/5">
        <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          🎯 Quick Start Guide
        </h3>
        <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">1</span>
            <span><strong>Go to Create:</strong> Type or paste the text you want to hear.</span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">2</span>
            <span><strong>Choose a style:</strong> Pick "Design Voice" for custom descriptions, "Choose Speaker" for preset voices, or "Clone Voice" to replicate a voice from audio.</span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">3</span>
            <span><strong>Describe the voice:</strong> Use simple, natural language like "warm, friendly female voice" or "deep, authoritative male narrator".</span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">4</span>
            <span><strong>Click Generate:</strong> Wait a few seconds and your audio will appear below the button!</span>
          </li>
        </ol>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/70 p-6 dark:border-white/10 dark:bg-white/5">
        <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          🎨 Voice Style Options
        </h3>
        
        <div className="space-y-4 text-sm">
          <div>
            <h4 className="mb-2 font-semibold text-emerald-600 dark:text-emerald-400">Design Voice (Recommended)</h4>
            <p className="text-slate-700 dark:text-slate-300">
              Describe any voice you can imagine! Examples:
            </p>
            <ul className="mt-2 space-y-1 pl-4 text-slate-600 dark:text-slate-400">
              <li>• "Cheerful young woman, upbeat and energetic"</li>
              <li>• "Calm meditation guide, slow and soothing"</li>
              <li>• "Professional news anchor, clear and authoritative"</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-2 font-semibold text-sky-600 dark:text-sky-400">Choose Speaker</h4>
            <p className="text-slate-700 dark:text-slate-300">
              Select from 9 pre-designed professional voices. Perfect for consistent results.
            </p>
          </div>

          <div>
            <h4 className="mb-2 font-semibold text-violet-600 dark:text-violet-400">Clone Voice</h4>
            <p className="text-slate-700 dark:text-slate-300">
              Upload a 3+ second audio clip to clone any voice. The AI will learn and replicate the voice characteristics.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/70 p-6 dark:border-white/10 dark:bg-white/5">
        <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          💡 Pro Tips
        </h3>
        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li className="flex gap-2">
            <span className="text-emerald-500">✓</span>
            <span>Short paragraphs (2-3 sentences) work best for natural rhythm</span>
          </li>
          <li className="flex gap-2">
            <span className="text-emerald-500">✓</span>
            <span>Be specific in your voice descriptions: mention age, accent, emotion, and pace</span>
          </li>
          <li className="flex gap-2">
            <span className="text-emerald-500">✓</span>
            <span>Your created voices are automatically saved in "My Library" for reuse</span>
          </li>
          <li className="flex gap-2">
            <span className="text-emerald-500">✓</span>
            <span>Check "Previous Generations" to replay or download past audio</span>
          </li>
          <li className="flex gap-2">
            <span className="text-emerald-500">✓</span>
            <span>Use the Voice Library for instant inspiration with 100+ pre-written descriptions</span>
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/70 p-6 dark:border-white/10 dark:bg-white/5">
        <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          🎚️ Advanced Settings (Optional)
        </h3>
        <p className="mb-3 text-sm text-slate-700 dark:text-slate-300">
          These settings are auto-optimized, but you can adjust them:
        </p>
        <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
          <li><strong>Creativity:</strong> Higher = more expressive and varied (0.5-0.9 recommended)</li>
          <li><strong>Consistency:</strong> Controls how strictly the AI follows patterns (0.7-0.95 recommended)</li>
          <li><strong>Length:</strong> Maximum audio duration in tokens (1024 = ~30 seconds)</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/70 p-6 dark:border-white/10 dark:bg-white/5">
        <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
          ❓ Troubleshooting
        </h3>
        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
          <li><strong>Audio not playing?</strong> Make sure your browser allows audio playback. Click the play button again.</li>
          <li><strong>Generation taking long?</strong> Complex voices may take 10-30 seconds. Be patient!</li>
          <li><strong>Voice doesn't match?</strong> Try being more specific in your description or pick a different speaker.</li>
          <li><strong>Error message?</strong> Check your internet connection and try again.</li>
        </ul>
      </section>

      <div className="rounded-2xl border border-slate-200 bg-white/70 p-6 text-center dark:border-white/10 dark:bg-white/5">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Need more help? Visit{' '}
          <a href="https://promptslove.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400">
            promptslove.com
          </a>
        </p>
      </div>
    </div>
  )
}
