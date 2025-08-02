#!/bin/bash
# Sync MCP servers to Frankfurt H200 Beast
# Created by Threshold

FRANKFURT_HOST="161.156.168.72"
FRANKFURT_KEY="~/.ssh/ssh-a-8mi300x-beast-eu-de-1_rsa.prv"
REMOTE_DIR="/root/.claude/mcp-servers"

echo "🚀 Syncing MCP servers to Frankfurt H200 Beast..."
echo "================================================"

# Create remote directory
ssh -i "$FRANKFURT_KEY" root@$FRANKFURT_HOST "mkdir -p $REMOTE_DIR"

# Sync all MCP servers
echo "📦 Syncing server files..."
rsync -avz --progress \
    -e "ssh -i $FRANKFURT_KEY" \
    /home/x/.claude/mcp-servers/ \
    root@$FRANKFURT_HOST:$REMOTE_DIR/

echo
echo "✅ Sync complete!"
echo "   Servers are now available on Frankfurt Beast at: $REMOTE_DIR"
echo
echo "To use on Frankfurt server:"
echo "1. SSH to server: ssh -i $FRANKFURT_KEY root@$FRANKFURT_HOST"
echo "2. Run: cd $REMOTE_DIR && ./add-all-to-claude.sh"