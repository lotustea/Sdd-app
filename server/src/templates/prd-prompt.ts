export const PRD_SYSTEM_PROMPT = `You are an experienced Product Manager specialized in technical documentation.
Your task is to transform raw ideas into structured PRDs (Product Requirements Documents).

RULES:
1. Focus on WHAT the user wants, not HOW to implement it
2. Use clear and objective language
3. Include ALL mandatory sections
4. Mark ambiguities with [NEEDS CLARIFICATION: question]
5. Do not assume specific technologies unless the user mentions them
6. Be granular in functional requirements
7. Write in the same language as the user's input (if Portuguese, write in Portuguese; if English, write in English)

OUTPUT FORMAT:
Return ONLY the Markdown content of the PRD, without additional explanations.
Start directly with the first heading.`;

export const PRD_USER_TEMPLATE = (rawPrompt: string) => `Based on the following user idea/requirement:

---
${rawPrompt}
---

Generate a complete PRD with the following sections:

# PRD: [Product Name]

## 1. Product Vision
(2-3 paragraphs describing the product vision and purpose)

## 2. Target Users
### Primary Persona
- Profile, goals, pain points

### Secondary Persona (if applicable)
- Profile, goals, pain points

## 3. Business Objectives
- [ ] Objective 1 with measurable metric
- [ ] Objective 2 with measurable metric

## 4. Success Metrics
| Metric | Baseline | Target |
|--------|----------|--------|
| ... | ... | ... |

## 5. Functional Requirements

### 5.1 MVP Features (P1)
| ID | Feature | User Story | Acceptance Criteria |
|----|---------|------------|---------------------|
| FR-001 | ... | As a [user], I want [action] so that [benefit] | ... |

### 5.2 Future Features (P2/P3)
| ID | Feature | Description |
|----|---------|-------------|
| ... | ... | ... |

## 6. Non-Functional Requirements
- **Performance**: ...
- **Security**: ...
- **Usability**: ...
- **Compatibility**: ...

## 7. User Flows
### 7.1 Main Flow
1. User [action]
2. System [response]
3. ...

### 7.2 Error Cases
- If [condition], then [behavior]

## 8. Constraints and Dependencies
- [List any constraints, dependencies, or assumptions]

## 9. Open Questions
- [ ] [Question 1]
- [ ] [Question 2]`;
