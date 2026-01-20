import { GoogleGenAI } from '@google/genai';
import { getEnv } from '../config/env.js';

export interface GenerateResult {
  content: string;
  tokensUsed: number;
}

export class GeminiService {
  private client: GoogleGenAI;

  constructor() {
    const env = getEnv();
    this.client = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
    });
  }

  async generate(systemPrompt: string, userPrompt: string): Promise<GenerateResult> {
    try {
      const response = await this.client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n---\n\n${userPrompt}` }],
          },
        ],
      });

      const content = response.text || '';
      const tokensUsed = response.usageMetadata?.totalTokenCount || 0;

      return {
        content,
        tokensUsed,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Gemini API Error: ${error.message}`);
      }
      throw error;
    }
  }
}

// Singleton instance
let instance: GeminiService | null = null;

export function getGeminiService(): GeminiService {
  if (!instance) {
    instance = new GeminiService();
  }
  return instance;
}
