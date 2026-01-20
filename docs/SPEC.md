# SPEC: SDD Prompt Refiner

**Created**: 2026-01-20
**Status**: Ready for Implementation
**PRD**: [docs/PRD.md](./PRD.md)

---

## 1. Arquitetura Geral

```
┌─────────────────┐     HTTP/REST      ┌─────────────────┐
│                 │ ◄────────────────► │                 │
│  React Client   │                    │  Node Server    │
│  (Vite + TS)    │                    │  (Express + TS) │
│                 │                    │                 │
└─────────────────┘                    └────────┬────────┘
                                                │
                                    ┌───────────┴───────────┐
                                    │                       │
                              ┌─────▼─────┐           ┌─────▼─────┐
                              │ Anthropic │           │  Google   │
                              │ Claude API│           │ Gemini API│
                              └───────────┘           └───────────┘
```

---

## 2. Estrutura de Arquivos a Criar

### 2.1 Root (Monorepo)

```
/home/user/Sdd-app/
├── package.json              # Scripts do monorepo
├── .gitignore
├── .env.example              # Template de variaveis
├── README.md
├── docs/
│   ├── PRD.md
│   └── SPEC.md
├── client/                   # Frontend
└── server/                   # Backend
```

### 2.2 Backend (server/)

```
server/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts              # Entry point, Express setup
│   ├── config/
│   │   └── env.ts            # Validacao de env vars
│   ├── routes/
│   │   └── generate.ts       # POST /api/generate
│   ├── services/
│   │   ├── anthropic.ts      # Claude API wrapper
│   │   ├── gemini.ts         # Gemini API wrapper
│   │   └── sdd.ts            # Logica de geracao SDD
│   └── templates/
│       ├── prd-prompt.ts     # Prompt para gerar PRD
│       └── spec-prompt.ts    # Prompt para gerar SPEC
```

### 2.3 Frontend (client/)

```
client/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
├── src/
│   ├── main.tsx              # Entry point
│   ├── App.tsx               # Componente principal
│   ├── index.css             # Tailwind imports
│   ├── components/
│   │   ├── PromptInput.tsx   # Textarea para input
│   │   ├── ProviderSelect.tsx# Selecao Claude/Gemini
│   │   ├── MarkdownViewer.tsx# Renderizador MD
│   │   ├── ActionButtons.tsx # Download/Copy
│   │   └── LoadingState.tsx  # Skeleton/Spinner
│   ├── hooks/
│   │   └── useGenerate.ts    # Hook para chamadas API
│   └── services/
│       └── api.ts            # Fetch wrapper
```

---

## 3. Especificacoes Tecnicas

### 3.1 Backend - Entry Point (server/src/index.ts)

```typescript
// Pseudocodigo estrutural

import express from 'express';
import cors from 'cors';
import { generateRouter } from './routes/generate';
import { validateEnv } from './config/env';

// 1. Validar variaveis de ambiente
validateEnv();

// 2. Criar app Express
const app = express();

// 3. Middlewares
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

// 4. Rotas
app.use('/api', generateRouter);

// 5. Health check
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// 6. Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

### 3.2 Backend - Rota de Geracao (server/src/routes/generate.ts)

```typescript
// Endpoints:
// POST /api/generate/prd   - Gera PRD a partir do prompt bruto
// POST /api/generate/spec  - Gera SPEC a partir do PRD

interface GenerateRequest {
  prompt: string;           // Prompt bruto do usuario
  provider: 'claude' | 'gemini' | 'both';
  existingPrd?: string;     // Para geracao de SPEC
}

interface GenerateResponse {
  content: string;          // Markdown gerado
  provider: string;         // Qual IA gerou
  tokensUsed: number;       // Para tracking de custos
}

// Validacoes:
// - prompt: minimo 50 caracteres, maximo 10000
// - provider: enum valido
```

### 3.3 Backend - Servico Anthropic (server/src/services/anthropic.ts)

```typescript
import Anthropic from '@anthropic-ai/sdk';

export class AnthropicService {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async generate(systemPrompt: string, userPrompt: string): Promise<{
    content: string;
    tokensUsed: number;
  }> {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8192,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    return {
      content: response.content[0].type === 'text'
        ? response.content[0].text
        : '',
      tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
    };
  }
}
```

### 3.4 Backend - Servico Gemini (server/src/services/gemini.ts)

```typescript
import { GoogleGenAI } from '@google/genai';

export class GeminiService {
  private client: GoogleGenAI;

  constructor() {
    this.client = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  async generate(systemPrompt: string, userPrompt: string): Promise<{
    content: string;
    tokensUsed: number;
  }> {
    const response = await this.client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }
      ],
    });

    return {
      content: response.text || '',
      tokensUsed: response.usageMetadata?.totalTokenCount || 0,
    };
  }
}
```

### 3.5 Backend - Templates de Prompt

#### PRD Prompt (server/src/templates/prd-prompt.ts)

```typescript
export const PRD_SYSTEM_PROMPT = `
Voce e um Product Manager experiente especializado em documentacao tecnica.
Sua tarefa e transformar ideias brutas em PRDs (Product Requirements Documents) estruturados.

REGRAS:
1. Foque em O QUE o usuario quer, nao em COMO implementar
2. Use linguagem clara e objetiva
3. Inclua TODAS as secoes obrigatorias
4. Marque ambiguidades com [NEEDS CLARIFICATION: pergunta]
5. Nao assuma tecnologias especificas a menos que o usuario mencione
6. Seja granular nos requisitos funcionais

FORMATO DE SAIDA:
Retorne APENAS o conteudo Markdown do PRD, sem explicacoes adicionais.
`;

export const PRD_USER_TEMPLATE = (rawPrompt: string) => `
Baseado na seguinte ideia/requisito do usuario:

---
${rawPrompt}
---

Gere um PRD completo com as seguintes secoes:

1. Visao do Produto (2-3 paragrafos)
2. Usuarios Alvo (com personas)
3. Objetivos de Negocio (lista com metricas)
4. Metricas de Sucesso (tabela)
5. Requisitos Funcionais MVP (tabela: ID, Feature, User Story, Criterios)
6. Requisitos Nao-Funcionais
7. Fluxos de Usuario (passo a passo)
8. Restricoes e Dependencias
9. Questoes em Aberto
`;
```

#### SPEC Prompt (server/src/templates/spec-prompt.ts)

```typescript
export const SPEC_SYSTEM_PROMPT = `
Voce e um Arquiteto de Software Senior especializado em especificacoes tecnicas.
Sua tarefa e transformar PRDs em SPECs (Technical Specifications) detalhadas e executaveis.

REGRAS CRITICAS:
1. Seja EXTREMAMENTE granular - liste cada arquivo a criar/editar
2. Inclua pseudocodigo para logicas complexas
3. Especifique linha por linha o que deve ser alterado em arquivos existentes
4. Use nomenclatura consistente (camelCase para JS/TS, snake_case para Python)
5. Cada tarefa deve ser executavel por uma IA sem ambiguidade
6. Inclua criterios de teste para cada componente

FORMATO DE SAIDA:
Retorne APENAS o conteudo Markdown do SPEC, sem explicacoes adicionais.
`;

export const SPEC_USER_TEMPLATE = (prd: string) => `
Baseado no seguinte PRD:

---
${prd}
---

Gere uma especificacao tecnica (SPEC) com:

1. Arquitetura Geral (diagrama ASCII)
2. Estrutura de Arquivos (tree completa)
3. Para CADA arquivo:
   - Caminho completo
   - Responsabilidade
   - Pseudocodigo ou estrutura
   - Dependencias
4. Fluxo de Dados
5. Tarefas de Implementacao (checklist ordenado)
6. Criterios de Teste

IMPORTANTE: O SPEC deve ser tao detalhado que uma IA consegue implementar
seguindo as instrucoes passo-a-passo sem precisar "adivinhar" nada.
`;
```

### 3.6 Frontend - Componente Principal (client/src/App.tsx)

```tsx
// Estrutura do App

// Estados:
// - rawPrompt: string (input do usuario)
// - provider: 'claude' | 'gemini' | 'both'
// - prdContent: string | null
// - specContent: string | null
// - isLoading: boolean
// - error: string | null
// - step: 'input' | 'prd' | 'spec'

// Layout:
// ┌────────────────────────────────────────────┐
// │  Header: "SDD Prompt Refiner"              │
// ├────────────────────────────────────────────┤
// │  Steps: [1. Input] → [2. PRD] → [3. SPEC]  │
// ├────────────────────────────────────────────┤
// │                                            │
// │  Step 1: PromptInput + ProviderSelect      │
// │  Step 2: MarkdownViewer (PRD) + Actions    │
// │  Step 3: MarkdownViewer (SPEC) + Actions   │
// │                                            │
// ├────────────────────────────────────────────┤
// │  Footer: Links + Credits                   │
// └────────────────────────────────────────────┘
```

### 3.7 Frontend - Hook de Geracao (client/src/hooks/useGenerate.ts)

```typescript
// Interface do hook

interface UseGenerateReturn {
  generatePrd: (prompt: string, provider: Provider) => Promise<void>;
  generateSpec: (prd: string, provider: Provider) => Promise<void>;
  prdContent: string | null;
  specContent: string | null;
  isLoading: boolean;
  error: string | null;
  reset: () => void;
}

// Implementacao usa fetch para POST /api/generate/*
// Trata erros e atualiza estados
```

---

## 4. Variaveis de Ambiente

### .env.example

```bash
# Server
PORT=3001
NODE_ENV=development

# API Keys (OBRIGATORIAS)
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=AIza...

# Client URL (para CORS)
CLIENT_URL=http://localhost:5173
```

---

## 5. Dependencias

### server/package.json

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "@anthropic-ai/sdk": "^0.39.0",
    "@google/genai": "^1.0.0",
    "dotenv": "^16.3.1",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/node": "^20.10.0",
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "tsx": "^4.7.0"
  }
}
```

### client/package.json

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-markdown": "^9.0.1",
    "remark-gfm": "^4.0.0"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/react": "^18.2.45",
    "@types/react-dom": "^18.2.18",
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.10",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.32",
    "autoprefixer": "^10.4.16"
  }
}
```

---

## 6. Tarefas de Implementacao (Checklist)

### Fase 1: Setup do Projeto
- [ ] Criar package.json root com scripts do monorepo
- [ ] Criar .gitignore
- [ ] Criar .env.example
- [ ] Criar README.md basico

### Fase 2: Backend
- [ ] Inicializar server/package.json
- [ ] Configurar TypeScript (tsconfig.json)
- [ ] Criar server/src/config/env.ts
- [ ] Criar server/src/index.ts (Express setup)
- [ ] Criar server/src/services/anthropic.ts
- [ ] Criar server/src/services/gemini.ts
- [ ] Criar server/src/templates/prd-prompt.ts
- [ ] Criar server/src/templates/spec-prompt.ts
- [ ] Criar server/src/services/sdd.ts
- [ ] Criar server/src/routes/generate.ts
- [ ] Testar endpoints com curl

### Fase 3: Frontend
- [ ] Inicializar projeto Vite + React + TS
- [ ] Configurar TailwindCSS
- [ ] Criar client/src/services/api.ts
- [ ] Criar client/src/hooks/useGenerate.ts
- [ ] Criar client/src/components/PromptInput.tsx
- [ ] Criar client/src/components/ProviderSelect.tsx
- [ ] Criar client/src/components/MarkdownViewer.tsx
- [ ] Criar client/src/components/ActionButtons.tsx
- [ ] Criar client/src/components/LoadingState.tsx
- [ ] Criar client/src/App.tsx (integracao)
- [ ] Estilizar com Tailwind

### Fase 4: Integracao e Polish
- [ ] Testar fluxo completo end-to-end
- [ ] Adicionar tratamento de erros
- [ ] Adicionar feedback visual (toasts)
- [ ] Revisar responsividade mobile

---

## 7. Criterios de Teste

### Backend
1. `POST /api/generate/prd` com prompt valido retorna Markdown
2. `POST /api/generate/spec` com PRD valido retorna Markdown
3. Request sem API key configurada retorna erro 500 descritivo
4. Request com prompt muito curto retorna erro 400
5. Timeout de 60s e respeitado

### Frontend
1. Usuario consegue digitar prompt no textarea
2. Selecao de provider funciona
3. Botao "Gerar PRD" dispara request e mostra loading
4. PRD gerado e renderizado corretamente
5. Botao "Copiar" copia para clipboard
6. Botao "Download" baixa arquivo .md
7. Fluxo completo PRD -> SPEC funciona

---

## 8. Decisoes de Arquitetura

| Decisao | Justificativa |
|---------|---------------|
| Monorepo simples | Facilita desenvolvimento, compartilhamento de tipos |
| Express (nao Fastify) | Mais familiar, ampla documentacao |
| Vite (nao CRA) | Mais rapido, moderno, melhor DX |
| TailwindCSS | Produtividade, sem CSS-in-JS overhead |
| Sem banco de dados (MVP) | Simplifica, usuarios salvam arquivos localmente |
| Streaming opcional (P2) | MVP funciona com response completa |

---

## Proximos Passos

Com este SPEC, a implementacao pode comecar imediatamente.
Cada tarefa do checklist e autocontida e executavel sequencialmente.
