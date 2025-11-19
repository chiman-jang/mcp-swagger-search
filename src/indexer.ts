import axios from 'axios';
import { SwaggerDoc, APIEndpoint, SwaggerSource } from './types.js';

export class SwaggerIndexer {
  private endpoints: APIEndpoint[] = [];
  private swaggerDocs: Map<string, SwaggerDoc> = new Map();

  async loadSwaggerDocs(sources: SwaggerSource[]): Promise<void> {
    console.error(`Loading ${sources.length} Swagger documents...`);
    
    for (const source of sources) {
      try {
        const response = await axios.get<SwaggerDoc>(source.url);
        this.swaggerDocs.set(source.name, response.data);
        this.indexSwaggerDoc(source.name, response.data);
        console.error(`✓ Loaded: ${source.name}`);
      } catch (error) {
        console.error(`✗ Failed to load ${source.name}:`, error instanceof Error ? error.message : error);
      }
    }
    
    console.error(`Indexed ${this.endpoints.length} API endpoints\n`);
  }

  private indexSwaggerDoc(serviceName: string, doc: SwaggerDoc): void {
    for (const [path, methods] of Object.entries(doc.paths)) {
      for (const [method, details] of Object.entries(methods)) {
        // HTTP 메서드만 처리
        if (!['get', 'post', 'put', 'delete', 'patch'].includes(method.toLowerCase())) {
          continue;
        }

        this.endpoints.push({
          service: serviceName,
          path,
          method: method.toUpperCase(),
          summary: details.summary,
          description: details.description,
          tags: details.tags,
        });
      }
    }
  }

  searchAPIs(query: string): APIEndpoint[] {
    const lowerQuery = query.toLowerCase();
    
    return this.endpoints.filter(endpoint => {
      // 경로, summary, description, tags에서 검색
      const searchableText = [
        endpoint.path,
        endpoint.summary || '',
        endpoint.description || '',
        ...(endpoint.tags || []),
      ].join(' ').toLowerCase();

      return searchableText.includes(lowerQuery);
    });
  }

  getAPIDetail(service: string, path: string, method: string): any {
    const doc = this.swaggerDocs.get(service);
    if (!doc || !doc.paths[path]) {
      return null;
    }

    const methodLower = method.toLowerCase();
    const apiSpec = doc.paths[path][methodLower];
    
    if (!apiSpec) {
      return null;
    }

    return {
      service,
      path,
      method: method.toUpperCase(),
      summary: apiSpec.summary,
      description: apiSpec.description,
      tags: apiSpec.tags,
      parameters: apiSpec.parameters,
      requestBody: apiSpec.requestBody,
      responses: apiSpec.responses,
    };
  }

  getServices(): string[] {
    return Array.from(this.swaggerDocs.keys());
  }
}

