import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const languages = new Set(['en','ur','hi','ar','bn','es','fr','de','it','pt','zh-CN','ja','ko','tr','ru']);
const files = {
  '/': ['index.html', 'text/html'],
  '/style.css': ['style.css', 'text/css'],
  '/app.js': ['app.js', 'text/javascript'],
};
const endpoint = 'https://translation.googleapis.com/language/translate/v2';

function reply(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

export function createTranslationServer({ apiKey = process.env.GOOGLE_TRANSLATE_API_KEY, fetchTranslation = fetch } = {}) {
  return createServer(async (req, res) => {
    const path = req.url.split('?', 1)[0];
    if (req.method === 'GET' && Object.hasOwn(files, path)) {
      const [file, type] = files[path];
      try {
        const content = await readFile(new URL('./' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
        res.end(content);
      } catch {
        reply(res, 500, { error: 'Could not load the page.' });
      }
      return;
    }
    if (req.method !== 'POST' || path !== '/translate') {
      reply(res, 404, { error: 'Page not found.' });
      return;
    }

    let input;
    try {
      let size = 0;
      const chunks = [];
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        size += chunk.length;
        if (size > 65536) {
          reply(res, 413, { error: 'Request is too large.' });
          req.resume();
          return;
        }
        chunks.push(chunk);
      }
      input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      reply(res, 400, { error: 'Send a valid JSON request.' });
      return;
    }

    const { text, source, target } = input ?? {};
    if (typeof text !== 'string' || !text.trim() || text.length > 5000 ||
        (source !== 'auto' && !languages.has(source)) || !languages.has(target) || source === target) {
      reply(res, 400, { error: 'Enter 1–5,000 characters and pick different source and target languages.' });
      return;
    }
    if (!apiKey) {
      reply(res, 503, { error: 'Set GOOGLE_TRANSLATE_API_KEY and restart the server to enable translation.' });
      return;
    }

    const body = { q: text.trim(), target, format: 'text' };
    if (source !== 'auto') body.source = source;
    try {
      const response = await fetchTranslation(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        const error = response.status === 429 ? 'Translation quota reached. Try again later.'
          : [400, 401, 403].includes(response.status) ? 'Check that the API key can access Cloud Translation.'
          : 'The translation service is temporarily unavailable.';
        reply(res, 502, { error });
        return;
      }
      const { data } = await response.json();
      const result = data?.translations?.[0];
      if (typeof result?.translatedText !== 'string') throw new Error('Invalid provider response');
      reply(res, 200, { translation: result.translatedText, detected: result.detectedSourceLanguage });
    } catch {
      reply(res, 502, { error: 'Could not reach the translation service. Please try again.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3000);
  createTranslationServer().listen(port, '127.0.0.1', () => {
    console.log('Translation tool: http://127.0.0.1:' + port);
  });
}
