#!/usr/bin/env node

import { Command } from "commander"
import chalk from "chalk"
import { getVendors, getDeviceTypes, getAreas, getProtocols, getProtocolById } from "./protocols.js"
import { renderTemplate } from "./template-engine.js"
import { runInteractiveWizard } from "./wizard.js"
import type { Protocol } from "./types.js"

const program = new Command()

program
  .name("netconfig")
  .description("Network Configuration Wizard CLI - Generate vendor-specific network device configurations")
  .version("1.0.0")

program
  .command("generate")
  .description("Generate a network configuration (non-interactive mode)")
  .requiredOption("--vendor <vendor>", "Vendor (cisco, huawei)")
  .requiredOption("--device <device>", "Device type (router, switch)")
  .requiredOption("--area <area>", "Configuration area (routing, interfaces, security, switching)")
  .requiredOption("--protocol <protocol>", "Protocol ID (e.g., ospf, bgp, vlan)")
  .option("--values <values>", "Form values as JSON string (e.g., '{\"process_id\":\"1\",\"network\":\"10.0.0.0/8\"}')")
  .option("--list", "List available vendors, devices, areas, or protocols")
  .action(async (options) => {
    try {
      const protocol = getProtocolById(options.vendor, options.device, options.area, options.protocol)
      if (!protocol) {
        console.error(chalk.red(`Protocol "${options.protocol}" not found for ${options.vendor}/${options.device}/${options.area}`))
        console.error(chalk.yellow("\nAvailable protocols:"))
        const protocols = getProtocols(options.vendor, options.device, options.area)
        protocols.forEach((p: Protocol) => console.error(`  - ${p.id} (${p.name})`))
        process.exit(1)
      }

      let values: Record<string, unknown> = {}
      if (options.values) {
        try {
          values = JSON.parse(options.values)
        } catch {
          console.error(chalk.red("Invalid JSON in --values. Use proper JSON format."))
          process.exit(1)
        }
      }

      const template = protocol.template[options.vendor as keyof typeof protocol.template]
      const output = renderTemplate(template, values)

      console.log(output)
    } catch (error) {
      console.error(chalk.red("Error:"), error instanceof Error ? error.message : error)
      process.exit(1)
    }
  })

program
  .command("list")
  .description("List available options")
  .option("--vendor <vendor>", "Filter by vendor")
  .option("--device <device>", "Filter by device type")
  .option("--area <area>", "Filter by area")
  .action((options) => {
    if (!options.vendor) {
      console.log("Available vendors:")
      getVendors().forEach((v) => console.log(`  - ${v}`))
      return
    }

    if (!options.device) {
      console.log(`Available device types for ${options.vendor}:`)
      getDeviceTypes(options.vendor).forEach((d) => console.log(`  - ${d}`))
      return
    }

    if (!options.area) {
      console.log(`Available areas for ${options.vendor}/${options.device}:`)
      const areas = getAreas(options.vendor, options.device)
      areas.forEach((a) => console.log(`  - ${a}`))
      return
    }

    console.log(`Available protocols for ${options.vendor}/${options.device}/${options.area}:`)
    const protocols = getProtocols(options.vendor, options.device, options.area)
    protocols.forEach((p: Protocol) => {
      console.log(`  - ${p.id}`)
      console.log(`    Name: ${p.name}`)
      if (p.description) console.log(`    Description: ${p.description}`)
      console.log(`    Fields: ${p.formFields.map((f) => f.name).join(", ")}`)
      console.log()
    })
  })

program
  .command("wizard")
  .description("Launch interactive configuration wizard")
  .action(async () => {
    await runInteractiveWizard()
  })

program
  .command("interactive", { isDefault: true, hidden: true })
  .description("Launch interactive configuration wizard (default)")
  .action(async () => {
    await runInteractiveWizard()
  })

if (process.argv.length <= 2) {
  runInteractiveWizard().catch((error) => {
    console.error(chalk.red("Error:"), error instanceof Error ? error.message : error)
    process.exit(1)
  })
} else {
  program.parse()
}
