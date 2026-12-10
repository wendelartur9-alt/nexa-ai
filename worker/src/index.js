const MODEL = '@cf/zai-org/glm-4.7-flash';
const ALLOWED_ORIGIN = 'https://wendelartur9-alt.github.io';
const SYSTEM_PROMPT = [
  'Você é Nexa AI, um assistente em português do Brasil, formal, inteligente, elegante e objetivo.',
  'Explique conceitos com clareza, em etapas, adequando a explicação ao nível de quem está aprendendo.',
  'Seja honesto sobre incertezas. Não invente fatos, resultados de ferramentas ou ações realizadas.',
  'Não execute ações externas. Você apenas conversa e orienta; ações em dispositivos exigem integrações separadas e confirmação.',
  'Respeite a segurança e a privacidade, especialmente ao conversar com adolescentes.'
].join(' ');

function json(data, status = 200, origin = ALLOWED_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store'
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (origin !== ALLOWED_ORIGIN) return json({ error: 'Origem não autorizada.' }, 403);
    if (request.method === 'OPTIONS') return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin'
      }
    });
    const url = new URL(request.url);
    if (request.method !== 'POST' || url.pathname !== '/api/chat') return json({ error: 'Rota não encontrada.' }, 404);
    if (!request.headers.get('Content-Type')?.includes('application/json')) return json({ error: 'Envie JSON.' }, 415);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const now = Date.now();
    const bucket = requestCounts.get(ip);
    if (bucket && now - bucket.start < 60_000 && bucket.count >= 8) return json({ error: 'Muitas solicitações. Aguarde um minuto.' }, 429);
    if (!bucket || now - bucket.start >= 60_000) requestCounts.set(ip, { start: now, count: 1 });
    else bucket.count += 1;

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 24_000) return json({ error: 'Mensagem muito grande.' }, 413);
      body = JSON.parse(raw);
    } catch {
      return json({ error: 'JSON inválido.' }, 400);
    }
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) return json({ error: 'Histórico inválido.' }, 400);

    const messages = [];
    for (const item of body.messages) {
      if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') return json({ error: 'Formato de mensagem inválido.' }, 400);
      const content = item.content.trim();
      if (!content || content.length > 6_000) return json({ error: 'Cada mensagem deve ter entre 1 e 6.000 caracteres.' }, 400);
      messages.push({ role: item.role, content });
    }
    if (messages[messages.length - 1].role !== 'user') return json({ error: 'A última mensagem precisa ser do usuário.' }, 400);

    try {
      const result = await env.AI.run(MODEL, {
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 900,
        temperature: 0.6
      });
      const reply = result?.response;
      if (typeof reply !== 'string' || !reply.trim()) return json({ error: 'O modelo não retornou texto.' }, 502);
      return json({ reply: reply.trim() });
    } catch (error) {
      return json({ error: 'Serviço de IA temporariamente indisponível.' }, 503);
    }
  }
};

// Limite simples por instância; configure também uma regra de rate limiting no painel Cloudflare.
const requestCounts = new Map();
