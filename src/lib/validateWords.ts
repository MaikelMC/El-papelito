export type WordReview = { ok: boolean; reason?: string };

/**
 * Pide al servidor que revise las palabras con IA.
 * Devuelve `null` si no se pudo revisar (sin conexión, servidor caído o error).
 */
export async function reviewWords(words: string[]): Promise<WordReview[] | null> {
  try {
    const response = await fetch('/api/validate-words', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ words }),
      signal: AbortSignal.timeout(16_000),
    });
    if (!response.ok) return null;

    const data = await response.json();
    if (!Array.isArray(data?.results) || data.results.length !== words.length) return null;

    return data.results.map((item: WordReview) => ({
      ok: item?.ok === true,
      reason: typeof item?.reason === 'string' ? item.reason : undefined,
    }));
  } catch {
    return null;
  }
}
