"use client"

import type { FormValues } from "@/types/protocol"
import { X } from "lucide-react"
import { useState } from "react"

interface PresetsModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (name: string, values: FormValues, protocol: string, vendor: string) => void
  protocol?: string
  vendor?: string
}

export function PresetsModal({ isOpen, onClose, onSave, protocol = "", vendor = "" }: PresetsModalProps) {
  const [name, setName] = useState("")

  if (!isOpen) return null

  const handleSave = () => {
    if (name.trim()) {
      onSave(name, {}, protocol, vendor)
      setName("")
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-terminal-bg border border-terminal-border rounded-lg p-6 w-full max-w-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-accent">Save as Preset</h2>
          <button onClick={onClose} className="text-terminal-text hover:text-accent">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-accent mb-2">Preset Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., OSPF Area 0 Config"
              className="w-full px-3 py-2 bg-terminal-bg border border-terminal-border rounded text-terminal-text focus:outline-none focus:border-accent"
              autoFocus
            />
          </div>

          {protocol && (
            <div className="text-sm text-terminal-text opacity-60">
              Protocol: <span className="text-accent">{protocol}</span>
              {vendor && (
                <>
                  {" • "}
                  Vendor: <span className="text-accent">{vendor}</span>
                </>
              )}
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2 bg-accent text-black rounded font-medium hover:bg-opacity-90 transition-all"
            >
              Save Preset
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-terminal-border text-terminal-text rounded font-medium hover:bg-opacity-80 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
