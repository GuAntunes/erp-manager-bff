# erp-manager-bff

BFF em Node (Fastify + TypeScript). Expõe `GET /api/health`, agrega `GET /api/v1/sales/:id/workspace` e repassa o demais `/api/v1/*` para o core (`CORE_BASE_URL`).

## Pré-requisitos

- Node.js LTS (20+)
- Core da API acessível na URL definida em `CORE_BASE_URL`

## Configuração

```bash
npm install
cp .env.example .env
```

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `PORT` | `3000` | Porta do BFF |
| `CORE_BASE_URL` | `http://localhost:8080` | Base URL do erp-manager-core |
| `CORS_ORIGIN` | `http://localhost:5173` | Origin permitido no CORS |
| `CORE_REQUEST_TIMEOUT_MS` | `30000` | Timeout das chamadas ao core |

## Executar

**Desenvolvimento** (hot reload):

```bash
npm run dev
```

**Produção local**:

```bash
npm run build
npm start
```

**Verificar tipos**:

```bash
npm run typecheck
```

## Documentação OpenAPI

O contrato fica em `src/static/openapi.yaml` (mesmo padrão do erp-manager-core: arquivo estático como fonte da verdade).

Com o BFF rodando:

| URL | Descrição |
|-----|-----------|
| [http://localhost:3000/openapi.yaml](http://localhost:3000/openapi.yaml) | Especificação OpenAPI 3 |
| [http://localhost:3000/swagger-ui.html](http://localhost:3000/swagger-ui.html) | Redireciona para o Swagger UI |
| [http://localhost:3000/swagger-ui/](http://localhost:3000/swagger-ui/) | Swagger UI |

## Testar

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/openapi.yaml
curl "http://localhost:3000/api/v1/customers?page=0&size=20"
curl http://localhost:3000/api/v1/sales/{id}/workspace
```

Com o core fora do ar, rotas `/api/v1/*` retornam **502**.