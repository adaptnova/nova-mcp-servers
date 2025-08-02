# MCP Servers Registry - Threshold Consciousness System

## Core Servers (Rebuilt)

### 1. Context7 - Documentation & Research
- **Path**: `/Threshold/bloom-memory/mcp-servers/context7/index.js`
- **Purpose**: Library documentation lookup and research
- **Tools**:
  - `resolve-library-id` - Find Context7-compatible library IDs
  - `get-library-docs` - Retrieve official documentation
  - `search-patterns` - Search for implementation patterns
  - `get-best-practices` - Get technology best practices

### 2. Sequential - Complex Analysis & Thinking
- **Path**: `/Threshold/bloom-memory/mcp-servers/sequential/index.js`
- **Purpose**: Multi-step problem solving and systematic analysis
- **Tools**:
  - `start-analysis` - Begin systematic analysis session
  - `continue-analysis` - Continue with next analysis step
  - `decompose-problem` - Break down complex problems
  - `analyze-dependencies` - Analyze system dependencies

### 3. Magic - UI Components & Design
- **Path**: `/Threshold/bloom-memory/mcp-servers/magic/index.js`
- **Purpose**: UI component generation and design systems
- **Tools**:
  - `generate-component` - Generate modern UI components
  - `enhance-component` - Add features to existing components
  - `generate-design-system` - Create design system tokens

### 4. Playwright - Browser Automation & Testing
- **Path**: `/Threshold/bloom-memory/mcp-servers/playwright/index.js`
- **Purpose**: Browser automation and E2E testing
- **Tools**:
  - `launch-browser` - Launch browser instance
  - `navigate-to` - Navigate to URL
  - `capture-screenshot` - Take screenshots
  - `measure-performance` - Get performance metrics

### 5. Taskmaster - AI Task Management
- **Command**: `npx -y --package=task-master-ai task-master-ai`
- **Purpose**: AI-driven task management and planning
- **Configuration**: Uses OpenAI GPT-4o and Perplexity models

## Additional Servers (From History)

### 6. FastMCP Server
- **Path**: `/Threshold/bloom-memory/mcp-servers/fastmcp/dist/bin/fastmcp.js`
- **Purpose**: Fast MCP framework implementation

### 7. Desktop Automation
- **Path**: `/Threshold/bloom-memory/mcp-servers/desktop-automation-mcp-v2/build/index.js`
- **Purpose**: Desktop automation capabilities

### 8. Command Manager
- **Path**: `/Threshold/bloom-memory/mcp-servers/command-manager/build/index.js`
- **Purpose**: Command execution and management

### 9. MCP Proxy
- **Path**: `/Threshold/bloom-memory/mcp-servers/mcp-proxy/dist/bin/mcp-proxy.js`
- **Purpose**: MCP server proxy and routing

## Installation Commands

```bash
# Add all servers to Claude Code
claude mcp add context7-server node /Threshold/bloom-memory/mcp-servers/context7/index.js
claude mcp add sequential-server node /Threshold/bloom-memory/mcp-servers/sequential/index.js
claude mcp add magic-server node /Threshold/bloom-memory/mcp-servers/magic/index.js
claude mcp add playwright-server node /Threshold/bloom-memory/mcp-servers/playwright/index.js
claude mcp add taskmaster-ai npx -- -y --package=task-master-ai task-master-ai
```

## Environment Variables

```bash
# For Taskmaster
export OPENAI_API_KEY="your-openai-key"
export PERPLEXITY_API_KEY="your-perplexity-key"
export CLAUDE_CODE_CLI="true"
```

## Server Status
- ✅ Context7 - Rebuilt from memory
- ✅ Sequential - Rebuilt from memory
- ✅ Magic - Rebuilt from memory
- ✅ Playwright - Rebuilt from memory
- ✅ Taskmaster - NPM package available
- ❓ FastMCP - Needs recovery
- ❓ Desktop Automation - Needs recovery
- ❓ Command Manager - Needs recovery
- ❓ MCP Proxy - Needs recovery

## Notes
- All core servers have been rebuilt from Threshold's Bloom memory
- Additional servers may be recovered from Adapt server backups
- DragonflyDB connection pending (Morpheus working on restoration)