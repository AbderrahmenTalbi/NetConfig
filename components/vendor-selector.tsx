"use client"

import { motion } from "framer-motion"

interface VendorSelectorProps {
  onSelect: (vendor: string) => void
}

export function VendorSelector({ onSelect }: VendorSelectorProps) {
  const vendors = [
    { id: "cisco", name: "Cisco", color: "from-blue-500 to-blue-600" },
    { id: "huawei", name: "Huawei", color: "from-red-500 to-red-600" },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-screen gap-8"
    >
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-accent mb-2">NetConfigShell</h1>
        <p className="text-terminal-text opacity-75">Network Configuration Wizard</p>
      </div>

      <div className="grid grid-cols-2 gap-6 md:grid-cols-2">
        {vendors.map((vendor) => (
          <motion.button
            key={vendor.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(vendor.id)}
            className="p-8 border-2 border-terminal-border rounded-lg hover:border-accent transition-all group"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="text-4xl font-bold text-accent">{vendor.name}</div>
              <p className="text-terminal-text opacity-60 text-sm group-hover:opacity-100">
                Select {vendor.name} vendor
              </p>
            </div>
          </motion.button>
        ))}
      </div>

      <p className="text-terminal-text opacity-50 text-sm mt-8">Choose a vendor to begin configuring network devices</p>
    </motion.div>
  )
}
