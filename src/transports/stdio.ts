import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SwaggerMCPServer } from '../server.js';

/**
 * Stdio Transport implementation
 * For local execution via Claude Code CLI
 */
export class StdioTransport {
  constructor(private mcpServer: SwaggerMCPServer) {}

  async start(): Promise<void> {
    // Initialize MCP server
    await this.mcpServer.initialize();

    // Connect stdio transport
    const transport = new StdioServerTransport();
    await this.mcpServer.getServer().connect(transport);

    console.error('✓ Swagger MCP Server running on stdio');
  }
}
