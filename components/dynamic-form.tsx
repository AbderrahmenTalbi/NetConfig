"use client"

import type { FormField, FormValues } from "@/types/protocol"
import { Trash2, Plus } from "lucide-react"

interface DynamicFormProps {
  fields: FormField[]
  values: FormValues
  onChange: (values: FormValues) => void
}

export function DynamicForm({ fields, values, onChange }: DynamicFormProps) {
  const handleFieldChange = (fieldName: string, value: any) => {
    onChange({ ...values, [fieldName]: value })
  }

  const handleListItemAdd = (fieldName: string) => {
    const current = values[fieldName] || []
    const updated = [...current, {}]
    onChange({ ...values, [fieldName]: updated })
  }

  const handleListItemRemove = (fieldName: string, index: number) => {
    const current = values[fieldName] || []
    const updated = current.filter((_: any, i: number) => i !== index)
    onChange({ ...values, [fieldName]: updated })
  }

  const handleListItemChange = (fieldName: string, index: number, itemValue: any) => {
    const current = values[fieldName] || []
    const updated = [...current]
    updated[index] = itemValue
    onChange({ ...values, [fieldName]: updated })
  }

  const renderField = (field: FormField, depth = 0) => {
    const indentClass = depth > 0 ? "ml-4" : ""

    if (field.type === "list") {
      const items = values[field.name] || []
      return (
        <div key={field.name} className={`${indentClass} mb-4`}>
          <label className="block text-sm font-medium text-accent mb-2">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <div className="space-y-2">
            {items.map((_: any, index: number) => (
              <div key={index} className="border border-terminal-border rounded p-3 bg-terminal-bg/50">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-terminal-text opacity-60">Item {index + 1}</span>
                  <button
                    onClick={() => handleListItemRemove(field.name, index)}
                    className="text-red-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="space-y-2">
                  {field.item?.map((itemField) => renderItemField(field.name, index, itemField, items[index] || {}))}
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => handleListItemAdd(field.name)}
            className="mt-2 px-3 py-2 bg-accent2 text-black rounded text-sm font-medium hover:bg-opacity-90 transition-all flex items-center gap-2"
          >
            <Plus size={16} /> Add {field.label}
          </button>
        </div>
      )
    }

    if (field.type === "boolean") {
      return (
        <div key={field.name} className={`${indentClass} mb-4 flex items-center gap-2`}>
          <input
            type="checkbox"
            id={field.name}
            checked={values[field.name] || false}
            onChange={(e) => handleFieldChange(field.name, e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor={field.name} className="text-sm font-medium text-terminal-text">
            {field.label}
          </label>
        </div>
      )
    }

    if (field.type === "select") {
      return (
        <div key={field.name} className={`${indentClass} mb-4`}>
          <label htmlFor={field.name} className="block text-sm font-medium text-accent mb-2">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <select
            id={field.name}
            value={values[field.name] || ""}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            className="w-full px-3 py-2 bg-terminal-bg border border-terminal-border rounded text-terminal-text focus:outline-none focus:border-accent"
          >
            <option value="">Select an option</option>
            {field.options?.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      )
    }

    return (
      <div key={field.name} className={`${indentClass} mb-4`}>
        <label htmlFor={field.name} className="block text-sm font-medium text-accent mb-2">
          {field.label}
          {field.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        <input
          id={field.name}
          type={field.type}
          value={values[field.name] || ""}
          onChange={(e) => handleFieldChange(field.name, e.target.value)}
          placeholder={field.placeholder}
          className="w-full px-3 py-2 bg-terminal-bg border border-terminal-border rounded text-terminal-text placeholder-terminal-text/40 focus:outline-none focus:border-accent"
        />
      </div>
    )
  }

  const renderItemField = (fieldName: string, index: number, field: FormField, itemValue: any) => {
    return (
      <div key={field.name} className="mb-2">
        <label className="block text-xs font-medium text-accent mb-1">
          {field.label}
          {field.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        <input
          type={field.type}
          value={itemValue[field.name] || ""}
          onChange={(e) =>
            handleListItemChange(fieldName, index, {
              ...itemValue,
              [field.name]: e.target.value,
            })
          }
          placeholder={field.placeholder}
          className="w-full px-2 py-1 bg-terminal-bg/50 border border-terminal-border rounded text-terminal-text text-sm placeholder-terminal-text/30 focus:outline-none focus:border-accent"
        />
      </div>
    )
  }

  return <div className="space-y-1">{fields.map((field) => renderField(field))}</div>
}
