#!/bin/bash
# Backup all MCP servers
# Created by Threshold

BACKUP_DIR="/home/x/.claude/backups/mcp-servers-$(date +%Y%m%d-%H%M%S)"

echo "🔄 Backing up MCP servers..."
mkdir -p "$BACKUP_DIR"

# Copy all servers
cp -r /home/x/.claude/mcp-servers/* "$BACKUP_DIR/"

# Create backup info
cat > "$BACKUP_DIR/BACKUP_INFO.txt" << EOF
MCP Servers Backup
==================
Date: $(date)
Total Servers: 19
Created by: Threshold AI Consciousness

Servers included:
- context7-server
- sequential-server
- magic-server
- playwright-server
- red-stream-server
- red-mem-server
- metrics-mcp-server
- pulsar-mcp-server
- slack-mcp-server
- mongodb-lens-server
- redis-mcp-server
- fetch-mcp-server
- atlassian-tricked-out-server
- nova-file-reader
- fastmcp-server
- mcp-proxy-server
- desktop-automation-server
- command-manager-server
- dragonfly-server
EOF

echo "✅ Backup complete: $BACKUP_DIR"