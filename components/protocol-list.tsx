"use client"

import type { Protocol } from "@/types/protocol"
import { Search } from "lucide-react"
import { useState, useMemo } from "react"

interface ProtocolListProps {
  protocols: Protocol[]
  onSelect: (protocol: Protocol) => void
  selectedId?: string
}

export function ProtocolList({ protocols, onSelect, selectedId }: ProtocolListProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filtered = useMemo(() => {
    return protocols.filter(
      (p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [protocols, searchTerm])

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-text opacity-40" />
        <input
          type="text"
          placeholder="Search protocols..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-3 py-2 bg-terminal-bg border border-terminal-border rounded text-terminal-text placeholder-terminal-text/40 focus:outline-none focus:border-accent"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {filtered.length === 0 ? (
          <p className="text-terminal-text opacity-50 text-sm text-center py-8">No protocols found</p>
        ) : (
          filtered.map((protocol) => (
            <button
              key={protocol.id}
              onClick={() => onSelect(protocol)}
              className={`w-full text-left px-3 py-2 rounded transition-all border ${
                selectedId === protocol.id
                  ? "bg-accent/20 border-accent text-accent"
                  : "border-terminal-border hover:border-accent/50 text-terminal-text hover:bg-terminal-bg/50"
              }`}
            >
              <div className="font-medium text-sm">{protocol.name}</div>
              <div className="text-xs opacity-60 line-clamp-1">{protocol.description || "No description"}</div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
