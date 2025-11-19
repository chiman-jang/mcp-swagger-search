# 원격 MCP 서버 연결 가이드

이 가이드는 HTTP 전송 방식을 사용하여 Claude Desktop을 원격 MCP 서버에 연결하는 방법을 설명합니다.

## 개요

원격 MCP 서버(또는 로컬 HTTP 서버)에 연결할 때, Claude Desktop과 HTTP 엔드포인트 사이의 브리지 역할을 하는 `mcp-remote`를 사용해야 합니다.

## 사전 요구사항

1. Node.js v18 이상 설치
2. HTTP 모드로 실행 중인 MCP 서버
3. Claude Desktop 설치

## 설정 단계

### 1. mcp-remote 전역 설치

```bash
npm install -g mcp-remote
```

### 2. MCP 서버를 HTTP 모드로 시작

```bash
# 로컬 개발용
npm run start:http

# 커스텀 포트 사용
node dist/index.js --http --port=8080

# 또는 환경 변수 사용
MCP_TRANSPORT=http MCP_PORT=8080 node dist/index.js
```

서버는 기본적으로 `http://localhost:3000/mcp`에서 시작됩니다.

### 3. Claude Desktop 설정

Claude Desktop 설정 파일을 편집합니다:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

**Linux**: `~/.config/Claude/claude_desktop_config.json`

다음 설정을 추가합니다:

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

#### Node.js 경로 찾기

**nvm 사용시:**
```bash
which node
# 예시: /Users/username/.nvm/versions/node/v22.17.1/bin/node

# mcp-remote는 같은 디렉토리에 있습니다
# /Users/username/.nvm/versions/node/v22.17.1/bin/mcp-remote
```

**시스템 Node.js 사용시:**
```bash
which mcp-remote
# 예시: /usr/local/bin/mcp-remote
```

#### 완전한 설정 예시 (macOS + nvm)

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

### 4. Claude Desktop 재시작

Claude Desktop을 완전히 종료(창을 닫는 것이 아님)하고 다시 시작합니다.

## 원격 서버에 연결하기

프로덕션 원격 서버의 경우, 단순히 URL을 변경하면 됩니다:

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

### 인증 사용

원격 서버에 인증이 필요한 경우:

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

## 문제 해결

### 1. "Cannot find module 'node:path'" 오류

잘못된 Node.js 버전이 사용되고 있다는 의미입니다. 다음을 확인하세요:
- Node.js v18 이상이 설치되어 있는지 확인
- `env` 섹션의 `PATH`가 올바른 Node.js 버전을 가리키는지 확인
- PATH에서 올바른 Node.js bin 디렉토리가 가장 먼저 나열되어 있는지 확인

### 2. 로그 확인

문제 진단을 위해 Claude Desktop 로그를 확인하세요:

**macOS**: `~/Library/Logs/Claude/mcp-server-mcp-swagger-search.log`

```bash
tail -f ~/Library/Logs/Claude/mcp-server-mcp-swagger-search.log
```

### 3. mcp-remote 수동 테스트

터미널에서 직접 연결을 테스트해보세요:

```bash
/path/to/node/bin/mcp-remote http://localhost:3000/mcp
```

이것이 작동하지만 Claude Desktop에서 실패한다면, 설정 문제입니다.

### 4. MCP 서버 실행 확인

```bash
curl http://localhost:3000/health
# 반환값: {"status":"ok"}
```

## 왜 mcp-remote를 사용하나요?

Claude Desktop은 직접적인 HTTP MCP 서버 연결을 지원하지 않습니다. MCP 서버가 stdio 전송 방식을 사용하는 로컬 프로세스로 실행되어야 합니다.

`mcp-remote`는 브리지 역할을 합니다:
- Claude Desktop을 위해 로컬 프로세스(stdio)로 실행됩니다
- HTTP MCP 서버와 통신합니다
- stdio와 HTTP 전송 방식 간에 변환합니다

이 아키텍처를 통해 다음이 가능합니다:
- MCP 서버를 원격으로 배포
- MCP 서버를 수평적으로 확장
- 클라우드 네이티브 배포 패턴 사용
- 여러 원격 MCP 서버에 연결

## 배포 아키텍처

### 로컬 개발
```
Claude Desktop → mcp-remote → localhost:3000 (MCP Server)
```

### 원격 서버
```
Claude Desktop → mcp-remote → https://api.example.com/mcp (Remote MCP Server)
```

### 로드 밸런싱 (향후)
```
Claude Desktop → mcp-remote → Load Balancer → Multiple MCP Server Instances
```

## 추가 리소스

- [MCP 명세](https://modelcontextprotocol.io/)
- [mcp-remote 문서](https://github.com/modelcontextprotocol/remote)
- [MCP 서버 디버깅](https://modelcontextprotocol.io/docs/tools/debugging)