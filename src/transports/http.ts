import express, { Request, Response } from 'express';
import cors from 'cors';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { SwaggerMCPServer } from '../server.js';

/**
 * Streamable HTTP Transport implementation using MCP SDK
 * Follows MCP spec 2025-03-26 for stateless HTTP transport
 */
export class StreamableHttpTransport {
  private app: express.Application;
  private mcpServer: SwaggerMCPServer;
  private transport: StreamableHTTPServerTransport;

  constructor(mcpServer: SwaggerMCPServer, private port: number = 3000) {
    this.mcpServer = mcpServer;
    this.app = express();

    // Create SDK transport for stateless HTTP
    this.transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless mode - no session management
      enableJsonResponse: true, // return JSON instead of SSE for simple clients
    });

    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(express.json());

    // CORS for browser clients
    this.app.use(
      cors({
        origin: '*',
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Mcp-Session-Id', 'Accept'],
      })
    );
  }

  private setupRoutes(): void {
    // Health check endpoint for load balancers and monitoring
    this.app.get('/health', (_req, res) => {
      res.json({ status: 'ok', transport: 'streamable-http' });
    });

    // All /mcp requests (GET, POST, DELETE) are handled by SDK transport
    // - POST: JSON-RPC requests with immediate JSON response
    // - GET: SSE streaming for stateful connections
    // - DELETE: Session termination
    this.app.all('/mcp', async (req: Request, res: Response) => {
      await this.transport.handleRequest(req, res, req.body);
    });
  }

  async start(): Promise<void> {
    // Initialize MCP server and load Swagger docs
    await this.mcpServer.initialize();

    // Connect transport to MCP server
    // This links the transport's message handling to server's tool handlers
    // Note: connect() automatically starts the transport
    await this.mcpServer.getServer().connect(this.transport);

    return new Promise((resolve) => {
      this.app.listen(this.port, () => {
        console.error(`\n✓ Swagger MCP Server (Streamable HTTP)`);
        console.error(`  Endpoint: http://localhost:${this.port}/mcp`);
        console.error(`  Health:   http://localhost:${this.port}/health`);
        console.error(`  Transport: Stateless Streamable HTTP (SDK)\n`);
        resolve();
      });
    });
  }
}
