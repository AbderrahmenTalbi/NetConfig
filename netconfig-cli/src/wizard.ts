import enquirer from "enquirer"
import chalk from "chalk"
import { getVendors, getDeviceTypes, getAreaNames, getProtocols } from "./protocols.js"
import { renderTemplate } from "./template-engine.js"
import type { Protocol, FormField } from "./types.js"

const { Select, Input } = enquirer as any

function makeSelect(opts: any) {
  return new Select({
    ...opts,
    result() { return this.selected.value; },
  }).run()
}

function fieldTypeToPrompt(field: FormField, vendor: string) {
  const label = `${field.label}${field.required ? chalk.red(" *") : ""}`

  switch (field.type) {
    case "select":
      return {
        type: "select",
        name: field.name,
        message: label,
        choices: field.options!.map((o) => ({ name: o, value: o })),
        required: field.required,
      }

    case "number":
      return {
        type: "input",
        name: field.name,
        message: label,
        required: field.required,
        validate: (v: any) => {
          if (field.required && (v === undefined || v === null || v === "")) return "This field is required"
          if (v && isNaN(Number(v))) return "Must be a number"
          return true
        },
      }

    case "boolean":
      return {
        type: "confirm",
        name: field.name,
        message: label,
        initial: field.default === true || field.default === "yes" || field.default === "y",
      }

    case "list":
      return {
        type: "input",
        name: field.name,
        message: label,
        required: field.required,
        ...(field.placeholder ? { hint: field.placeholder } : {}),
      }

    default:
      return {
        type: "input",
        name: field.name,
        message: label,
        required: field.required,
        ...(field.placeholder ? { hint: field.placeholder } : {}),
        validate: (v: any) => {
          if (field.required && (!v || v.trim() === "")) return "This field is required"
          return true
        },
      }
  }
}

export async function runInteractiveWizard(): Promise<void> {
  console.log(chalk.cyan.bold("\n  ╔══════════════════════════════════════════╗"))
  console.log(chalk.cyan.bold("  ║       NetConfig CLI - Network Config    ║"))
  console.log(chalk.cyan.bold("  ║       Generate vendor-specific configs  ║"))
  console.log(chalk.cyan.bold("  ╚══════════════════════════════════════════╝"))
  console.log()

  const vendors = getVendors()

  const vendor = await makeSelect({
    name: "vendor",
    message: "Select vendor:",
    choices: vendors.map((v) => ({ name: v === "cisco" ? "Cisco" : "Huawei", value: v })),
  })

  const devices = getDeviceTypes(vendor)

  const device = await makeSelect({
    name: "device",
    message: "Select device type:",
    choices: devices.map((d) => ({ name: d.charAt(0).toUpperCase() + d.slice(1), value: d })),
  })

  const areas = getAreaNames(vendor, device)

  const area = await makeSelect({
    name: "area",
    message: "Select configuration area:",
    choices: areas.map((a) => ({ name: a.name, value: a.id })),
  })

  const protocols = getProtocols(vendor, device, area)

  const protocol = await makeSelect({
    name: "protocol",
    message: "Select protocol:",
    choices: protocols.map((p: Protocol) => ({
      name: p.name,
      value: p.id,
    })),
  })

  const selectedProtocol = protocols.find((p: Protocol) => p.id === protocol)!

  console.log(chalk.green(`\n  ✓ Selected: ${selectedProtocol.name}`))
  if (selectedProtocol.description) {
    console.log(chalk.dim(`  ${selectedProtocol.description}`))
  }
  console.log()

  const values: Record<string, unknown> = {}

  if (selectedProtocol.formFields.length > 0) {
    console.log(chalk.yellow("  Enter configuration details:\n"))

    for (const field of selectedProtocol.formFields) {
      const promptConfig = fieldTypeToPrompt(field, vendor)
      let answer: unknown

      if (field.type === "list") {
        const items: string[] = []
        console.log(chalk.cyan(`  ${field.label}:`))
        if (field.placeholder) console.log(chalk.dim(`  (${field.placeholder})`))
        console.log(chalk.dim("  (Enter values one at a time, leave empty and press Enter to finish)"))
        console.log()

        let addMore = true
        while (addMore) {
          const item = await new Input({
            name: "item",
            message: `  Item ${items.length + 1} (or empty to finish):`,
          }).run()

          if (item && item.trim() !== "") {
            items.push(item.trim())
            console.log(chalk.green(`  ✓ Added: ${item.trim()}`))
          } else if (items.length === 0 && field.required) {
            console.log(chalk.red("  ✗ At least one value is required"))
          } else {
            addMore = false
          }
        }
        answer = items
      } else {
        answer = await new (getPromptClass(field.type))({
          ...promptConfig,
          name: field.name,
        }).run()
      }

      values[field.name] = answer
    }

    console.log()
  }

  const template = selectedProtocol.template[vendor as keyof typeof selectedProtocol.template]
  const output = renderTemplate(template, values)

  console.log(chalk.cyan("  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"))
  console.log(chalk.white.bold("  Generated Configuration:"))
  console.log(chalk.cyan("  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"))
  console.log()
  output.split("\n").forEach((line) => console.log(chalk.green(`  ${line}`)))
  console.log()
  console.log(chalk.cyan("  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"))

  console.log(`\n  ${chalk.dim("Path:")} ${vendor}/${device}/${area}/${selectedProtocol.id}`)
  console.log()
}

function getPromptClass(type: string): any {
  switch (type) {
    case "select": return Select
    default: return Input
  }
}
