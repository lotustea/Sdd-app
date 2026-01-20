import { useState, useCallback } from 'react';
import {
  generatePRD as apiGeneratePRD,
  generateSPEC as apiGenerateSPEC,
  type Provider,
  type GenerateResult,
} from '../services/api';

export type Step = 'input' | 'prd' | 'spec';

interface UseGenerateState {
  step: Step;
  rawPrompt: string;
  prdContent: string | null;
  prdContentAlt: string | null; // For "both" provider comparison
  specContent: string | null;
  selectedProvider: Provider;
  isLoading: boolean;
  error: string | null;
  tokensUsed: number;
}

interface UseGenerateActions {
  setRawPrompt: (prompt: string) => void;
  setProvider: (provider: Provider) => void;
  generatePRD: () => Promise<void>;
  generateSPEC: () => Promise<void>;
  selectPRD: (content: string) => void;
  reset: () => void;
  goBack: () => void;
}

export type UseGenerateReturn = UseGenerateState & UseGenerateActions;

const initialState: UseGenerateState = {
  step: 'input',
  rawPrompt: '',
  prdContent: null,
  prdContentAlt: null,
  specContent: null,
  selectedProvider: 'claude',
  isLoading: false,
  error: null,
  tokensUsed: 0,
};

export function useGenerate(): UseGenerateReturn {
  const [state, setState] = useState<UseGenerateState>(initialState);

  const setRawPrompt = useCallback((prompt: string) => {
    setState((prev) => ({ ...prev, rawPrompt: prompt, error: null }));
  }, []);

  const setProvider = useCallback((provider: Provider) => {
    setState((prev) => ({ ...prev, selectedProvider: provider }));
  }, []);

  const generatePRD = useCallback(async () => {
    if (state.rawPrompt.length < 50) {
      setState((prev) => ({
        ...prev,
        error: 'Prompt must be at least 50 characters',
      }));
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const result = await apiGeneratePRD(state.rawPrompt, state.selectedProvider);

      if ('results' in result) {
        // Both providers
        const claude = result.results.find((r) => r.provider === 'claude');
        const gemini = result.results.find((r) => r.provider === 'gemini');

        setState((prev) => ({
          ...prev,
          isLoading: false,
          step: 'prd',
          prdContent: claude?.content || null,
          prdContentAlt: gemini?.content || null,
          tokensUsed: result.results.reduce((sum, r) => sum + r.tokensUsed, 0),
        }));
      } else {
        // Single provider
        setState((prev) => ({
          ...prev,
          isLoading: false,
          step: 'prd',
          prdContent: result.content,
          prdContentAlt: null,
          tokensUsed: result.tokensUsed,
        }));
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to generate PRD',
      }));
    }
  }, [state.rawPrompt, state.selectedProvider]);

  const generateSPEC = useCallback(async () => {
    if (!state.prdContent) {
      setState((prev) => ({ ...prev, error: 'No PRD content to generate SPEC from' }));
      return;
    }

    const provider = state.selectedProvider === 'both' ? 'claude' : state.selectedProvider;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const result = await apiGenerateSPEC(state.prdContent, provider);

      setState((prev) => ({
        ...prev,
        isLoading: false,
        step: 'spec',
        specContent: result.content,
        tokensUsed: prev.tokensUsed + result.tokensUsed,
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to generate SPEC',
      }));
    }
  }, [state.prdContent, state.selectedProvider]);

  const selectPRD = useCallback((content: string) => {
    setState((prev) => ({ ...prev, prdContent: content }));
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const goBack = useCallback(() => {
    setState((prev) => {
      if (prev.step === 'spec') {
        return { ...prev, step: 'prd', specContent: null };
      }
      if (prev.step === 'prd') {
        return { ...prev, step: 'input', prdContent: null, prdContentAlt: null };
      }
      return prev;
    });
  }, []);

  return {
    ...state,
    setRawPrompt,
    setProvider,
    generatePRD,
    generateSPEC,
    selectPRD,
    reset,
    goBack,
  };
}
