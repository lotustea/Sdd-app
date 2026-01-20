const API_BASE = '/api';

export type Provider = 'claude' | 'gemini' | 'both';

export interface GenerateResult {
  content: string;
  provider: string;
  tokensUsed: number;
}

export interface GenerateBothResult {
  results: GenerateResult[];
}

export interface ApiError {
  error: string;
  message?: string;
  details?: unknown;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({
      error: 'Unknown error',
      message: response.statusText,
    }));
    throw new Error(error.message || error.error);
  }
  return response.json();
}

export async function generatePRD(
  prompt: string,
  provider: Provider
): Promise<GenerateResult | GenerateBothResult> {
  const response = await fetch(`${API_BASE}/generate/prd`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, provider }),
  });

  return handleResponse(response);
}

export async function generateSPEC(
  prd: string,
  provider: Exclude<Provider, 'both'>
): Promise<GenerateResult> {
  const response = await fetch(`${API_BASE}/generate/spec`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prd, provider }),
  });

  return handleResponse(response);
}

export async function healthCheck(): Promise<{ status: string }> {
  const response = await fetch(`${API_BASE.replace('/api', '')}/health`);
  return handleResponse(response);
}
