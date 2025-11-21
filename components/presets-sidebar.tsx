"use client"

import type { Preset, HistoryEntry } from "@/types/protocol"
import { Trash2, Save, Clock } from "lucide-react"
import { useState } from "react"

interface PresetsSidebarProps {
  presets: Preset[]
  history: HistoryEntry[]
  onLoadPreset: (preset: Preset) => void
  onLoadHistory: (entry: HistoryEntry) => void
  onDeletePreset: (id: string) => void
  onDeleteHistory: (id: string) => void
  onSavePreset: (name: string, values: any, protocol: string, vendor: string) => void
}

export function PresetsSidebar({
  presets,
  history,
  onLoadPreset,
  onLoadHistory,
  onDeletePreset,
  onDeleteHistory,
  onSavePreset,
}: PresetsSidebarProps) {
  const [tab, setTab] = useState<"presets" | "history">("presets")
  const [newPresetName, setNewPresetName] = useState("")
  const [showSaveForm, setShowSaveForm] = useState(false)

  return (
    <div className="fixed right-0 top-0 h-screen w-80 bg-terminal-bg border-l border-terminal-border overflow-y-auto z-40">
      {/* Header */}
      <div className="sticky top-0 bg-terminal-bg border-b border-terminal-border p-4">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTab("presets")}
            className={`flex-1 px-3 py-2 rounded text-sm font-mono transition-all ${
              tab === "presets"
                ? "bg-accent text-black"
                : "bg-terminal-border text-terminal-text hover:bg-terminal-border/80"
            }`}
          >
            <Save size={16} className="inline mr-1" /> Presets
          </button>
          <button
            onClick={() => setTab("history")}
            className={`flex-1 px-3 py-2 rounded text-sm font-mono transition-all ${
              tab === "history"
                ? "bg-accent text-black"
                : "bg-terminal-border text-terminal-text hover:bg-terminal-border/80"
            }`}
          >
            <Clock size={16} className="inline mr-1" /> History
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {tab === "presets" && (
          <div className="space-y-4">
            <button
              onClick={() => setShowSaveForm(!showSaveForm)}
              className="w-full px-3 py-2 bg-accent2 text-black rounded font-medium text-sm hover:bg-opacity-90 transition-all"
            >
              + Save Current as Preset
            </button>

            {showSaveForm && (
              <div className="bg-terminal-border rounded p-3 space-y-2">
                <input
                  type="text"
                  placeholder="Preset name..."
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="w-full px-2 py-1 bg-terminal-bg border border-terminal-border rounded text-terminal-text text-sm"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (newPresetName.trim()) {
                        onSavePreset(newPresetName, {}, "", "")
                        setNewPresetName("")
                        setShowSaveForm(false)
                      }
                    }}
                    className="flex-1 px-2 py-1 bg-accent text-black rounded text-sm font-medium"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setShowSaveForm(false)}
                    className="flex-1 px-2 py-1 bg-terminal-border text-terminal-text rounded text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {presets.length === 0 ? (
                <p className="text-terminal-text opacity-50 text-sm text-center py-4">No presets saved</p>
              ) : (
                presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="border border-terminal-border rounded p-3 hover:border-accent transition-all group"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <button
                        onClick={() => onLoadPreset(preset)}
                        className="flex-1 text-left text-sm font-mono text-accent hover:text-accent2"
                      >
                        {preset.name}
                      </button>
                      <button
                        onClick={() => onDeletePreset(preset.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="text-xs text-terminal-text opacity-60">
                      {preset.protocol} • {preset.vendor}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === "history" && (
          <div className="space-y-2">
            {history.length === 0 ? (
              <p className="text-terminal-text opacity-50 text-sm text-center py-4">No history yet</p>
            ) : (
              history.map((entry) => (
                <div
                  key={entry.id}
                  className="border border-terminal-border rounded p-3 hover:border-accent transition-all group"
                >
                  <div className="flex justify-between items-start mb-1">
                    <button
                      onClick={() => onLoadHistory(entry)}
                      className="flex-1 text-left text-sm font-mono text-accent hover:text-accent2"
                    >
                      {entry.protocol}
                    </button>
                    <button
                      onClick={() => onDeleteHistory(entry.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="text-xs text-terminal-text opacity-60">
                    {entry.vendor} • {new Date(entry.timestamp).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
