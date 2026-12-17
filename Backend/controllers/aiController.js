const TASK_MAX_TOKENS = Object.freeze({
  'marketing-mix': 4500,
  positioning: 4000,
  'marketing-budget': 2500,
  'demand-forecast': 2000,
  'problem-analysis': 3000
});
const MAX_PROMPT_BYTES = 30_000;
const REQUEST_LIMIT = 10;
const WINDOW_MS = 60_000;
const MODEL = 'claude-sonnet-5-5';

function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function createAiController({
  fetchImpl = globalThis.fetch,
  getApiKey = () => process.env.ANTHROPIC_API_KEY,
  now = Date.now,
  requestLimit = REQUEST_LIMIT,
  windowMs = WINDOW_MS
} = {}) {
  const requestsByUser = new Map();

  function consumeRequest(userId, res) {
    const currentTime = now();
    for (const [id, usage] of requestsByUser) {
      if (currentTime - usage.startedAt >= windowMs) requestsByUser.delete(id);
    }

    let usage = requestsByUser.get(userId);
    if (!usage || currentTime - usage.startedAt >= windowMs) {
      usage = { startedAt: currentTime, count: 0 };
      requestsByUser.set(userId, usage);
    }
    if (usage.count >= requestLimit) {
      const retryAfter = Math.max(1, Math.ceil((windowMs - (currentTime - usage.startedAt)) / 1000));
      res.set('Retry-After', String(retryAfter));
      res.status(429).json({ error: 'Alcanzaste el límite temporal de solicitudes de IA. Intenta más tarde.' });
      return false;
    }

    usage.count += 1;
    return true;
  }

  return {
    async generate(req, res, next) {
      const task = req.body?.task;
      const prompt = req.body?.prompt;
      if (!Object.prototype.hasOwnProperty.call(TASK_MAX_TOKENS, task)) {
        return res.status(422).json({ error: 'La tarea de IA solicitada no está permitida' });
      }
      if (typeof prompt !== 'string' || !prompt.trim()
        || Buffer.byteLength(prompt, 'utf8') > MAX_PROMPT_BYTES) {
        return res.status(422).json({ error: 'El prompt no es válido o supera el tamaño permitido' });
      }

      const apiKey = getApiKey();
      if (typeof apiKey !== 'string' || !apiKey.trim()) {
        return res.status(503).json({ error: 'El servicio de IA no está configurado en el backend' });
      }
      if (typeof fetchImpl !== 'function') {
        return res.status(503).json({ error: 'El backend requiere Node.js 18 o superior para las funciones de IA' });
      }
      if (!consumeRequest(req.user.id, res)) return undefined;

      const abortController = new AbortController();
      const timeout = setTimeout(() => abortController.abort(), 45_000);
      timeout.unref?.();

      try {
        let providerResponse;
        try {
          providerResponse = await fetchImpl('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              'anthropic-version': '2023-06-01',
              'x-api-key': apiKey
            },
            body: JSON.stringify({
              model: process.env.ANTHROPIC_MODEL?.trim() || MODEL,
              max_tokens: TASK_MAX_TOKENS[task],
              messages: [{ role: 'user', content: prompt }]
            }),
            signal: abortController.signal
          });
        } catch (error) {
          if (error.name === 'AbortError') {
            throw createHttpError(504, 'El proveedor de IA tardó demasiado en responder');
          }
          throw createHttpError(502, 'No se pudo conectar con el proveedor de IA');
        }

        if (!providerResponse.ok) {
          if (providerResponse.status === 429) {
            throw createHttpError(429, 'El proveedor de IA está limitando solicitudes. Intenta más tarde.');
          }
          if (providerResponse.status === 401 || providerResponse.status === 403) {
            throw createHttpError(503, 'La credencial del proveedor de IA no es válida o no tiene acceso');
          }
          throw createHttpError(502, 'El proveedor de IA no pudo completar la solicitud');
        }

        let providerData;
        try {
          providerData = await providerResponse.json();
        } catch {
          throw createHttpError(502, 'El proveedor de IA devolvió una respuesta inválida');
        }

        const text = Array.isArray(providerData.content)
          ? providerData.content
            .filter((block) => block.type === 'text' && typeof block.text === 'string')
            .map((block) => block.text)
            .join('\n')
            .trim()
          : '';
        if (!text) throw createHttpError(502, 'El proveedor de IA devolvió una respuesta sin texto');

        res.json({ text });
      } catch (error) {
        next(error);
      } finally {
        clearTimeout(timeout);
      }
    }
  };
}

const aiController = createAiController();

module.exports = {
  aiController,
  createAiController,
  TASK_MAX_TOKENS,
  MAX_PROMPT_BYTES
};
