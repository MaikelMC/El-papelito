/**
 * Revisa las palabras de un jugador con un modelo de IA (OpenRouter).
 * La clave vive solo en el servidor: nunca se envía al navegador.
 */

type Review = { ok: boolean; reason?: string };

const MODEL = process.env.AI_MODEL || 'deepseek/deepseek-v4.1-flash';
const API_KEY = process.env.OPENROUTER_API_KEY || process.env.API_KEY_IA || '';
const MAX_WORDS = 10;
const MAX_LENGTH = 30;

const BASE_PROMPT = `Eres el revisor de palabras de "El Papelito", un juego de palabras por parejas en español.
Recibes las palabras que escribió un jugador, una por línea. Revisa cada una.
Una palabra VÁLIDA es una sola palabra en español, real, bien escrita, concreta y lo bastante específica para que el juego tenga gracia (animales, objetos no obvios, oficios, acciones, lugares, personajes genéricos, conceptos).
Una palabra NO es válida si:
- no existe en español, está mal escrita o es un disparate sin sentido
- es demasiado simple: colores, partes del cuerpo, objetos de casa básicos (mesa, silla, vaso, agua), números, días de la semana, saludos o palabras vacías
- es un nombre propio de persona, marca, obra o lugar concreto (debe ser genérico)
- tiene más de una palabra o lleva números o símbolos
Responde SOLO con JSON válido con esta forma exacta:
{"words":[{"ok":true},{"ok":false,"reason":"motivo corto en español, máximo 60 caracteres"}]}
El array debe tener exactamente el mismo número y orden que las palabras recibidas.`;

const MIME_PROMPT = `
Esta es la ronda de MÍMICA: solo se puede representar con gestos, sin hablar nunca y sin hacer ningún sonido.
Marca además como NO válida cualquier palabra que no se pueda explicar solo con gestos:
- sonidos y onomatopeyas (miau, boom), canciones o ruidos
- palabras que necesiten decir algo o señalar con la voz
- conceptos abstractos imposibles de ver (libertad, respeto, suerte, paciencia, justicia)
Prefiere acciones, animales, oficios, objetos y escenas que se puedan actuar con el cuerpo y las manos.`;

function buildPrompt(mode: unknown): string {
  return mode === 'mime' ? `${BASE_PROMPT}\n${MIME_PROMPT}` : BASE_PROMPT;
}

function send(res: any, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function readBody(req: any): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk: Buffer) => {
      body += chunk.toString('utf8');
      if (body.length > 8_000) {
        reject(new Error('Cuerpo demasiado grande.'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

/** Quita cercas de código y recorta al primer objeto JSON. */
function parseModelJson(raw: string): Review[] | null {
  const clean = raw.replace(/```(?:json)?/gi, '').trim();
  const start = clean.indexOf('{');
  const end = clean.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    const data = JSON.parse(clean.slice(start, end + 1));
    const list = Array.isArray(data?.words) ? data.words : null;
    if (!list) return null;
    return list.map((item: any) => ({
      ok: item?.ok === true,
      reason:
        typeof item?.reason === 'string' && item.reason.trim()
          ? item.reason.trim().slice(0, 90)
          : undefined,
    }));
  } catch {
    return null;
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    send(res, 405, { error: 'Método no permitido.' });
    return;
  }
  if (!API_KEY) {
    send(res, 500, { error: 'Falta la clave de IA en el servidor.' });
    return;
  }

  let words: string[];
  let mode: unknown = 'word';
  try {
    const data = JSON.parse(await readBody(req));
    if (!Array.isArray(data?.words)) {
      send(res, 400, { error: 'Faltan las palabras.' });
      return;
    }
    mode = data?.mode;
    words = data.words
      .filter((w: unknown): w is string => typeof w === 'string')
      .map((w: string) => w.trim())
      .slice(0, MAX_WORDS);
  } catch {
    send(res, 400, { error: 'Petición no válida.' });
    return;
  }

  if (words.length === 0 || words.some((w) => !w || w.length > MAX_LENGTH)) {
    send(res, 400, { error: 'Palabras no válidas.' });
    return;
  }

  let content = '';
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        // OpenRouter (Cloudflare) rechaza peticiones sin User-Agent de navegador.
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
        'HTTP-Referer': 'https://el-papelito.vercel.app',
        'X-Title': 'El Papelito',
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        max_tokens: 600,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildPrompt(mode) },
          { role: 'user', content: words.join('\n') },
        ],
      }),
      signal: AbortSignal.timeout(14_000),
    });

    if (!response.ok) {
      console.error('[validate-words] respuesta', response.status, await response.text());
      send(res, 502, { error: 'La revisión no está disponible.' });
      return;
    }
    const data = await response.json();
    content = data?.choices?.[0]?.message?.content ?? '';
  } catch (error) {
    console.error('[validate-words] error', error);
    send(res, 502, { error: 'La revisión no está disponible.' });
    return;
  }

  const reviews = parseModelJson(content);
  if (!reviews || reviews.length !== words.length) {
    send(res, 502, { error: 'Respuesta de la revisión no válida.' });
    return;
  }

  send(res, 200, { results: reviews });
}
