"use client"

import { Copy, Download } from "lucide-react"
import { useState, useRef, useEffect } from "react"

interface TerminalPanelProps {
  output: string
  onCopy?: () => void
  onDownload?: () => void
}

export function TerminalPanel({ output, onCopy, onDownload }: TerminalPanelProps) {
  const [copied, setCopied] = useState(false)
  const [displayedOutput, setDisplayedOutput] = useState("")
  const outputRef = useRef<HTMLDivElement>(null)

  // Typing effect simulation
  useEffect(() => {
    if (!output) {
      setDisplayedOutput("")
      return
    }

    let index = 0
    const interval = setInterval(() => {
      if (index < output.length) {
        setDisplayedOutput(output.slice(0, index + 1))
        index++
      } else {
        clearInterval(interval)
      }
    }, 5)

    return () => clearInterval(interval)
  }, [output])

  // Auto-scroll to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [displayedOutput])

  const handleCopy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    onCopy?.()
  }

  const handleDownload = () => {
    const element = document.createElement("a")
    element.setAttribute("href", `data:text/plain;charset=utf-8,${encodeURIComponent(output)}`)
    element.setAttribute("download", "config.txt")
    element.style.display = "none"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
    onDownload?.()
  }

  return (
    <div className="flex flex-col h-full bg-terminal-bg border border-terminal-border rounded-lg overflow-hidden">
      {/* Header with controls */}
      <div className="flex items-center justify-between p-4 border-b border-terminal-border">
        <div className="flex items-center gap-2">
          <div className="size-3 rounded-full bg-red-500"></div>
          <div className="size-3 rounded-full bg-yellow-500"></div>
          <div className="size-3 rounded-full bg-accent"></div>
        </div>
        <span className="text-xs font-mono text-terminal-text opacity-50">GENERATED CONFIG</span>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="p-2 hover:bg-terminal-border rounded transition-colors"
            title="Copy to clipboard"
          >
            <Copy size={16} className={copied ? "text-accent" : "text-terminal-text"} />
          </button>
          <button
            onClick={handleDownload}
            className="p-2 hover:bg-terminal-border rounded transition-colors"
            title="Download as .txt"
          >
            <Download size={16} className="text-terminal-text" />
          </button>
        </div>
      </div>

      {/* Output area */}
      <div
        ref={outputRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-sm text-terminal-text whitespace-pre-wrap break-words"
      >
        {displayedOutput || <span className="text-terminal-text opacity-40">Config will appear here...</span>}
      </div>

      {/* Status bar */}
      <div className="px-4 py-2 border-t border-terminal-border bg-terminal-bg/50 text-xs text-terminal-text opacity-60 font-mono">
        {output.length > 0 ? `${output.split("\n").length} lines` : "Ready"}
      </div>
    </div>
  )
}
