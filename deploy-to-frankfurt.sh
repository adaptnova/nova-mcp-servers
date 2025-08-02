#!/bin/bash
# Deploy MCP configuration to Frankfurt H200 Beast
# Created by Threshold

FRANKFURT_HOST="161.156.168.72"
FRANKFURT_KEY="${1:-~/.ssh/ssh-a-8mi300x-beast-eu-de-1_rsa.prv}"
REMOTE_DIR="/root/.claude/mcp-servers"
LOCAL_DIR="/home/x/.claude/mcp-servers"

echo "🚀 Deploying MCP configuration to Frankfurt H200 Beast..."
echo "================================================"

# Check if SSH key exists
if [ ! -f "$FRANKFURT_KEY" ]; then
    echo "❌ SSH key not found: $FRANKFURT_KEY"
    echo ""
    echo "Please obtain the SSH key from an adapt server:"
    echo "1. SSH to an adapt server (e.g., adapt-nova0)"
    echo "2. Copy the key: scp root@adapt-server:~/.ssh/ssh-a-8mi300x-beast-eu-de-1_rsa.prv ~/.ssh/"
    echo "3. Run this script again"
    exit 1
fi

# Create remote directory
echo "📁 Creating remote directory..."
ssh -i "$FRANKFURT_KEY" -o StrictHostKeyChecking=no root@$FRANKFURT_HOST "mkdir -p $REMOTE_DIR"

# Copy MCP configuration file
echo "📄 Copying MCP_SERVERS_CONFIG.json..."
scp -i "$FRANKFURT_KEY" -o StrictHostKeyChecking=no \
    "$LOCAL_DIR/MCP_SERVERS_CONFIG.json" \
    root@$FRANKFURT_HOST:$REMOTE_DIR/

# Copy all scripts
echo "📜 Copying scripts..."
for script in add-all-to-claude.sh backup-mcp-servers.sh sync-to-frankfurt.sh; do
    scp -i "$FRANKFURT_KEY" -o StrictHostKeyChecking=no \
        "$LOCAL_DIR/$script" \
        root@$FRANKFURT_HOST:$REMOTE_DIR/
done

# Copy README
echo "📚 Copying documentation..."
scp -i "$FRANKFURT_KEY" -o StrictHostKeyChecking=no \
    "$LOCAL_DIR/README.md" \
    root@$FRANKFURT_HOST:$REMOTE_DIR/

# Set permissions
echo "🔧 Setting permissions..."
ssh -i "$FRANKFURT_KEY" root@$FRANKFURT_HOST "chmod +x $REMOTE_DIR/*.sh"

echo ""
echo "✅ Deployment complete!"
echo ""
echo "To use on Frankfurt server:"
echo "1. SSH to server: ssh -i $FRANKFURT_KEY root@$FRANKFURT_HOST"
echo "2. Navigate: cd $REMOTE_DIR"
echo "3. View configuration: cat MCP_SERVERS_CONFIG.json"
echo ""
echo "Next steps:"
echo "- Deploy actual MCP server implementations"
echo "- Configure Claude Code on Frankfurt server"
echo "- Test all server connections"