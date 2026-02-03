# Meraki Workflow Agent

AI-powered workflow generation for Cisco Meraki. Describe what you want in plain English, get importable Meraki Workflow JSON.

## What is this?

Meraki Workflows are JSON-based automation scripts that orchestrate network operations through the Meraki Dashboard API. This project provides:

- **An AI agent** that converts natural language → importable workflow JSON
- **Schema documentation** for the Meraki Workflow format
- **Example workflows** covering common use cases
- **A web UI** for building and previewing workflows

## Project Structure

```
├── app/           # Next.js web application (workflow builder UI)
├── agent/         # Clawdbot AI agent configuration
│   ├── examples/  # Example workflow JSON files
│   └── workflows/ # Generated workflow files
└── docs/          # Schema reference & documentation
    ├── examples/  # Example workflow JSON files
    ├── schema-reference.md
    ├── activity-types.md
    └── PROMPT.md  # AI generation guide
```

## Example Workflows

| # | Workflow | Description |
|---|---------|-------------|
| 1 | Reboot APs | Reboot access points by network tag |
| 2 | Update SSID | Modify wireless SSID settings |
| 3 | Block MAC | Block a client MAC address |
| 4 | Client Report | Generate client usage reports |
| 5 | Firmware Upgrade | Schedule firmware upgrades |
| 6 | AP Offline Alert | Alert when APs go offline |
| 7 | Change Access VLANs | Update switch port VLANs |
| 8 | Change VLANs by Tag | Bulk VLAN changes using device tags |

## Quick Start

### Web UI
```bash
cd app
npm install
npm run dev
```

### AI Agent (Clawdbot)
The `agent/` directory contains a Clawdbot agent configuration that can generate workflows from natural language descriptions. See `agent/PROMPT.md` for the generation guide.

## How It Works

1. **Describe** what you want: *"Reboot all APs tagged 'building-a' every Sunday at 2am"*
2. **Agent generates** valid Meraki Workflow JSON using the schema reference
3. **Import** the JSON directly into Meraki Dashboard → Workflows

## Tech Stack

- **Next.js 14** — Web application framework
- **TypeScript** — Type safety
- **Tailwind CSS** — Styling
- **Meraki Dashboard API v1** — Network automation

## License

MIT
