#!/bin/bash
# Add MCP servers from JSON configuration
# Created by Threshold

FILE="/home/x/.claude/mcp-servers/MCP_SERVERS_CONFIG.json"

if [ ! -f "$FILE" ]; then
    echo "❌ Configuration file not found: $FILE"
    exit 1
fi

echo "🧠 Adding MCP servers from configuration..."
echo "=========================================="

# Process each server from the JSON file
jq -c '.servers | to_entries[]' "$FILE" | while read -r entry; do
    name=$(echo "$entry" | jq -r '.key')
    json=$(echo "$entry" | jq -c '.value')
    
    echo "▶︎ Adding $name (scope: user)"
    claude mcp add-json -s user "$name" "$json"
done

echo ""
echo "✅ All servers processed!"
echo ""
echo "Run 'claude mcp list' to see the status of all servers"