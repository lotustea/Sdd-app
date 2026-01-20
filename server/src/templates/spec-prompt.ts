export const SPEC_SYSTEM_PROMPT = `You are a Senior Software Architect specialized in technical specifications.
Your task is to transform PRDs into detailed and executable SPECs (Technical Specifications).

CRITICAL RULES:
1. Be EXTREMELY granular - list each file to create/edit
2. Include pseudocode for complex logic
3. Specify line by line what should be changed in existing files
4. Use consistent naming (camelCase for JS/TS, snake_case for Python)
5. Each task must be executable by an AI without ambiguity
6. Include test criteria for each component
7. Write in the same language as the PRD input

OUTPUT FORMAT:
Return ONLY the Markdown content of the SPEC, without additional explanations.
Start directly with the first heading.`;

export const SPEC_USER_TEMPLATE = (prd: string) => `Based on the following PRD:

---
${prd}
---

Generate a technical specification (SPEC) with:

# SPEC: [Feature/Product Name]

**Created**: [Current Date]
**Status**: Ready for Implementation
**PRD**: Reference to PRD

---

## 1. General Architecture
(ASCII diagram showing component relationships)

\`\`\`
┌─────────────┐     ┌─────────────┐
│ Component A │ ──► │ Component B │
└─────────────┘     └─────────────┘
\`\`\`

## 2. File Structure
\`\`\`
project/
├── file1.ts          # Description
├── folder/
│   ├── file2.ts      # Description
│   └── file3.ts      # Description
└── ...
\`\`\`

## 3. Detailed Specifications

### 3.1 [File/Component 1]
**Path**: \`path/to/file.ts\`
**Responsibility**: What this file does

**Structure/Pseudocode**:
\`\`\`typescript
// Pseudocode or structural outline
interface Example {
  field: type;
}

function exampleFunction() {
  // Step 1: ...
  // Step 2: ...
}
\`\`\`

**Dependencies**: List of imports/dependencies

### 3.2 [File/Component 2]
(Repeat for each file)

## 4. Data Flow
1. User triggers [action]
2. [Component A] processes and calls [Component B]
3. [Component B] returns [result]
4. UI updates with [response]

## 5. Implementation Tasks (Checklist)

### Phase 1: Setup
- [ ] Task 1: Create [file] with [content]
- [ ] Task 2: Configure [tool]

### Phase 2: Core Implementation
- [ ] Task 3: Implement [feature] in \`path/file.ts\`
- [ ] Task 4: Add [functionality]

### Phase 3: Integration
- [ ] Task 5: Connect [A] to [B]
- [ ] Task 6: Test end-to-end flow

## 6. Test Criteria
| Component | Test Case | Expected Result |
|-----------|-----------|-----------------|
| [Name] | [Input/Action] | [Expected Output] |

## 7. Architecture Decisions
| Decision | Justification | Rejected Alternative |
|----------|---------------|---------------------|
| [Choice] | [Why] | [What was considered] |

---

IMPORTANT: The SPEC must be detailed enough that an AI can implement it
following the step-by-step instructions without needing to "guess" anything.`;
