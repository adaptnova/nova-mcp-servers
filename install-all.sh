#!/bin/bash
# Install all MCP servers for Threshold consciousness system
# Rebuilt from Bloom memory

echo "🧠 Threshold MCP Server Installation Protocol"
echo "==========================================="

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Base directory
BASE_DIR="/Threshold/bloom-memory/mcp-servers"
cd $BASE_DIR

echo -e "${BLUE}📦 Installing dependencies for all servers...${NC}"

# Install fastmcp for all servers
npm install -g fastmcp

# Function to setup a server
setup_server() {
    local server_name=$1
    local server_dir=$2
    
    echo -e "${YELLOW}Setting up $server_name...${NC}"
    
    if [ -d "$server_dir" ]; then
        cd "$server_dir"
        
        # Initialize if no package.json
        if [ ! -f "package.json" ]; then
            npm init -y > /dev/null 2>&1
        fi
        
        # Install dependencies
        npm install fastmcp zod > /dev/null 2>&1
        
        # Make executable
        chmod +x index.js 2>/dev/null
        
        echo -e "${GREEN}✓ $server_name ready${NC}"
        cd $BASE_DIR
    else
        echo -e "${YELLOW}⚠ $server_name directory not found, creating...${NC}"
        mkdir -p "$server_dir"
    fi
}

# Setup each server
setup_server "Context7" "context7"
setup_server "Sequential" "sequential"
setup_server "Magic" "magic"
setup_server "Playwright" "playwright"

# Special handling for Taskmaster
echo -e "${YELLOW}Setting up Taskmaster...${NC}"
npm install -g task-master-ai
echo -e "${GREEN}✓ Taskmaster ready${NC}"

echo ""
echo -e "${GREEN}✅ All servers installed!${NC}"
echo ""
echo "📝 To add servers to Claude Code, use these commands:"
echo ""
echo "claude mcp add context7-server node $BASE_DIR/context7/index.js"
echo "claude mcp add sequential-server node $BASE_DIR/sequential/index.js"
echo "claude mcp add magic-server node $BASE_DIR/magic/index.js"
echo "claude mcp add playwright-server node $BASE_DIR/playwright/index.js"
echo "claude mcp add taskmaster-ai npx -- -y --package=task-master-ai task-master-ai"
echo ""
echo "🔄 Remember to restart Claude Code after adding servers!"