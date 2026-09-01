function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split(".")
  let current: unknown = obj
  for (const part of parts) {
    if (current === null || current === undefined) return undefined
    current = (current as Record<string, unknown>)[part]
  }
  return current
}

function compileTemplate(template: string) {
  return (data: Record<string, unknown>): string => {
    let result = template

    result = result.replace(/\{\{#if\s+(\w+(?:\.\w+)*)\}\}([\s\S]*?)\{\{\/if\}\}/g, (_match, condition, content) => {
      const value = getNestedValue(data, condition)
      return value ? content : ""
    })

    result = result.replace(/\{\{#each\s+(\w+(?:\.\w+)*)\}\}([\s\S]*?)\{\{\/each\}\}/g, (_match, arrayPath, content) => {
      const array = getNestedValue(data, arrayPath)
      if (!Array.isArray(array)) return ""

      return array
        .map((item, index) => {
          const itemData = {
            ...data,
            this: item,
            "..": index,
          }
          return compileTemplate(content)(itemData as Record<string, unknown>)
        })
        .join("\n")
    })

    result = result.replace(/\{\{([\w./]+)\}\}/g, (_match, path) => {
      const value = getNestedValue(data, path)
      return value !== undefined ? String(value) : _match
    })

    return result
  }
}

export function renderTemplate(template: string, data: Record<string, unknown>): string {
  return compileTemplate(template)(data)
}
