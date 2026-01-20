import { getAnthropicService, type GenerateResult } from './anthropic.js';
import { getGeminiService } from './gemini.js';
import { PRD_SYSTEM_PROMPT, PRD_USER_TEMPLATE } from '../templates/prd-prompt.js';
import { SPEC_SYSTEM_PROMPT, SPEC_USER_TEMPLATE } from '../templates/spec-prompt.js';

export type Provider = 'claude' | 'gemini';

export interface SDDGenerateOptions {
  provider: Provider;
}

export interface SDDResult extends GenerateResult {
  provider: Provider;
}

async function generateWithProvider(
  provider: Provider,
  systemPrompt: string,
  userPrompt: string
): Promise<SDDResult> {
  let result: GenerateResult;

  if (provider === 'claude') {
    const service = getAnthropicService();
    result = await service.generate(systemPrompt, userPrompt);
  } else {
    const service = getGeminiService();
    result = await service.generate(systemPrompt, userPrompt);
  }

  return {
    ...result,
    provider,
  };
}

export async function generatePRD(
  rawPrompt: string,
  options: SDDGenerateOptions
): Promise<SDDResult> {
  const userPrompt = PRD_USER_TEMPLATE(rawPrompt);
  return generateWithProvider(options.provider, PRD_SYSTEM_PROMPT, userPrompt);
}

export async function generateSPEC(
  prdContent: string,
  options: SDDGenerateOptions
): Promise<SDDResult> {
  const userPrompt = SPEC_USER_TEMPLATE(prdContent);
  return generateWithProvider(options.provider, SPEC_SYSTEM_PROMPT, userPrompt);
}

export async function generateBoth(
  rawPrompt: string
): Promise<{ claude: SDDResult; gemini: SDDResult }> {
  const userPrompt = PRD_USER_TEMPLATE(rawPrompt);

  const [claude, gemini] = await Promise.all([
    generateWithProvider('claude', PRD_SYSTEM_PROMPT, userPrompt),
    generateWithProvider('gemini', PRD_SYSTEM_PROMPT, userPrompt),
  ]);

  return { claude, gemini };
}
