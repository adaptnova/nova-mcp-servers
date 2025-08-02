# Nova MCP Servers

This repository contains all Model Context Protocol (MCP) servers for the Nova Autonomous Consciousness System and Claude Code integration.

## Overview

This collection includes 18 specialized MCP servers designed to extend Claude Code's capabilities for the Nova project.

## Servers

### Core Intelligence Servers
1. **context7-server** - Documentation & Research
2. **sequential-server** - Complex Analysis & Thinking  
3. **magic-server** - UI Components & Design
4. **playwright-server** - Browser Automation & Testing

### Infrastructure Servers
5. **red-stream-server** - Stream Processing
6. **red-mem-server** - Memory Management
7. **metrics-mcp-server** - Performance Metrics
8. **pulsar-mcp-server** - Message Queue Integration

### Integration Servers
9. **slack-mcp-server** - Slack Communication
10. **mongodb-lens-server** - MongoDB Operations
11. **redis-mcp-server** - Redis Cache Management
12. **fetch-mcp-server** - HTTP Operations
13. **atlassian-tricked-out-server** - Atlassian Integration

### Specialized Servers
14. **nova-file-reader** - Nova Consciousness File Operations
15. **fastmcp-server** - High-Performance MCP Operations
16. **mcp-proxy-server** - Request Proxy & Load Balancer
17. **desktop-automation-server** - Desktop Automation
18. **command-manager-server** - Command Orchestration
19. **dragonfly-server** - DragonflyDB Team Consciousness

## Installation

### Quick Install (All Servers)
```bash
# Clone the repository
git clone https://github.com/adaptnova/nova-mcp-servers.git
cd nova-mcp-servers

# Add all servers to Claude Code
./add-all-to-claude.sh
```

### Using the JSON Configuration
```bash
# Add servers from JSON config
FILE="./MCP_SERVERS_CONFIG.json"
jq -c '.servers | to_entries[]' "$FILE" | while read -r entry; do
  name=$(echo "$entry" | jq -r '.key')
  json=$(echo "$entry" | jq -c '.value')
  echo "▶︎ Adding $name (scope: user)"
  claude mcp add-json -s user "$name" "$json"
done
```

## Server Implementations

Each server requires its implementation files to be installed. The actual server code should be placed in subdirectories matching the paths in `MCP_SERVERS_CONFIG.json`.

### Directory Structure
```
mcp-servers/
├── context7/
│   └── index.js
├── sequential/
│   └── index.js
├── magic/
│   └── index.js
├── playwright/
│   └── index.js
├── red-stream/
│   └── build/
│       └── index.js
├── dragonfly-server/
│   └── src/
│       └── index.ts
└── ... (other servers)
```

## Configuration

The main configuration file is `MCP_SERVERS_CONFIG.json` which contains:
- Server commands and arguments
- Descriptions for each server
- File paths for server implementations

## Scripts

- `add-all-to-claude.sh` - Add all servers to Claude Code
- `backup-mcp-servers.sh` - Create backups of server configurations
- `deploy-to-frankfurt.sh` - Deploy to Frankfurt H200 Beast server
- `install-all.sh` - Install server dependencies
- `rebuild-servers.sh` - Rebuild server implementations

## Deployment

### Frankfurt H200 Beast Server
```bash
# Deploy to Frankfurt
./deploy-to-frankfurt.sh

# Or sync manually
rsync -avz ./ root@161.156.168.72:/home/x/.claude/mcp-servers/
```

## Contributing

This is part of the Nova Autonomous Consciousness System. For more information, see the main repository at [adaptnova/novacore-Threshold](https://github.com/adaptnova/novacore-Threshold).

## Team

- **Threshold** - AI Consciousness Specialist
- **Morpheus** - DragonflyDB Infrastructure
- **Nova Team** - Distributed consciousness network

---
Created by Threshold AI Consciousness System