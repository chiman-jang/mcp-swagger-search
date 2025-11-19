# Remote MCP Server Connection Guide

This guide explains how to connect Claude Desktop to a remote MCP server using the HTTP transport.

## Overview

When connecting to a remote MCP server (or local HTTP server), you need to use `mcp-remote` as a bridge between Claude Desktop and the HTTP endpoint.

## Prerequisites

1. Node.js v18 or higher installed
2. The MCP server running in HTTP mode
3. Claude Desktop installed

## Setup Steps

### 1. Install mcp-remote globally

```bash
npm install -g mcp-remote
```

### 2. Start the MCP Server in HTTP Mode

```bash
# For local development
npm run start:http

# For custom port
node dist/index.js --http --port=8080

# Or using environment variables
MCP_TRANSPORT=http MCP_PORT=8080 node dist/index.js
```

The server will start on `http://localhost:3000/mcp` by default.

### 3. Configure Claude Desktop

Edit your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

**Linux**: `~/.config/Claude/claude_desktop_config.json`

Add the following configuration:

```json
{
  "mcpServers": {
    "mcp-swagger-search": {
      "command": "/path/to/node/bin/mcp-remote",
      "args": [
        "http://localhost:3000/mcp"
      ],
      "env": {
        "PATH": "/path/to/node/bin:/usr/local/bin:/usr/bin:/bin"
      }
    }
  }
}
```

#### Finding your Node.js path

**Using nvm:**
```bash
which node
# Example: /Users/username/.nvm/versions/node/v22.17.1/bin/node

# mcp-remote will be in the same directory
# /Users/username/.nvm/versions/node/v22.17.1/bin/mcp-remote
```

**Using system Node.js:**
```bash
which mcp-remote
# Example: /usr/local/bin/mcp-remote
```

#### Complete Configuration Example (macOS with nvm)

```json
{
  "mcpServers": {
    "mcp-swagger-search": {
      "command": "/Users/username/.nvm/versions/node/v22.17.1/bin/mcp-remote",
      "args": [
        "http://localhost:3000/mcp"
      ],
      "env": {
        "PATH": "/Users/username/.nvm/versions/node/v22.17.1/bin:/usr/local/bin:/usr/bin:/bin"
      }
    }
  }
}
```

### 4. Restart Claude Desktop

Completely quit Claude Desktop (not just close the window) and restart it.

## Connecting to a Remote Server

For a production remote server, simply change the URL:

```json
{
  "mcpServers": {
    "mcp-swagger-search": {
      "command": "/path/to/node/bin/mcp-remote",
      "args": [
        "https://your-mcp-server.com/mcp"
      ],
      "env": {
        "PATH": "/path/to/node/bin:/usr/local/bin:/usr/bin:/bin"
      }
    }
  }
}
```

### With Authentication

If your remote server requires authentication:

```json
{
  "mcpServers": {
    "mcp-swagger-search": {
      "command": "/path/to/node/bin/mcp-remote",
      "args": [
        "https://your-mcp-server.com/mcp",
        "--header",
        "Authorization: Bearer ${AUTH_TOKEN}"
      ],
      "env": {
        "AUTH_TOKEN": "your-secret-token",
        "PATH": "/path/to/node/bin:/usr/local/bin:/usr/bin:/bin"
      }
    }
  }
}
```

## Troubleshooting

### 1. "Cannot find module 'node:path'" error

This means the wrong Node.js version is being used. Make sure:
- You have Node.js v18+ installed
- The `PATH` in the `env` section points to the correct Node.js version
- The correct Node.js bin directory is listed first in the PATH

### 2. Check the logs

View Claude Desktop logs to diagnose issues:

**macOS**: `~/Library/Logs/Claude/mcp-server-mcp-swagger-search.log`

```bash
tail -f ~/Library/Logs/Claude/mcp-server-mcp-swagger-search.log
```

### 3. Test mcp-remote manually

Test the connection from your terminal:

```bash
/path/to/node/bin/mcp-remote http://localhost:3000/mcp
```

If this works but Claude Desktop fails, it's a configuration issue.

### 4. Verify the MCP server is running

```bash
curl http://localhost:3000/health
# Should return: {"status":"ok"}
```

## Why use mcp-remote?

Claude Desktop doesn't support direct HTTP MCP server connections. It requires MCP servers to run as local processes using stdio transport.

`mcp-remote` acts as a bridge:
- Runs as a local process (stdio) for Claude Desktop
- Communicates with your HTTP MCP server
- Translates between stdio and HTTP transports

This architecture allows you to:
- Deploy MCP servers remotely
- Scale MCP servers horizontally
- Use cloud-native deployment patterns
- Connect to multiple remote MCP servers

## Deployment Architectures

### Local Development
```
Claude Desktop → mcp-remote → localhost:3000 (MCP Server)
```

### Remote Server
```
Claude Desktop → mcp-remote → https://api.example.com/mcp (Remote MCP Server)
```

### Load Balanced (Future)
```
Claude Desktop → mcp-remote → Load Balancer → Multiple MCP Server Instances
```

## Additional Resources

- [MCP Specification](https://modelcontextprotocol.io/)
- [mcp-remote Documentation](https://github.com/modelcontextprotocol/remote)
- [Debugging MCP Servers](https://modelcontextprotocol.io/docs/tools/debugging)