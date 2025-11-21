export const VENDORS = [
  { id: "cisco", name: "Cisco" },
  { id: "huawei", name: "Huawei" },
]

export const DEVICE_TYPES = [
  { id: "router", name: "Router" },
  { id: "switch", name: "Switch" },
]

export const AREAS = [
  { id: "routing", name: "Routing" },
  { id: "interfaces", name: "Interfaces" },
  { id: "security", name: "Security" },
  { id: "switching", name: "Switching" },
]

export const protocols: Record<string, Record<string, Record<string, any>>> = {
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
            cisco: `router ospf {{process_id}}
 network {{network}} area {{area}}`,
            huawei: `ospf {{process_id}}
 area {{area}}
  network {{network}}`,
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
            cisco: `router bgp {{as_number}}
 neighbor {{neighbor_ip}} remote-as {{remote_as}}`,
            huawei: `bgp {{as_number}}
 peer {{neighbor_ip}} as-number {{remote_as}}`,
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
            cisco: `router eigrp {{as_number}}
 network {{network}}`,
            huawei: `eigrp {{as_number}}
 network {{network}}`,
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
            cisco: `ip route {{destination}} {{mask}} {{next_hop}}`,
            huawei: `ip route-static {{destination}} {{mask}} {{next_hop}}`,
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
            cisco: `ipv6 router ospf {{process_id}}
 router-id 1.1.1.1
 default-information originate
 area {{area}} range {{ipv6_network}}`,
            huawei: `ospfv3 {{process_id}}
 area {{area}}
  network {{ipv6_network}}`,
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
              label: "Networks to advertise (CIDR, one per entry, press Enter with empty to finish)",
              required: true,
              placeholder: "e.g., 192.168.1.0/24",
            },
          ],
          template: {
            cisco: `router rip
 version {{version}}
{{#each networks}} network {{this}}
{{/each}}`,
            huawei: `rip {{version}}
{{#each networks}} network {{this}}
{{/each}}`,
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
            cisco: `router isis {{process_name}}
{{#each networks}} net {{this}}
{{/each}}`,
            huawei: `isis {{process_name}}
{{#each networks}} network {{this}}
{{/each}}`,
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
            {
              name: "ip_address",
              type: "text",
              label: "IP Address with mask (e.g., 192.168.1.1 255.255.255.0)",
              required: true,
            },
            { name: "description", type: "text", label: "Description", required: false },
            { name: "shutdown", type: "text", label: "Shutdown? (yes/no)", default: "no", required: false },
          ],
          template: {
            cisco: `interface {{interface}}
 ip address {{ip_address}}
 description {{description}}
{{#if shutdown}} shutdown{{/if}}
 no shutdown`,
            huawei: `interface {{interface}}
 ip address {{ip_address}}
 description {{description}}
{{#if shutdown}} shutdown{{/if}}
 no shutdown`,
          },
        },
      ],
      security: [
        {
          id: "acl",
          name: "Access Control List",
          description: "Configure access control lists",
          formFields: [
            { name: "acl_number", type: "text", label: "ACL Number (1-99)", required: true },
            { name: "action", type: "text", label: "Action (permit/deny)", required: true },
            { name: "source", type: "text", label: "Source IP or any", required: true },
          ],
          template: {
            cisco: `access-list {{acl_number}} {{action}} {{source}}`,
            huawei: `acl {{acl_number}}
 rule permit source {{source}}`,
          },
        },
        {
          id: "nat",
          name: "Network Address Translation",
          description: "Configure NAT",
          formFields: [
            { name: "inside_local", type: "text", label: "Inside Local IP", required: true },
            { name: "inside_global", type: "text", label: "Inside Global IP", required: true },
          ],
          template: {
            cisco: `ip nat inside source static {{inside_local}} {{inside_global}}`,
            huawei: `nat static {{inside_local}} {{inside_global}}`,
          },
        },
        {
          id: "acl",
          name: "Access Control List",
          description: "Configure access control lists",
          formFields: [
            {
              name: "acl_name",
              type: "text",
              label: "ACL Name/Number (e.g., 100 for standard, 'my_acl' for named)",
              required: true,
            },
            { name: "type", type: "select", label: "ACL Type", options: ["standard", "extended"], required: true },
            {
              name: "description",
              type: "text",
              label: "Description (optional - press Enter to skip)",
              required: false,
              placeholder: "e.g., Block private networks",
            },
            {
              name: "rules",
              type: "list",
              label: "ACL Rules (one per entry)",
              required: true,
              placeholder: "e.g., permit 192.168.1.0 0.0.0.255 or deny any",
            },
          ],
          template: {
            cisco: `{{#if (eq type "standard")}}access-list {{acl_name}} remark {{description}}
{{#each rules}}access-list {{acl_name}} {{this}}
{{/each}}{{else}}ip access-list extended {{acl_name}}
 {{#if description}}remark {{description}}
 {{/if}}{{#each rules}} {{this}}
{{/each}}{{/if}}`,
            huawei: `acl {{acl_name}}
 {{#if description}}description {{description}}
 {{/if}}{{#each rules}} {{this}}
{{/each}}`,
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
            cisco: `ip access-list extended {{policy_name}}
 {{#each rules}} {{this}}
{{/each}}`,
            huawei: `security-policy {{policy_name}}
 zone {{zone}}
 {{#each rules}} {{this}}
{{/each}}`,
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
            cisco: `vlan {{vlan_id}}
 name {{vlan_name}}`,
            huawei: `vlan {{vlan_id}}
 description {{vlan_name}}`,
          },
        },
        {
          id: "stp",
          name: "Spanning Tree Protocol",
          description: "Configure STP",
          formFields: [{ name: "priority", type: "text", label: "Bridge Priority", required: true }],
          template: {
            cisco: `spanning-tree vlan 1 priority {{priority}}`,
            huawei: `stp priority {{priority}}`,
          },
        },
        {
          id: "port-channel",
          name: "Port Channel",
          description: "Configure EtherChannel/LAG",
          formFields: [
            { name: "channel_group", type: "text", label: "Channel Group Number", required: true },
            { name: "ports", type: "text", label: "Ports (e.g., 1-4)", required: true },
          ],
          template: {
            cisco: `interface range GigabitEthernet0/{{ports}}
 channel-group {{channel_group}} mode active`,
            huawei: `interface Eth-Trunk {{channel_group}}`,
          },
        },
        {
          id: "pvst",
          name: "PVST+",
          description: "Per VLAN Spanning Tree",
          formFields: [],
          template: {
            cisco: `spanning-tree mode pvst`,
            huawei: `stp mode pvst`,
          },
        },
        {
          id: "rstp",
          name: "RSTP",
          description: "Rapid Spanning Tree Protocol",
          formFields: [{ name: "priority", type: "number", label: "Bridge Priority", required: true }],
          template: {
            cisco: `spanning-tree mode rapid-pvst
spanning-tree priority {{priority}}`,
            huawei: `stp mode rstp
stp priority {{priority}}`,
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
            cisco: `spanning-tree mst configuration
 name {{region_name}}
 revision {{revision}}`,
            huawei: `stp region {{region_name}} revision {{revision}}`,
          },
        },
        {
          id: "stp",
          name: "STP",
          description: "Spanning Tree Protocol",
          formFields: [
            {
              name: "mode",
              type: "select",
              label: "STP Mode",
              options: ["pvst", "rapid-pvst", "mstp"],
              required: true,
            },
            { name: "priority", type: "number", label: "Bridge Priority", required: true },
          ],
          template: {
            cisco: `spanning-tree mode {{mode}}
spanning-tree priority {{priority}}`,
            huawei: `stp mode {{mode}}
stp priority {{priority}}`,
          },
        },
        {
          id: "port-channel",
          name: "Port-Channel",
          description: "Link aggregation / EtherChannel",
          formFields: [
            { name: "po_number", type: "text", label: "Port-Channel Number", required: true },
            { name: "members", type: "text", label: "Member Interfaces (comma-separated)", required: true },
            {
              name: "mode",
              type: "select",
              label: "Channel Mode",
              options: ["active", "passive", "on"],
              required: true,
            },
          ],
          template: {
            cisco: `interface port-channel {{po_number}}
interface range GigabitEthernet {{members}}
 channel-group {{po_number}} mode {{mode}}`,
            huawei: `interface Eth-Trunk {{po_number}}
 mode {{mode}}
interface {{members}}
 eth-trunk {{po_number}}`,
          },
        },
      ],
      security: [
        {
          id: "port-security",
          name: "Port Security",
          description: "Restrict MAC addresses per port",
          formFields: [
            { name: "interface", type: "text", label: "Interface", required: true },
            { name: "max_mac", type: "text", label: "Max MAC Addresses", required: true },
          ],
          template: {
            cisco: `interface {{interface}}
 switchport port-security maximum {{max_mac}}`,
            huawei: `interface {{interface}}
 port-security enable`,
          },
        },
        {
          id: "nat",
          name: "Network Address Translation",
          description: "Configure NAT",
          formFields: [
            { name: "inside_local", type: "text", label: "Inside Local IP", required: true },
            { name: "inside_global", type: "text", label: "Inside Global IP", required: true },
          ],
          template: {
            cisco: `ip nat inside source static {{inside_local}} {{inside_global}}`,
            huawei: `nat static {{inside_local}} {{inside_global}}`,
          },
        },
        {
          id: "port-security",
          name: "Port Security",
          description: "Restrict MAC addresses per port",
          formFields: [
            { name: "interface_name", type: "text", label: "Interface Name", required: true },
            { name: "max_mac", type: "number", label: "Maximum MAC Addresses", required: true },
            {
              name: "violation_action",
              type: "select",
              label: "Violation Action",
              options: ["shutdown", "restrict", "protect"],
              required: true,
            },
          ],
          template: {
            cisco: `interface {{interface_name}}
 switchport port-security
 switchport port-security maximum {{max_mac}}
 switchport port-security violation {{violation_action}}`,
            huawei: `interface {{interface_name}}
 port-security enable
 port-security max-mac {{max_mac}}
 port-security action {{violation_action}}`,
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
            cisco: `interface {{interface_name}}
 mac-address-table static {{mac_addresses}}`,
            huawei: `interface {{interface_name}}
 mac-address static {{mac_addresses}}`,
          },
        },
        {
          id: "storm-control",
          name: "Storm Control",
          description: "Control traffic storms on switch ports",
          formFields: [
            { name: "interface_name", type: "text", label: "Interface Name", required: true },
            {
              name: "type",
              type: "select",
              label: "Traffic Type",
              options: ["broadcast", "multicast", "unknown-unicast"],
              required: true,
            },
            { name: "level", type: "text", label: "Threshold (percentage or rate)", required: true },
          ],
          template: {
            cisco: `interface {{interface_name}}
 storm-control {{type}} level {{level}}`,
            huawei: `interface {{interface_name}}
 storm-control {{type}} {{level}}`,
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
            cisco: `router ospf {{process_id}}
 network {{network}} area {{area}}`,
            huawei: `ospf {{process_id}}
 area {{area}}
  network {{network}}`,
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
            cisco: `router bgp {{as_number}}
 neighbor {{neighbor_ip}} remote-as {{remote_as}}`,
            huawei: `bgp {{as_number}}
 peer {{neighbor_ip}} as-number {{remote_as}}`,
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
            cisco: `router eigrp {{as_number}}
 network {{network}}`,
            huawei: `eigrp {{as_number}}
 network {{network}}`,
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
            cisco: `ipv6 router ospf {{process_id}}
 router-id 1.1.1.1
 default-information originate
 area {{area}} range {{ipv6_network}}`,
            huawei: `ospfv3 {{process_id}}
 area {{area}}
  network {{ipv6_network}}`,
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
              label: "Networks to advertise (CIDR, one per entry, press Enter with empty to finish)",
              required: true,
              placeholder: "e.g., 192.168.1.0/24",
            },
          ],
          template: {
            cisco: `router rip
 version {{version}}
{{#each networks}} network {{this}}
{{/each}}`,
            huawei: `rip {{version}}
{{#each networks}} network {{this}}
{{/each}}`,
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
            cisco: `router isis {{process_name}}
{{#each networks}} net {{this}}
{{/each}}`,
            huawei: `isis {{process_name}}
{{#each networks}} network {{this}}
{{/each}}`,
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
            cisco: `interface {{interface}}
 ip address {{ip_address}}
 description {{description}}`,
            huawei: `interface {{interface}}
 ip address {{ip_address}}
 description {{description}}`,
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
            cisco: `access-list 100 {{action}} ip {{source}} {{destination}}`,
            huawei: `firewall source {{source}} destination {{destination}} action {{action}}`,
          },
        },
        {
          id: "port-security",
          name: "Port Security",
          description: "Restrict MAC addresses per port",
          formFields: [
            { name: "interface_name", type: "text", label: "Interface Name", required: true },
            { name: "max_mac", type: "number", label: "Maximum MAC Addresses", required: true },
            {
              name: "violation_action",
              type: "select",
              label: "Violation Action",
              options: ["shutdown", "restrict", "protect"],
              required: true,
            },
          ],
          template: {
            cisco: `interface {{interface_name}}
 switchport port-security
 switchport port-security maximum {{max_mac}}
 switchport port-security violation {{violation_action}}`,
            huawei: `interface {{interface_name}}
 port-security enable
 port-security max-mac {{max_mac}}
 port-security action {{violation_action}}`,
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
            cisco: `interface {{interface_name}}
 mac-address-table static {{mac_addresses}}`,
            huawei: `interface {{interface_name}}
 mac-address static {{mac_addresses}}`,
          },
        },
        {
          id: "storm-control",
          name: "Storm Control",
          description: "Control traffic storms on switch ports",
          formFields: [
            { name: "interface_name", type: "text", label: "Interface Name", required: true },
            {
              name: "type",
              type: "select",
              label: "Traffic Type",
              options: ["broadcast", "multicast", "unknown-unicast"],
              required: true,
            },
            { name: "level", type: "text", label: "Threshold (percentage or rate)", required: true },
          ],
          template: {
            cisco: `interface {{interface_name}}
 storm-control {{type}} level {{level}}`,
            huawei: `interface {{interface_name}}
 storm-control {{type}} {{level}}`,
          },
        },
        {
          id: "acl",
          name: "Access Control List",
          description: "Configure access control lists",
          formFields: [
            {
              name: "acl_name",
              type: "text",
              label: "ACL Name/Number (e.g., 100 for standard, 'my_acl' for named)",
              required: true,
            },
            { name: "type", type: "select", label: "ACL Type", options: ["standard", "extended"], required: true },
            {
              name: "description",
              type: "text",
              label: "Description (optional - press Enter to skip)",
              required: false,
              placeholder: "e.g., Block private networks",
            },
            {
              name: "rules",
              type: "list",
              label: "ACL Rules (one per entry)",
              required: true,
              placeholder: "e.g., permit 192.168.1.0 0.0.0.255 or deny any",
            },
          ],
          template: {
            cisco: `{{#if (eq type "standard")}}access-list {{acl_name}} remark {{description}}
{{#each rules}}access-list {{acl_name}} {{this}}
{{/each}}{{else}}ip access-list extended {{acl_name}}
 {{#if description}}remark {{description}}
 {{/if}}{{#each rules}} {{this}}
{{/each}}{{/if}}`,
            huawei: `acl {{acl_name}}
 {{#if description}}description {{description}}
 {{/if}}{{#each rules}} {{this}}
{{/each}}`,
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
            cisco: `ip access-list extended {{policy_name}}
 {{#each rules}} {{this}}
{{/each}}`,
            huawei: `security-policy {{policy_name}}
 zone {{zone}}
 {{#each rules}} {{this}}
{{/each}}`,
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
            cisco: `vlan {{vlan_id}}
 name {{name}}`,
            huawei: `vlan {{vlan_id}}
 description {{name}}`,
          },
        },
        {
          id: "pvst",
          name: "PVST+",
          description: "Per VLAN Spanning Tree",
          formFields: [],
          template: {
            cisco: `spanning-tree mode pvst`,
            huawei: `stp mode pvst`,
          },
        },
        {
          id: "rstp",
          name: "RSTP",
          description: "Rapid Spanning Tree Protocol",
          formFields: [{ name: "priority", type: "number", label: "Bridge Priority", required: true }],
          template: {
            cisco: `spanning-tree mode rapid-pvst
spanning-tree priority {{priority}}`,
            huawei: `stp mode rstp
stp priority {{priority}}`,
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
            cisco: `spanning-tree mst configuration
 name {{region_name}}
 revision {{revision}}`,
            huawei: `stp region {{region_name}} revision {{revision}}`,
          },
        },
        {
          id: "stp",
          name: "STP",
          description: "Spanning Tree Protocol",
          formFields: [
            {
              name: "mode",
              type: "select",
              label: "STP Mode",
              options: ["pvst", "rapid-pvst", "mstp"],
              required: true,
            },
            { name: "priority", type: "number", label: "Bridge Priority", required: true },
          ],
          template: {
            cisco: `spanning-tree mode {{mode}}
spanning-tree priority {{priority}}`,
            huawei: `stp mode {{mode}}
stp priority {{priority}}`,
          },
        },
        {
          id: "port-channel",
          name: "Port-Channel",
          description: "Link aggregation / EtherChannel",
          formFields: [
            { name: "po_number", type: "text", label: "Port-Channel Number", required: true },
            { name: "members", type: "text", label: "Member Interfaces (comma-separated)", required: true },
            {
              name: "mode",
              type: "select",
              label: "Channel Mode",
              options: ["active", "passive", "on"],
              required: true,
            },
          ],
          template: {
            cisco: `interface port-channel {{po_number}}
interface range GigabitEthernet {{members}}
 channel-group {{po_number}} mode {{mode}}`,
            huawei: `interface Eth-Trunk {{po_number}}
 mode {{mode}}
interface {{members}}
 eth-trunk {{po_number}}`,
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
            {
              name: "violation_action",
              type: "select",
              label: "Violation Action",
              options: ["shutdown", "restrict", "protect"],
              required: true,
            },
          ],
          template: {
            cisco: `interface {{interface_name}}
 switchport port-security
 switchport port-security maximum {{max_mac}}
 switchport port-security violation {{violation_action}}`,
            huawei: `interface {{interface_name}}
 port-security enable
 port-security max-mac {{max_mac}}
 port-security action {{violation_action}}`,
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
            cisco: `interface {{interface_name}}
 mac-address-table static {{mac_addresses}}`,
            huawei: `interface {{interface_name}}
 mac-address static {{mac_addresses}}`,
          },
        },
        {
          id: "storm-control",
          name: "Storm Control",
          description: "Control traffic storms on switch ports",
          formFields: [
            { name: "interface_name", type: "text", label: "Interface Name", required: true },
            {
              name: "type",
              type: "select",
              label: "Traffic Type",
              options: ["broadcast", "multicast", "unknown-unicast"],
              required: true,
            },
            { name: "level", type: "text", label: "Threshold (percentage or rate)", required: true },
          ],
          template: {
            cisco: `interface {{interface_name}}
 storm-control {{type}} level {{level}}`,
            huawei: `interface {{interface_name}}
 storm-control {{type}} {{level}}`,
          },
        },
      ],
    },
  },
}

export function getAreasByDevice(vendor: string, device: string): typeof AREAS {
  const deviceProtocols = protocols[vendor]?.[device]
  if (!deviceProtocols) return []
  return Object.keys(deviceProtocols)
    .map((area) => AREAS.find((a) => a.id === area))
    .filter(Boolean) as typeof AREAS
}

export function getProtocolsByArea(vendor: string, device: string, area: string): any[] {
  return protocols[vendor]?.[device]?.[area] || []
}
