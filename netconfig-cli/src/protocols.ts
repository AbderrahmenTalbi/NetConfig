import type { Protocol } from "./types.js"

const AREAS = [
  { id: "routing", name: "Routing" },
  { id: "interfaces", name: "Interfaces" },
  { id: "security", name: "Security" },
  { id: "switching", name: "Switching" },
] as const

const protocols: Record<string, Record<string, Record<string, Protocol[]>>> = {
  cisco: {
    router: {
      routing: [
        {
          id: "ospf",
          name: "OSPF",
          description: "Open Shortest Path First routing protocol",
          formFields: [
            { name: "process_id", type: "text", label: "OSPF Process ID", required: true },
            { name: "network", type: "text", label: "Network (CIDR)", required: true },
            { name: "area", type: "text", label: "Area", default: "0", required: true },
          ],
          template: {
            cisco: "router ospf {{process_id}}\n network {{network}} area {{area}}",
            huawei: "ospf {{process_id}}\n area {{area}}\n  network {{network}}",
          },
        },
        {
          id: "bgp",
          name: "BGP",
          description: "Border Gateway Protocol",
          formFields: [
            { name: "as_number", type: "text", label: "AS Number", required: true },
            { name: "neighbor_ip", type: "text", label: "Neighbor IP", required: true },
            { name: "remote_as", type: "text", label: "Remote AS", required: true },
          ],
          template: {
            cisco: "router bgp {{as_number}}\n neighbor {{neighbor_ip}} remote-as {{remote_as}}",
            huawei: "bgp {{as_number}}\n peer {{neighbor_ip}} as-number {{remote_as}}",
          },
        },
        {
          id: "eigrp",
          name: "EIGRP",
          description: "Enhanced Interior Gateway Routing Protocol",
          formFields: [
            { name: "as_number", type: "text", label: "AS Number", required: true },
            { name: "network", type: "text", label: "Network (CIDR)", required: true },
          ],
          template: {
            cisco: "router eigrp {{as_number}}\n network {{network}}",
            huawei: "eigrp {{as_number}}\n network {{network}}",
          },
        },
        {
          id: "static-routing",
          name: "Static Routing",
          description: "Manual static route configuration",
          formFields: [
            { name: "destination", type: "text", label: "Destination Network", required: true },
            { name: "mask", type: "text", label: "Netmask", required: true },
            { name: "next_hop", type: "text", label: "Next Hop IP", required: true },
          ],
          template: {
            cisco: "ip route {{destination}} {{mask}} {{next_hop}}",
            huawei: "ip route-static {{destination}} {{mask}} {{next_hop}}",
          },
        },
        {
          id: "ospfv3",
          name: "OSPFv3",
          description: "OSPF for IPv6",
          formFields: [
            { name: "process_id", type: "text", label: "OSPFv3 Process ID", required: true },
            { name: "ipv6_network", type: "text", label: "IPv6 Network (CIDR)", required: true },
            { name: "area", type: "text", label: "Area", default: "0", required: true },
          ],
          template: {
            cisco: "ipv6 router ospf {{process_id}}\n router-id 1.1.1.1\n default-information originate\n area {{area}} range {{ipv6_network}}",
            huawei: "ospfv3 {{process_id}}\n area {{area}}\n  network {{ipv6_network}}",
          },
        },
        {
          id: "rip",
          name: "RIP",
          description: "Routing Information Protocol",
          formFields: [
            { name: "version", type: "select", label: "RIP Version", options: ["1", "2"], required: true },
            {
              name: "networks",
              type: "list",
              label: "Networks to advertise (CIDR, one per entry)",
              required: true,
              placeholder: "e.g., 192.168.1.0/24",
            },
          ],
          template: {
            cisco: "router rip\n version {{version}}\n{{#each networks}} network {{this}}\n{{/each}}",
            huawei: "rip {{version}}\n{{#each networks}} network {{this}}\n{{/each}}",
          },
        },
        {
          id: "isis",
          name: "IS-IS",
          description: "Intermediate System to Intermediate System protocol",
          formFields: [
            { name: "process_name", type: "text", label: "IS-IS Process Name (e.g., 1)", required: true },
            {
              name: "networks",
              type: "list",
              label: "Networks to advertise (ISO format, one per entry)",
              required: true,
              placeholder: "e.g., 49.0001.1111.1111.1111.00",
            },
          ],
          template: {
            cisco: "router isis {{process_name}}\n{{#each networks}} net {{this}}\n{{/each}}",
            huawei: "isis {{process_name}}\n{{#each networks}} network {{this}}\n{{/each}}",
          },
        },
      ],
      interfaces: [
        {
          id: "interface",
          name: "Interface Configuration",
          description: "Configure router interfaces",
          formFields: [
            { name: "interface", type: "text", label: "Interface Name (e.g., GigabitEthernet0/0)", required: true },
            { name: "ip_address", type: "text", label: "IP Address with mask (e.g., 192.168.1.1 255.255.255.0)", required: true },
            { name: "description", type: "text", label: "Description", required: false },
            { name: "shutdown", type: "text", label: "Shutdown? (yes/no)", default: "no", required: false },
          ],
          template: {
            cisco: "interface {{interface}}\n ip address {{ip_address}}\n description {{description}}\n{{#if shutdown}} shutdown{{/if}}\n no shutdown",
            huawei: "interface {{interface}}\n ip address {{ip_address}}\n description {{description}}\n{{#if shutdown}} shutdown{{/if}}\n no shutdown",
          },
        },
      ],
      security: [
        {
          id: "acl",
          name: "Access Control List (Extended)",
          description: "Configure extended access control lists",
          formFields: [
            { name: "acl_name", type: "text", label: "ACL Name/Number (e.g., 100 or 'my_acl')", required: true },
            { name: "type", type: "select", label: "ACL Type", options: ["standard", "extended"], required: true },
            { name: "description", type: "text", label: "Description (optional)", required: false, placeholder: "e.g., Block private networks" },
            {
              name: "rules",
              type: "list",
              label: "ACL Rules (one per entry)",
              required: true,
              placeholder: "e.g., permit 192.168.1.0 0.0.0.255 or deny any",
            },
          ],
          template: {
            cisco: '{{#if (eq type "standard")}}access-list {{acl_name}} remark {{description}}\n{{#each rules}}access-list {{acl_name}} {{this}}\n{{/each}}{{else}}ip access-list extended {{acl_name}}\n {{#if description}}remark {{description}}\n {{/if}}{{#each rules}} {{this}}\n{{/each}}{{/if}}',
            huawei: "acl {{acl_name}}\n {{#if description}}description {{description}}\n {{/if}}{{#each rules}} {{this}}\n{{/each}}",
          },
        },
        {
          id: "firewall",
          name: "Firewall Rules",
          description: "Configure firewall policies",
          formFields: [
            { name: "policy_name", type: "text", label: "Policy Name (e.g., ALLOW_WEB)", required: true },
            { name: "zone", type: "select", label: "Zone", options: ["inside", "outside", "dmz"], required: true },
            {
              name: "rules",
              type: "list",
              label: "Rules (one per entry, format: protocol source dest action)",
              required: true,
              placeholder: "e.g., tcp 192.168.1.0/24 any permit",
            },
          ],
          template: {
            cisco: "ip access-list extended {{policy_name}}\n{{#each rules}} {{this}}\n{{/each}}",
            huawei: "security-policy {{policy_name}}\n zone {{zone}}\n{{#each rules}} {{this}}\n{{/each}}",
          },
        },
      ],
    },
    switch: {
      switching: [
        {
          id: "vlan",
          name: "VLAN Configuration",
          description: "Create and configure VLANs",
          formFields: [
            { name: "vlan_id", type: "text", label: "VLAN ID", required: true },
            { name: "vlan_name", type: "text", label: "VLAN Name", required: true },
          ],
          template: {
            cisco: "vlan {{vlan_id}}\n name {{vlan_name}}",
            huawei: "vlan {{vlan_id}}\n description {{vlan_name}}",
          },
        },
        {
          id: "stp",
          name: "STP",
          description: "Spanning Tree Protocol",
          formFields: [
            { name: "mode", type: "select", label: "STP Mode", options: ["pvst", "rapid-pvst", "mstp"], required: true },
            { name: "priority", type: "number", label: "Bridge Priority", required: true },
          ],
          template: {
            cisco: "spanning-tree mode {{mode}}\n spanning-tree priority {{priority}}",
            huawei: "stp mode {{mode}}\n stp priority {{priority}}",
          },
        },
        {
          id: "port-channel",
          name: "Port-Channel",
          description: "Link aggregation / EtherChannel",
          formFields: [
            { name: "po_number", type: "text", label: "Port-Channel Number", required: true },
            { name: "members", type: "text", label: "Member Interfaces (comma-separated)", required: true },
            { name: "mode", type: "select", label: "Channel Mode", options: ["active", "passive", "on"], required: true },
          ],
          template: {
            cisco: "interface port-channel {{po_number}}\ninterface range GigabitEthernet {{members}}\n channel-group {{po_number}} mode {{mode}}",
            huawei: "interface Eth-Trunk {{po_number}}\n mode {{mode}}\ninterface {{members}}\n eth-trunk {{po_number}}",
          },
        },
        {
          id: "mstp",
          name: "MSTP",
          description: "Multiple Spanning Tree Protocol",
          formFields: [
            { name: "region_name", type: "text", label: "MST Region Name", required: true },
            { name: "revision", type: "number", label: "Revision Number", required: true },
          ],
          template: {
            cisco: "spanning-tree mst configuration\n name {{region_name}}\n revision {{revision}}",
            huawei: "stp region {{region_name}} revision {{revision}}",
          },
        },
      ],
      security: [
        {
          id: "port-security",
          name: "Port Security",
          description: "Restrict MAC addresses per port",
          formFields: [
            { name: "interface_name", type: "text", label: "Interface Name", required: true },
            { name: "max_mac", type: "number", label: "Maximum MAC Addresses", required: true },
            { name: "violation_action", type: "select", label: "Violation Action", options: ["shutdown", "restrict", "protect"], required: true },
          ],
          template: {
            cisco: "interface {{interface_name}}\n switchport port-security\n switchport port-security maximum {{max_mac}}\n switchport port-security violation {{violation_action}}",
            huawei: "interface {{interface_name}}\n port-security enable\n port-security max-mac {{max_mac}}\n port-security action {{violation_action}}",
          },
        },
        {
          id: "mac-filter",
          name: "MAC Filtering",
          description: "Filter MAC addresses on interfaces",
          formFields: [
            { name: "interface_name", type: "text", label: "Interface Name", required: true },
            { name: "mac_addresses", type: "text", label: "Allowed MAC Addresses (comma-separated)", required: true },
          ],
          template: {
            cisco: "interface {{interface_name}}\n mac-address-table static {{mac_addresses}}",
            huawei: "interface {{interface_name}}\n mac-address static {{mac_addresses}}",
          },
        },
      ],
    },
  },
  huawei: {
    router: {
      routing: [
        {
          id: "ospf",
          name: "OSPF",
          description: "Open Shortest Path First routing protocol",
          formFields: [
            { name: "process_id", type: "text", label: "OSPF Process ID", required: true },
            { name: "network", type: "text", label: "Network (CIDR)", required: true },
            { name: "area", type: "text", label: "Area", default: "0", required: true },
          ],
          template: {
            cisco: "router ospf {{process_id}}\n network {{network}} area {{area}}",
            huawei: "ospf {{process_id}}\n area {{area}}\n  network {{network}}",
          },
        },
        {
          id: "bgp",
          name: "BGP",
          description: "Border Gateway Protocol",
          formFields: [
            { name: "as_number", type: "text", label: "AS Number", required: true },
            { name: "neighbor_ip", type: "text", label: "Neighbor IP", required: true },
            { name: "remote_as", type: "text", label: "Remote AS", required: true },
          ],
          template: {
            cisco: "router bgp {{as_number}}\n neighbor {{neighbor_ip}} remote-as {{remote_as}}",
            huawei: "bgp {{as_number}}\n peer {{neighbor_ip}} as-number {{remote_as}}",
          },
        },
        {
          id: "static-routing",
          name: "Static Routing",
          description: "Manual static route configuration",
          formFields: [
            { name: "destination", type: "text", label: "Destination Network", required: true },
            { name: "mask", type: "text", label: "Netmask", required: true },
            { name: "next_hop", type: "text", label: "Next Hop IP", required: true },
          ],
          template: {
            cisco: "ip route {{destination}} {{mask}} {{next_hop}}",
            huawei: "ip route-static {{destination}} {{mask}} {{next_hop}}",
          },
        },
        {
          id: "rip",
          name: "RIP",
          description: "Routing Information Protocol",
          formFields: [
            { name: "version", type: "select", label: "RIP Version", options: ["1", "2"], required: true },
            {
              name: "networks",
              type: "list",
              label: "Networks to advertise (CIDR, one per entry)",
              required: true,
              placeholder: "e.g., 192.168.1.0/24",
            },
          ],
          template: {
            cisco: "router rip\n version {{version}}\n{{#each networks}} network {{this}}\n{{/each}}",
            huawei: "rip {{version}}\n{{#each networks}} network {{this}}\n{{/each}}",
          },
        },
      ],
      interfaces: [
        {
          id: "interface",
          name: "Interface Configuration",
          description: "Configure router interfaces",
          formFields: [
            { name: "interface", type: "text", label: "Interface Name (e.g., GigabitEthernet0/0)", required: true },
            { name: "ip_address", type: "text", label: "IP Address with mask", required: true },
            { name: "description", type: "text", label: "Description", required: false },
          ],
          template: {
            cisco: "interface {{interface}}\n ip address {{ip_address}}\n description {{description}}",
            huawei: "interface {{interface}}\n ip address {{ip_address}}\n description {{description}}",
          },
        },
      ],
      security: [
        {
          id: "firewall",
          name: "Firewall Rules",
          description: "Configure firewall rules",
          formFields: [
            { name: "source", type: "text", label: "Source IP", required: true },
            { name: "destination", type: "text", label: "Destination IP", required: true },
            { name: "action", type: "text", label: "Action (permit/deny)", required: true },
          ],
          template: {
            cisco: "access-list 100 {{action}} ip {{source}} {{destination}}",
            huawei: "firewall source {{source}} destination {{destination}} action {{action}}",
          },
        },
      ],
    },
    switch: {
      switching: [
        {
          id: "vlan",
          name: "VLAN",
          description: "Create VLANs on the switch",
          formFields: [
            { name: "vlan_id", type: "text", label: "VLAN ID", required: true },
            { name: "name", type: "text", label: "VLAN Name", required: true },
          ],
          template: {
            cisco: "vlan {{vlan_id}}\n name {{name}}",
            huawei: "vlan {{vlan_id}}\n description {{name}}",
          },
        },
        {
          id: "stp",
          name: "STP",
          description: "Spanning Tree Protocol",
          formFields: [
            { name: "mode", type: "select", label: "STP Mode", options: ["pvst", "rapid-pvst", "mstp"], required: true },
            { name: "priority", type: "number", label: "Bridge Priority", required: true },
          ],
          template: {
            cisco: "spanning-tree mode {{mode}}\n spanning-tree priority {{priority}}",
            huawei: "stp mode {{mode}}\n stp priority {{priority}}",
          },
        },
        {
          id: "port-channel",
          name: "Port-Channel",
          description: "Link aggregation / EtherChannel",
          formFields: [
            { name: "po_number", type: "text", label: "Port-Channel Number", required: true },
            { name: "members", type: "text", label: "Member Interfaces (comma-separated)", required: true },
            { name: "mode", type: "select", label: "Channel Mode", options: ["active", "passive", "on"], required: true },
          ],
          template: {
            cisco: "interface port-channel {{po_number}}\ninterface range GigabitEthernet {{members}}\n channel-group {{po_number}} mode {{mode}}",
            huawei: "interface Eth-Trunk {{po_number}}\n mode {{mode}}\ninterface {{members}}\n eth-trunk {{po_number}}",
          },
        },
      ],
      security: [
        {
          id: "port-security",
          name: "Port Security",
          description: "Restrict MAC addresses per port",
          formFields: [
            { name: "interface_name", type: "text", label: "Interface Name", required: true },
            { name: "max_mac", type: "number", label: "Maximum MAC Addresses", required: true },
            { name: "violation_action", type: "select", label: "Violation Action", options: ["shutdown", "restrict", "protect"], required: true },
          ],
          template: {
            cisco: "interface {{interface_name}}\n switchport port-security\n switchport port-security maximum {{max_mac}}\n switchport port-security violation {{violation_action}}",
            huawei: "interface {{interface_name}}\n port-security enable\n port-security max-mac {{max_mac}}\n port-security action {{violation_action}}",
          },
        },
      ],
    },
  },
}

export function getVendors() {
  return Object.keys(protocols)
}

export function getDeviceTypes(vendor: string) {
  const devices = protocols[vendor]
  if (!devices) return []
  return Object.keys(devices)
}

export function getAreas(vendor: string, device: string) {
  const deviceProtocols = protocols[vendor]?.[device]
  if (!deviceProtocols) return []
  return AREAS.filter((a) => a.id in deviceProtocols).map((a) => a.id)
}

export function getAreaNames(vendor: string, device: string) {
  const deviceProtocols = protocols[vendor]?.[device]
  if (!deviceProtocols) return []
  return AREAS.filter((a) => a.id in deviceProtocols)
}

export function getProtocols(vendor: string, device: string, area: string): Protocol[] {
  return protocols[vendor]?.[device]?.[area] || []
}

export function getProtocolById(vendor: string, device: string, area: string, id: string): Protocol | undefined {
  return protocols[vendor]?.[device]?.[area]?.find((p) => p.id === id)
}
