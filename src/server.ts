import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { SwaggerIndexer } from './indexer.js';
import { SwaggerSource } from './types.js';

/**
 * Transport-agnostic MCP Server core logic using high-level McpServer API
 */
export class SwaggerMCPServer {
  private server: McpServer;
  private indexer: SwaggerIndexer;

  constructor(private swaggerSources: SwaggerSource[]) {
    this.server = new McpServer(
      {
        name: 'swagger-search-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.indexer = new SwaggerIndexer();
    this.setupTools();
  }

  private setupTools(): void {
    // Tool 1: Search APIs
    this.server.registerTool(
      'search_api',
      {
        description:
          'Search for API endpoints by keyword. Searches in path, summary, description, and tags.',
        inputSchema: z.object({
          query: z.string().describe('Search keyword (e.g., "pet", "user", "order")'),
        }),
      },
      async ({ query }) => {
        const results = this.indexer.searchAPIs(query);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }
    );

    // Tool 2: Get API Detail
    this.server.registerTool(
      'get_api_detail',
      {
        description: 'Get detailed information about a specific API endpoint',
        inputSchema: z.object({
          service: z.string().describe('Service name (e.g., "petstore")'),
          path: z.string().describe('API path (e.g., "/pet/{petId}")'),
          method: z.string().describe('HTTP method (e.g., "GET", "POST")'),
        }),
      },
      async ({ service, path, method }) => {
        const detail = this.indexer.getAPIDetail(service, path, method);

        return detail
          ? {
              content: [
                {
                  type: 'text' as const,
                  text: JSON.stringify(detail, null, 2),
                },
              ],
            }
          : {
              content: [
                {
                  type: 'text' as const,
                  text: `API not found: ${service} ${method} ${path}`,
                },
              ],
              isError: true,
            };
      }
    );

    // Tool 3: List Services
    this.server.registerTool(
      'list_services',
      {
        description: 'List all available services',
        inputSchema: z.object({}),
      },
      async () => {
        const services = this.indexer.getServices();
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(services, null, 2),
            },
          ],
        };
      }
    );
  }

  async initialize(): Promise<void> {
    // Swagger 문서 로드
    await this.indexer.loadSwaggerDocs(this.swaggerSources);
  }

  getServer(): McpServer {
    return this.server;
  }

  getIndexer(): SwaggerIndexer {
    return this.indexer;
  }
}