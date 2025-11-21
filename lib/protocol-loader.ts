import type { Protocol } from "@/types/protocol"

const protocolCache: Map<string, Protocol> = new Map()

const protocolModules = import.meta.glob("/app/protocols/**/*.json", { eager: true })

export async function loadProtocol(path: string): Promise<Protocol> {
  if (protocolCache.has(path)) {
    return protocolCache.get(path)!
  }

  try {
    const modulePath = `/app/protocols/${path}.json`
    const module = protocolModules[modulePath] as any

    if (!module) {
      throw new Error(`Protocol not found: ${path}`)
    }

    const protocol = (module.default || module) as Protocol
    protocolCache.set(path, protocol)
    return protocol
  } catch (error) {
    console.error(`Failed to load protocol: ${path}`, error)
    throw error
  }
}

export function getAllProtocols(): Array<{
  vendor: string
  deviceType: string
  area: string
  protocol: Protocol
  path: string
}> {
  const protocols: Array<{
    vendor: string
    deviceType: string
    area: string
    protocol: Protocol
    path: string
  }> = []

  Object.entries(protocolModules).forEach(([modulePath, module]) => {
    const protocol = (module as any).default as Protocol

    const parts = modulePath.split("/").slice(3) 
    if (parts.length >= 3) {
      const deviceType = parts[0]
      const area = parts[1]
      const fileName = parts[2].replace(".json", "")

      protocols.push({
        vendor: "cisco", 
        deviceType,
        area,
        protocol,
        path: `${deviceType}/${area}/${fileName}`,
      })
    }
  })

  return protocols
}
