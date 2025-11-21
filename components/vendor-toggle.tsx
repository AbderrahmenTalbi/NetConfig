"use client"

interface VendorToggleProps {
  vendors: string[]
  currentVendor: string
  onChange: (vendor: string) => void
}

export function VendorToggle({ vendors, currentVendor, onChange }: VendorToggleProps) {
  return (
    <div className="flex gap-2 mb-4">
      {vendors.map((vendor) => (
        <button
          key={vendor}
          onClick={() => onChange(vendor)}
          className={`px-4 py-2 rounded font-mono text-sm transition-all ${
            currentVendor === vendor
              ? "bg-accent text-black font-bold"
              : "bg-terminal-border text-terminal-text hover:bg-terminal-border/80"
          }`}
        >
          {vendor.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
