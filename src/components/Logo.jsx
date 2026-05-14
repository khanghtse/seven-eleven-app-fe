import React from 'react'
import logo from '../assets/seven-eleven-logo.png';

export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <img
        src={logo}
        alt="Logo"
        className="h-12 w-12 rounded-2xl object-cover shadow-soft ring-1 ring-slate-200"
      />

      {!compact && (
        <div>
          <div className="text-sm uppercase tracking-[0.35em] text-emerald-700 font-semibold">
            7-Eleven
          </div>
          <div className="text-xs text-slate-500">
            Convenience store admin
          </div>
        </div>
      )}
    </div>
  )
}
