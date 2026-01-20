import Anthropic from '@anthropic-ai/sdk';
import { getEnv } from '../config/env.js';

export interface GenerateResult {
  content: string;
  tokensUsed: number;
}

export class AnthropicService {
  private client: Anthropic;

  constructor() {
    const env = getEnv();
    this.client = new Anthropic({
      apiKey: env.ANTHROPIC_API_KEY,
    });
  }

  async generate(systemPrompt: string, userPrompt: string): Promise<GenerateResult> {
    try {
      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 8192,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      });

      const content = response.content[0].type === 'text'
        ? response.content[0].text
        : '';

      return {
        content,
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
      };
    } catch (error) {
      if (error instanceof Anthropic.APIError) {
        throw new Error(`Anthropic API Error (${error.status}): ${error.message}`);
      }
      throw error;
    }
  }
}

// Singleton instance
let instance: AnthropicService | null = null;

export function getAnthropicService(): AnthropicService {
  if (!instance) {
    instance = new AnthropicService();
  }
  return instance;
}
