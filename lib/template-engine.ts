export function renderTemplate(template: string, data: Record<string, any>): string {
  return compileTemplate(template)(data)
}

function compileTemplate(template: string) {
  return (data: Record<string, any>) => {
    let result = template

    result = result.replace(/\{\{#if\s+(\w+(?:\.\w+)*)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, condition, content) => {
      const value = getNestedValue(data, condition)
      return value ? content : ""
    })

    result = result.replace(/\{\{#each\s+(\w+(?:\.\w+)*)\}\}([\s\S]*?)\{\{\/each\}\}/g, (match, arrayPath, content) => {
      const array = getNestedValue(data, arrayPath)
      if (!Array.isArray(array)) return ""

      return array
        .map((item, index) => {
          const itemData = {
            ...data,
            this: item,
            "..": index,
          }
          return compileTemplate(content)(itemData)
        })
        .join("\n")
    })

    result = result.replace(/\{\{([\w./]+)\}\}/g, (match, path) => {
      const value = getNestedValue(data, path)
      return value !== undefined ? String(value) : match
    })

    return result
  }
}

function getNestedValue(obj: Record<string, any>, path: string): any {
  const parts = path.split(".")
  let current = obj

  for (const part of parts) {
    if (current === null || current === undefined) return undefined
    current = current[part]
  }

  return current
}
