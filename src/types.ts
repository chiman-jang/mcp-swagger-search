export interface SwaggerDoc {
  openapi?: string;
  swagger?: string;
  info: {
    title: string;
    version: string;
  };
  paths: {
    [path: string]: {
      [method: string]: {
        summary?: string;
        description?: string;
        tags?: string[];
        parameters?: any[];
        requestBody?: any;
        responses?: any;
      };
    };
  };
}

export interface APIEndpoint {
  service: string;
  path: string;
  method: string;
  summary?: string;
  description?: string;
  tags?: string[];
}

export interface SwaggerSource {
  name: string;
  url: string;
}

