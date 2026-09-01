export interface FormField {
  name: string
  type: "text" | "number" | "boolean" | "select" | "list"
  label: string
  placeholder?: string
  required?: boolean
  default?: string | number | boolean
  options?: string[]
  item?: FormField[]
}

export interface Protocol {
  id: string
  name: string
  description?: string
  formFields: FormField[]
  template: {
    cisco: string
    huawei: string
  }
}

export interface DeviceSelection {
  vendor: string
  device: string
  area: string
  protocol: Protocol
  values: Record<string, unknown>
}
