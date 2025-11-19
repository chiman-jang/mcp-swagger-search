#!/usr/bin/env node

import { SwaggerMCPServer } from './server.js';
import { StdioTransport } from './transports/stdio.js';
import { StreamableHttpTransport } from './transports/http.js';
import { SwaggerSource } from './types.js';

// 테스트용 공개 Swagger 문서들
const SWAGGER_SOURCES: SwaggerSource[] = [
  {
    name: 'petstore',
    url: 'https://petstore3.swagger.io/api/v3/openapi.json',
  },
  {
    name: 'httpbin',
    url: 'https://httpbin.org/spec.json',
  },
];

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const transport = args.includes('--http') || process.env.MCP_TRANSPORT === 'http'
    ? 'http'
    : 'stdio';

  const portArg = args.find(arg => arg.startsWith('--port='));
  const port = portArg
    ? parseInt(portArg.split('=')[1], 10)
    : parseInt(process.env.MCP_PORT || '3000', 10);

  return { transport, port };
}

// Main
async function main() {
  const { transport, port } = parseArgs();

  // Create MCP server instance
  const mcpServer = new SwaggerMCPServer(SWAGGER_SOURCES);

  // Select and start transport
  if (transport === 'http') {
    const httpTransport = new StreamableHttpTransport(mcpServer, port);
    await httpTransport.start();
  } else {
    const stdioTransport = new StdioTransport(mcpServer);
    await stdioTransport.start();
  }
}

// Start server
main().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
