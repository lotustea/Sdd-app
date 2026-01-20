import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { generatePRD, generateSPEC, generateBoth, type Provider } from '../services/sdd.js';

const router = Router();

// Validation schemas
const generatePRDSchema = z.object({
  prompt: z.string().min(50, 'Prompt must be at least 50 characters').max(10000, 'Prompt must be at most 10000 characters'),
  provider: z.enum(['claude', 'gemini', 'both']),
});

const generateSPECSchema = z.object({
  prd: z.string().min(100, 'PRD must be at least 100 characters'),
  provider: z.enum(['claude', 'gemini']),
});

// POST /api/generate/prd
router.post('/prd', async (req: Request, res: Response) => {
  try {
    const validation = generatePRDSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: validation.error.format(),
      });
      return;
    }

    const { prompt, provider } = validation.data;

    if (provider === 'both') {
      const results = await generateBoth(prompt);
      res.json({
        results: [
          {
            provider: 'claude',
            content: results.claude.content,
            tokensUsed: results.claude.tokensUsed,
          },
          {
            provider: 'gemini',
            content: results.gemini.content,
            tokensUsed: results.gemini.tokensUsed,
          },
        ],
      });
    } else {
      const result = await generatePRD(prompt, { provider });
      res.json({
        content: result.content,
        provider: result.provider,
        tokensUsed: result.tokensUsed,
      });
    }
  } catch (error) {
    console.error('Error generating PRD:', error);
    res.status(500).json({
      error: 'Failed to generate PRD',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// POST /api/generate/spec
router.post('/spec', async (req: Request, res: Response) => {
  try {
    const validation = generateSPECSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: validation.error.format(),
      });
      return;
    }

    const { prd, provider } = validation.data;

    const result = await generateSPEC(prd, { provider });
    res.json({
      content: result.content,
      provider: result.provider,
      tokensUsed: result.tokensUsed,
    });
  } catch (error) {
    console.error('Error generating SPEC:', error);
    res.status(500).json({
      error: 'Failed to generate SPEC',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export { router as generateRouter };
