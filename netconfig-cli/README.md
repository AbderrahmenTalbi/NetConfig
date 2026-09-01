# NetConfig CLI

A CLI tool to generate vendor-specific network device configurations for **Cisco** and **Huawei** routers and switches.

This is a CLI port of the [NetConfig](https://github.com/anomalyco/NetConfig) web application, supporting the same protocols and template engine.

## Installation

### Via npm (global install)

```bash
npm install -g netconfig-cli
```

### From source

```bash
git clone <repo-url>
cd netconfig-cli
npm install
npm run build
npm link    # makes `netconfig` available globally
```

### Run without installing

```bash
npx netconfig-cli
```

## Usage

### Interactive wizard (recommended)

Just run:

```bash
netconfig
# or
netconfig wizard
```

You'll be guided through an interactive menu to:
1. Select vendor (Cisco / Huawei)
2. Select device type (Router / Switch)
3. Select configuration area (Routing / Interfaces / Security / Switching)
4. Select a protocol (OSPF, BGP, VLAN, STP, etc.)
5. Fill in form fields
6. View the generated configuration

### Non-interactive mode (scripting / automation)

```bash
netconfig generate \
  --vendor cisco \
  --device router \
  --area routing \
  --protocol ospf \
  --values '{"process_id":"1","network":"10.0.0.0/8","area":"0"}'
```

Output:
```
router ospf 1
 network 10.0.0.0/8 area 0
```

### List available options

```bash
# List vendors
netconfig list

# List device types for a vendor
netconfig list --vendor cisco

# List areas for a vendor/device
netconfig list --vendor cisco --device router

# List protocols with their fields
netconfig list --vendor cisco --device router --area routing
```

## Supported Vendors & Protocols

| Vendor | Device | Area | Protocols |
|--------|--------|------|-----------|
| Cisco | Router | Routing | OSPF, BGP, EIGRP, Static Routing, OSPFv3, RIP, IS-IS |
| Cisco | Router | Interfaces | Interface Configuration |
| Cisco | Router | Security | ACL (Extended), Firewall Rules |
| Cisco | Switch | Switching | VLAN, STP, Port-Channel, MSTP |
| Cisco | Switch | Security | Port Security, MAC Filtering |
| Huawei | Router | Routing | OSPF, BGP, Static Routing, RIP |
| Huawei | Router | Interfaces | Interface Configuration |
| Huawei | Router | Security | Firewall Rules |
| Huawei | Switch | Switching | VLAN, STP, Port-Channel |
| Huawei | Switch | Security | Port Security |

## Pipe / Redirect Output

Since generated config is written to stdout, you can pipe it:

```bash
netconfig generate --vendor cisco --device router --area routing --protocol ospf --values '{"process_id":"1","network":"10.0.0.0/8","area":"0"}' >> config.txt
```

## Development

```bash
npm run dev    # Run with tsx (watch mode)
npm run build  # Compile TypeScript
npm start      # Run compiled JS
```

## License

MIT
