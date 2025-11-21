export interface FormField {
  name: string
  type: "text" | "number" | "boolean" | "select" | "list"
  label: string
  placeholder?: string
  required?: boolean
  default?: string | number | boolean
  options?: string[]
  item?: FormField[]
  validation?: string
}

export interface Protocol {
  id: string
  name: string
  area: string
  deviceTypes: string[]
  description?: string
  formFields: FormField[]
  template: {
    cisco?: string
    huawei?: string
  }
  examples?: Array<{
    name: string
    values: Record<string, any>
  }>
}

export interface FormValues {
  [key: string]: any
}

export interface Preset {
  id: string
  name: string
  protocol: string
  vendor: string
  values: FormValues
  createdAt: number
}

export interface HistoryEntry {
  id: string
  protocol: string
  vendor: string
  values: FormValues
  output: string
  timestamp: number
}
