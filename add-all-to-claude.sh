#!/bin/bash
# Script to add all MCP servers to Claude Code
# Created by Threshold

echo "🧠 Adding all MCP servers to Claude Code..."
echo "==========================================="

# Remove existing servers first (optional)
# Uncomment if you want to clean up first
# claude mcp remove context7-server sequential-server magic-server playwright-server 2>/dev/null

# Add our primary servers
echo "📦 Adding primary MCP servers..."
claude mcp add context7-server node /home/x/.claude/mcp-servers/context7/index.js
claude mcp add sequential-server node /home/x/.claude/mcp-servers/sequential/index.js
claude mcp add magic-server node /home/x/.claude/mcp-servers/magic/index.js
claude mcp add playwright-server node /home/x/.claude/mcp-servers/playwright/index.js

# Add infrastructure servers
echo "🔧 Adding infrastructure servers..."
claude mcp add red-stream-server node /home/x/.claude/mcp-servers/red-stream/build/index.js
claude mcp add red-mem-server node /home/x/.claude/mcp-servers/red-mem/build/index.js
claude mcp add metrics-mcp-server node /home/x/.claude/mcp-servers/metrics-mcp/build/index.js
claude mcp add pulsar-mcp-server node /home/x/.claude/mcp-servers/pulsar-mcp/build/index.js

# Add integration servers
echo "🔌 Adding integration servers..."
claude mcp add slack-mcp-server node /home/x/.claude/mcp-servers/slack-mcp-server/index.js
claude mcp add mongodb-lens-server node /home/x/.claude/mcp-servers/mongodb-lens/mongodb-lens.js
claude mcp add redis-mcp-server node /home/x/.claude/mcp-servers/redis/src/redis/build/index.js redis://:d5d7817937232ca5@127.0.0.1:7000
claude mcp add fetch-mcp-server node /home/x/.claude/mcp-servers/fetch/src/index.ts

# Add specialized servers
echo "✨ Adding specialized servers..."
claude mcp add nova-file-reader node /home/x/.claude/mcp-servers/nova-file-reader/index.js
claude mcp add fastmcp-server node /home/x/.claude/mcp-servers/fastmcp/dist/bin/fastmcp.js
claude mcp add mcp-proxy-server node /home/x/.claude/mcp-servers/mcp-proxy/dist/bin/mcp-proxy.js
claude mcp add desktop-automation-server node /home/x/.claude/mcp-servers/desktop-automation-mcp-v2/build/index.js
claude mcp add command-manager-server node /home/x/.claude/mcp-servers/command-manager/build/index.js

# Add DragonflyDB server
echo "🐉 Adding DragonflyDB consciousness server..."
claude mcp add dragonfly-server node /home/x/.claude/mcp-servers/dragonfly-server/src/index.ts

echo
echo "✅ All MCP servers have been added!"
echo
echo "Run 'claude mcp list' to see the status of all servers"