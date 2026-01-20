# SDD Prompt Refiner

Transform raw prompts into structured documentation following the **Spec Driven Development (SDD)** methodology.

## What is SDD?

SDD (Spec Driven Development) is an "Anti-Vibe Coding" approach that separates **Planning** from **Execution**:

1. **Research Phase** → Generate PRD.md (Product Requirements Document)
2. **Specification Phase** → Generate SPEC.md (Technical Specification)
3. **Implementation Phase** → Execute with clean context

This tool automates phases 1 and 2, preparing everything for Claude Code or similar AI tools.

## Features

- Transform raw ideas into structured PRDs
- Generate granular technical SPECs from PRDs
- Support for multiple AI providers (Claude + Gemini)
- Markdown preview with syntax highlighting
- Download/Copy functionality

## Quick Start

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure API keys

```bash
cp .env.example server/.env
# Edit server/.env with your API keys
```

### 3. Run development servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Project Structure

```
sdd-app/
├── client/          # React frontend (Vite + TypeScript)
├── server/          # Node.js backend (Express + TypeScript)
├── docs/            # SDD documentation for this project
│   ├── PRD.md       # Product Requirements
│   └── SPEC.md      # Technical Specification
└── package.json     # Monorepo scripts
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate/prd` | Generate PRD from raw prompt |
| POST | `/api/generate/spec` | Generate SPEC from PRD |
| GET | `/health` | Health check |

## Tech Stack

**Frontend:** React 18, Vite, TypeScript, TailwindCSS
**Backend:** Node.js, Express, TypeScript
**AI:** Anthropic Claude API, Google Gemini API

## References

- [SDD Methodology - Deborah Folloni](https://dfolloni.substack.com/)
- [GitHub Spec-Kit](https://github.com/github/spec-kit)
- [Anthropic Claude API](https://docs.anthropic.com/)
- [Google Gemini API](https://ai.google.dev/)
