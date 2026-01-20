# PRD: SDD Prompt Refiner

## 1. Visao do Produto

O **SDD Prompt Refiner** e uma aplicacao web que transforma prompts brutos em documentacao estruturada seguindo a metodologia Spec Driven Development (SDD). A ferramenta automatiza as fases de Pesquisa e Especificacao do SDD, gerando arquivos PRD.md e SPEC.md prontos para uso no Claude Code.

### Proposta de Valor
- Elimina o "Vibe Coding" ao forcar planejamento antes da execucao
- Reduz alucinacoes da IA ao separar contextos (Research -> Spec -> Code)
- Gera documentacao padronizada e reutilizavel
- Suporta multiplos provedores de IA (Anthropic Claude + Google Gemini)

---

## 2. Usuarios Alvo

### Persona Principal: Desenvolvedor que usa IA
- **Perfil**: Dev junior a senior que usa Claude Code, Cursor, ou similar
- **Dor**: Projetos que comecam rapido mas viram "espaguete"
- **Objetivo**: Ter um fluxo estruturado para usar IA em projetos reais
- **Comportamento**: Ja conhece "Vibe Coding" e quer algo melhor

### Persona Secundaria: Tech Lead / Arquiteto
- **Perfil**: Responsavel por padroes de codigo da equipe
- **Dor**: Desenvolvedores gerando codigo inconsistente com IA
- **Objetivo**: Padronizar o uso de IA na equipe

---

## 3. Objetivos de Negocio

- [ ] Permitir que usuarios transformem ideias brutas em specs estruturadas
- [ ] Reduzir tempo de debug em projetos gerados por IA em 50%+
- [ ] Criar uma ferramenta que "ensina" boas praticas de SDD pelo uso

---

## 4. Metricas de Sucesso

| Metrica | Target |
|---------|--------|
| Tempo para gerar PRD + SPEC | < 2 minutos |
| Taxa de specs que funcionam "one-shot" | > 70% |
| Satisfacao do usuario | > 4/5 estrelas |

---

## 5. Requisitos Funcionais

### 5.1 Features MVP (P1)

| ID | Feature | User Story | Criterios de Aceitacao |
|----|---------|------------|------------------------|
| FR-001 | Input de Prompt Bruto | Como usuario, quero inserir minha ideia em texto livre | Textarea com no minimo 500 caracteres, validacao de input |
| FR-002 | Selecao de Provedor IA | Como usuario, quero escolher entre Claude e Gemini | Dropdown com opcoes, possibilidade de usar ambos |
| FR-003 | Geracao de PRD | Como usuario, quero que a IA gere um PRD estruturado | PRD segue template padrao, inclui todas as secoes obrigatorias |
| FR-004 | Geracao de SPEC | Como usuario, quero que a IA gere um SPEC baseado no PRD | SPEC e granular, inclui pseudocodigo e arquivos a criar |
| FR-005 | Visualizacao Markdown | Como usuario, quero ver o resultado formatado | Renderizacao Markdown com syntax highlighting |
| FR-006 | Download dos Arquivos | Como usuario, quero baixar PRD.md e SPEC.md | Botoes de download individuais e ZIP |
| FR-007 | Copiar para Clipboard | Como usuario, quero copiar o conteudo rapidamente | Botao de copiar com feedback visual |

### 5.2 Features Futuras (P2)

| ID | Feature | Descricao |
|----|---------|-----------|
| FR-008 | Historico de Geracoes | Salvar prompts e resultados anteriores |
| FR-009 | Templates Customizados | Usuario define seu proprio formato de PRD/SPEC |
| FR-010 | Integracao GitHub | Push direto para repositorio |
| FR-011 | Modo Comparacao | Comparar output Claude vs Gemini lado a lado |

---

## 6. Requisitos Nao-Funcionais

### Performance
- Tempo de resposta da API: < 30 segundos para geracao completa
- Interface responsiva durante streaming

### Seguranca
- API keys armazenadas apenas no backend (.env)
- Nenhuma key exposta no frontend
- HTTPS obrigatorio em producao

### Usabilidade
- Interface minimalista e intuitiva
- Feedback visual durante processamento (loading states)
- Mensagens de erro claras

### Compatibilidade
- Browsers: Chrome, Firefox, Safari, Edge (ultimas 2 versoes)
- Mobile-friendly (responsive design)

---

## 7. Fluxos de Usuario

### 7.1 Fluxo Principal: Gerar PRD + SPEC

```
1. Usuario acessa a aplicacao
2. Usuario insere prompt bruto no textarea
3. Usuario seleciona provedor(es) de IA
4. Usuario clica em "Gerar PRD"
5. Sistema exibe loading com streaming do texto
6. Sistema exibe PRD.md formatado
7. Usuario revisa e edita se necessario
8. Usuario clica em "Gerar SPEC"
9. Sistema gera SPEC.md baseado no PRD
10. Usuario baixa os arquivos ou copia para clipboard
```

### 7.2 Fluxo Alternativo: Usar Ambas IAs

```
1-4. (igual ao principal)
5. Sistema gera PRD com Claude
6. Sistema gera PRD com Gemini em paralelo
7. Usuario compara e escolhe o melhor
8. (continua do passo 8 do fluxo principal)
```

### 7.3 Casos de Erro

- **API Key invalida**: Exibir mensagem clara pedindo configuracao
- **Timeout**: Permitir retry, manter input do usuario
- **Rate limit**: Informar usuario e sugerir trocar de provedor

---

## 8. Stack Tecnica

### Frontend
- **React 18** com Vite
- **TypeScript** para type safety
- **TailwindCSS** para estilizacao
- **react-markdown** para renderizacao

### Backend
- **Node.js** com Express
- **TypeScript**
- **@anthropic-ai/sdk** para Claude API
- **@google/genai** para Gemini API

### Estrutura de Pastas

```
sdd-app/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── App.tsx
│   └── package.json
├── server/                 # Backend Node
│   ├── src/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── templates/
│   │   └── index.ts
│   └── package.json
├── docs/                   # Documentacao SDD
│   ├── PRD.md
│   └── SPEC.md
└── package.json            # Monorepo root
```

---

## 9. Restricoes

- Dependencia de APIs externas (Claude, Gemini)
- Custos de API baseados em uso de tokens
- Limite de contexto das LLMs (~200K tokens)

---

## 10. Questoes em Aberto

- [ ] Implementar autenticacao de usuarios? (P2)
- [ ] Oferecer tier gratuito com limites? (P2)
- [ ] Adicionar mais provedores (OpenAI, Mistral)? (P3)

---

## Referencias

- [Metodologia SDD - Deborah Folloni](https://dfolloni.substack.com/)
- [GitHub Spec-Kit](https://github.com/github/spec-kit)
- [Anthropic Claude API](https://docs.anthropic.com/)
- [Google Gemini API](https://ai.google.dev/)
