"use client"

import { ChevronRight } from "lucide-react"

interface BreadcrumbsProps {
  path: string[]
  onNavigate: (depth: number) => void
}

export function Breadcrumbs({ path, onNavigate }: BreadcrumbsProps) {
  return (
    <div className="flex items-center gap-2 text-sm font-mono mb-4 flex-wrap">
      {path.map((segment, index) => (
        <div key={index} className="flex items-center gap-2">
          <button onClick={() => onNavigate(index)} className="text-accent hover:text-accent2 transition-colors">
            {segment}
          </button>
          {index < path.length - 1 && <ChevronRight size={16} className="text-terminal-border" />}
        </div>
      ))}
    </div>
  )
}
