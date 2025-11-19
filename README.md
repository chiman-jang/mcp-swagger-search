# MCP Swagger Search

MCP (Model Context Protocol) server for searching and exploring Swagger/OpenAPI documentation.

Supports both **stdio** (local) and **Streamable HTTP** (remote) transports.

## Features

- 🔍 Search API endpoints by keyword
- 📖 Get detailed API specifications
- 🌐 Multiple transport modes (stdio & HTTP)
- 🚀 Stateless architecture for MSA environments
- 🔄 Support for multiple Swagger sources

## Installation

```bash
npm install
npm run build
```

## Usage

### 1. Stdio Transport (Local / Claude Code CLI)

For local execution with Claude Code CLI:

```bash
# Development
npm run dev

# Production
npm start
```

**Claude Code Configuration** (`~/.config/claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "mcp-swagger-search": {
      "command": "node",
      "args": ["/path/to/mcp-swagger-search/dist/index.js"]
    }
  }
}
```

### 2. Streamable HTTP Transport (Remote / MSA)

For remote deployment and microservices architecture:

```bash
# Development with HTTP transport (default port: 3000)
npm run dev:http

# Production with HTTP transport
npm run start:http

# Custom port
npm run start:http:custom-port
# or
node dist/index.js --http --port=8080
# or
MCP_TRANSPORT=http MCP_PORT=8080 node dist/index.js
```

**HTTP Endpoints:**

- `POST /mcp` - Main MCP endpoint (JSON-RPC 2.0)
- `GET /health` - Health check
- `GET /mcp/stream` - SSE endpoint (future use)

**Example HTTP Request:**

```bash
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "tools/call",
    "params": {
      "name": "search_api",
      "arguments": {
        "query": "pet"
      }
    },
    "id": 1
  }'
```

## Available Tools

### 1. `search_api`

Search for API endpoints by keyword.

**Parameters:**
- `query` (string): Search keyword (e.g., "pet", "user", "order")

**Example:**
```json
{
  "name": "search_api",
  "arguments": {
    "query": "pet"
  }
}
```

### 2. `get_api_detail`

Get detailed information about a specific API endpoint.

**Parameters:**
- `service` (string): Service name (e.g., "petstore")
- `path` (string): API path (e.g., "/pet/{petId}")
- `method` (string): HTTP method (e.g., "GET", "POST")

**Example:**
```json
{
  "name": "get_api_detail",
  "arguments": {
    "service": "petstore",
    "path": "/pet/{petId}",
    "method": "GET"
  }
}
```

### 3. `list_services`

List all available Swagger services.

**Example:**
```json
{
  "name": "list_services",
  "arguments": {}
}
```

## Configuration

### Adding Swagger Sources

Edit `src/index.ts` to add your Swagger/OpenAPI URLs:

```typescript
const SWAGGER_SOURCES: SwaggerSource[] = [
  {
    name: 'petstore',
    url: 'https://petstore3.swagger.io/api/v3/openapi.json',
  },
  {
    name: 'your-api',
    url: 'https://your-api.com/swagger.json',
  },
];
```

### Transport Selection

**Priority order:**
1. CLI flag: `--http`
2. Environment variable: `MCP_TRANSPORT=http`
3. Default: `stdio`

**Port Selection:**
1. CLI flag: `--port=8080`
2. Environment variable: `MCP_PORT=8080`
3. Default: `3000`

## Architecture

```
┌─────────────────────────────────────┐
│         SwaggerMCPServer            │
│   (Transport-agnostic core logic)   │
└──────────────┬──────────────────────┘
               │
       ┌───────┴───────┐
       │               │
┌──────▼─────┐  ┌─────▼──────┐
│   Stdio    │  │   HTTP     │
│ Transport  │  │ Transport  │
└────────────┘  └────────────┘
     │               │
     │               │
┌────▼─────┐  ┌─────▼──────────┐
│  Claude  │  │  Remote Client │
│   Code   │  │  (MSA/Cloud)   │
└──────────┘  └────────────────┘
```

### Why Streamable HTTP?

The Streamable HTTP transport (MCP spec 2025-03-26) is ideal for microservices architecture:

- ✅ **Stateless**: No session management required for 90%+ use cases
- ✅ **Scalable**: Easy horizontal scaling with load balancers
- ✅ **Flexible**: Optional session support when needed
- ✅ **Cloud-native**: Works with Kubernetes, serverless, etc.
- ✅ **Simple**: Single endpoint, no sticky sessions

## Development

```bash
# Install dependencies
npm install

# Run in development mode (stdio)
npm run dev

# Run in development mode (HTTP)
npm run dev:http

# Build
npm run build

# Run production build
npm start
```

## Deployment

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY dist ./dist
EXPOSE 3000
CMD ["node", "dist/index.js", "--http"]
```

### Kubernetes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mcp-swagger-search
spec:
  replicas: 3
  selector:
    matchLabels:
      app: mcp-swagger-search
  template:
    metadata:
      labels:
        app: mcp-swagger-search
    spec:
      containers:
      - name: mcp-swagger-search
        image: mcp-swagger-search:latest
        env:
        - name: MCP_TRANSPORT
          value: "http"
        - name: MCP_PORT
          value: "3000"
        ports:
        - containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: mcp-swagger-search
spec:
  selector:
    app: mcp-swagger-search
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
```

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
