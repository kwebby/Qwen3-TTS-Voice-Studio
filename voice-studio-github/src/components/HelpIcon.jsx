/**
 * Voice Studio by PromptsLove
 * Created by Ramanpal Singh
 * https://promptslove.com
 */

export function HelpIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

export function Tooltip({ children, text, position = "top" }) {
  return (
    <div className="group relative inline-block">
      {children}
      <div className={`pointer-events-none absolute z-50 hidden w-48 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg group-hover:block dark:bg-slate-100 dark:text-slate-900 ${
        position === 'top' ? 'bottom-full left-1/2 mb-2 -translate-x-1/2' : 
        position === 'bottom' ? 'top-full left-1/2 mt-2 -translate-x-1/2' :
        position === 'left' ? 'right-full top-1/2 mr-2 -translate-y-1/2' :
        'left-full top-1/2 ml-2 -translate-y-1/2'
      }`}>
        {text}
        <div className={`absolute h-2 w-2 rotate-45 bg-slate-900 dark:bg-slate-100 ${
          position === 'top' ? 'bottom-[-4px] left-1/2 -translate-x-1/2' :
          position === 'bottom' ? 'top-[-4px] left-1/2 -translate-x-1/2' :
          position === 'left' ? 'right-[-4px] top-1/2 -translate-y-1/2' :
          'left-[-4px] top-1/2 -translate-y-1/2'
        }`} />
      </div>
    </div>
  )
}
