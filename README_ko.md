# MCP Swagger Search

Swagger/OpenAPI 문서를 검색하고 탐색하기 위한 MCP (Model Context Protocol) 서버입니다.

**stdio** (로컬) 및 **Streamable HTTP** (원격) 전송 방식을 모두 지원합니다.

## 기능

- 🔍 키워드로 API 엔드포인트 검색
- 📖 상세한 API 명세 조회
- 🌐 여러 전송 모드 지원 (stdio & HTTP)
- 🚀 MSA 환경을 위한 무상태 아키텍처
- 🔄 여러 Swagger 소스 지원

## 설치

```bash
npm install
npm run build
```

## 사용법

### 1. Stdio 전송 방식 (로컬 / Claude Code CLI)

Claude Code CLI를 사용한 로컬 실행:

```bash
# 개발 모드
npm run dev

# 프로덕션 모드
npm start
```

**Claude Code 설정** (`~/.config/claude/claude_desktop_config.json`):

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

### 2. Streamable HTTP 전송 방식 (원격 / MSA)

원격 배포 및 마이크로서비스 아키텍처를 위한 설정:

```bash
# HTTP 전송 방식으로 개발 모드 실행 (기본 포트: 3000)
npm run dev:http

# HTTP 전송 방식으로 프로덕션 모드 실행
npm run start:http

# 커스텀 포트 사용
npm run start:http:custom-port
# 또는
node dist/index.js --http --port=8080
# 또는
MCP_TRANSPORT=http MCP_PORT=8080 node dist/index.js
```

**HTTP 엔드포인트:**

- `POST /mcp` - 메인 MCP 엔드포인트 (JSON-RPC 2.0)
- `GET /health` - 헬스 체크
- `GET /mcp/stream` - SSE 엔드포인트 (향후 사용)

**HTTP 요청 예시:**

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

## 사용 가능한 도구

### 1. `search_api`

키워드로 API 엔드포인트를 검색합니다.

**파라미터:**
- `query` (string): 검색 키워드 (예: "pet", "user", "order")

**예시:**
```json
{
  "name": "search_api",
  "arguments": {
    "query": "pet"
  }
}
```

### 2. `get_api_detail`

특정 API 엔드포인트의 상세 정보를 조회합니다.

**파라미터:**
- `service` (string): 서비스 이름 (예: "petstore")
- `path` (string): API 경로 (예: "/pet/{petId}")
- `method` (string): HTTP 메서드 (예: "GET", "POST")

**예시:**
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

사용 가능한 모든 Swagger 서비스 목록을 조회합니다.

**예시:**
```json
{
  "name": "list_services",
  "arguments": {}
}
```

## 설정

### Swagger 소스 추가하기

`src/index.ts` 파일을 편집하여 Swagger/OpenAPI URL을 추가하세요:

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

### 전송 방식 선택

**우선순위:**
1. CLI 플래그: `--http`
2. 환경 변수: `MCP_TRANSPORT=http`
3. 기본값: `stdio`

**포트 선택:**
1. CLI 플래그: `--port=8080`
2. 환경 변수: `MCP_PORT=8080`
3. 기본값: `3000`

## 아키텍처

```
┌─────────────────────────────────────┐
│         SwaggerMCPServer            │
│   (전송 방식 독립적인 핵심 로직)           │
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

### 왜 Streamable HTTP를 사용하나요?

Streamable HTTP 전송 방식 (MCP spec 2025-03-26)은 마이크로서비스 아키텍처에 이상적입니다:

- ✅ **무상태**: 90% 이상의 사용 사례에서 세션 관리 불필요
- ✅ **확장 가능**: 로드 밸런서를 통한 쉬운 수평 확장
- ✅ **유연함**: 필요시 선택적 세션 지원
- ✅ **클라우드 네이티브**: Kubernetes, 서버리스 등과 호환
- ✅ **단순함**: 단일 엔드포인트, sticky session 불필요

## 개발

```bash
# 의존성 설치
npm install

# 개발 모드 실행 (stdio)
npm run dev

# 개발 모드 실행 (HTTP)
npm run dev:http

# 빌드
npm run build

# 프로덕션 빌드 실행
npm start
```

## 배포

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

## 라이선스

ISC

## 기여하기

기여를 환영합니다! Pull Request를 자유롭게 제출해주세요.
