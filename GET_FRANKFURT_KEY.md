# How to Get Frankfurt SSH Key

The Frankfurt H200 Beast server requires the SSH key: `ssh-a-8mi300x-beast-eu-de-1_rsa.prv`

## Steps to Obtain the Key

1. **Find an accessible adapt server**:
   ```bash
   # Try these servers (use whichever works):
   ssh -i ~/.ssh/adapt-nova0_rsa.prv root@[ADAPT_SERVER_IP]
   ssh -i ~/.ssh/adaptai-eu-2_rsa.prv root@[ADAPT_SERVER_IP]
   ```

2. **On the adapt server, find the Frankfurt key**:
   ```bash
   ls -la ~/.ssh/ | grep -E "(beast|frankfurt|8mi300x)"
   ```

3. **Copy the key to your local machine**:
   ```bash
   # From your local machine:
   scp -i ~/.ssh/adapt-nova0_rsa.prv root@[ADAPT_SERVER_IP]:~/.ssh/ssh-a-8mi300x-beast-eu-de-1_rsa.prv ~/.ssh/
   
   # Set correct permissions
   chmod 600 ~/.ssh/ssh-a-8mi300x-beast-eu-de-1_rsa.prv
   ```

4. **Deploy MCP configuration**:
   ```bash
   cd /home/x/.claude/mcp-servers
   ./deploy-to-frankfurt.sh
   ```

## Frankfurt Server Details

- **IP**: 161.156.168.72
- **User**: root
- **Key**: ssh-a-8mi300x-beast-eu-de-1_rsa.prv
- **Specs**: 8x H200 GPUs (beast-eu-de-1)

## Alternative: Direct Copy via Intermediate Server

If you know an adapt server IP, you can use it as a jump host:

```bash
# Copy directly through adapt server
scp -o ProxyJump="root@[ADAPT_SERVER_IP]" \
    /home/x/.claude/mcp-servers/MCP_SERVERS_CONFIG.json \
    root@161.156.168.72:/root/.claude/mcp-servers/
```