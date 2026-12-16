export class NetworkError extends Error {
  constructor(message = 'Sem ligação à internet. Verifica a rede e tenta novamente.') {
    super(message);
    this.name = 'NetworkError';
  }
}

export function getApiBaseUrl(): string | undefined {
  const url = process.env.EXPO_PUBLIC_API_URL?.trim();
  return url && url.length > 0 ? url : undefined;
}

export function isRemoteApiEnabled(): boolean {
  return Boolean(getApiBaseUrl());
}

/**
 * Executa uma operação assíncrona simulando latência leve quando em modo mock.
 * No 2.º semestre, quando EXPO_PUBLIC_API_URL estiver definido, as chamadas
 * de cada serviço podem delegar diretamente para apiFetch().
 */
export async function simulateMockRequest<T>(
  producer: () => T | Promise<T>,
  options?: { shouldFail?: boolean; delayMs?: number }
): Promise<T> {
  const delayMs = options?.delayMs ?? 120;
  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  if (options?.shouldFail) {
    throw new NetworkError();
  }
  return producer();
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error('EXPO_PUBLIC_API_URL não está configurado.');
  }
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status} em ${path}`);
  }
  return (await response.json()) as T;
}
