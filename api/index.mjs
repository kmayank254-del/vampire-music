import worker from '../dist/server/index.js';

const CLOUD_RUN_INQUIRY_URL =
  process.env.INQUIRY_BACKEND_URL ||
  'https://vampire-music-397467625021.asia-southeast1.run.app/api/inquiries';

function readBody(req, maxBytes = 128_000) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size <= maxBytes) chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  try {
    const rawProto = req.headers['x-forwarded-proto'];
    const proto = (Array.isArray(rawProto) ? rawProto[0] : rawProto)?.split(',')[0]?.trim() || 'https';
    const rawHost = req.headers['x-forwarded-host'] || req.headers.host || 'vampiremusic.in';
    const host = (Array.isArray(rawHost) ? rawHost[0] : rawHost).split(',')[0].trim();

    const incoming = new URL(`${proto}://${host}${req.url || '/'}`);
    const rewrittenPath = incoming.searchParams.get('__path');
    if (rewrittenPath !== null) {
      incoming.searchParams.delete('__path');
      incoming.pathname = '/' + rewrittenPath.replace(/^\/+/, '');
    } else if (incoming.pathname === '/api/index.mjs' || incoming.pathname === '/api/index') {
      const orig = req.headers['x-vercel-original-path'] || req.headers['x-invoke-path'];
      if (typeof orig === 'string' && orig.startsWith('/') && !orig.startsWith('/api/index')) {
        incoming.pathname = orig;
      }
    }

    const url = incoming.toString();
    const path = incoming.pathname.replace(/\/$/, '') || '/';
    const method = req.method || 'GET';

    // Forward POST /api/inquiries to the live Cloud Run + Firestore backend so leads persist in vampire-music-db
    if (path === '/api/inquiries' && method === 'POST') {
      const bodyBuf = await readBody(req);
      const targetOrigin = new URL(CLOUD_RUN_INQUIRY_URL).origin;
      const upstream = await fetch(CLOUD_RUN_INQUIRY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': req.headers['content-type'] || 'application/json',
          Origin: targetOrigin,
        },
        body: bodyBuf,
      });
      const outHeaders = {};
      upstream.headers.forEach((value, key) => {
        if (!['content-encoding', 'transfer-encoding', 'connection'].includes(key.toLowerCase())) {
          outHeaders[key] = value;
        }
      });
      res.writeHead(upstream.status, outHeaders);
      res.end(Buffer.from(await upstream.arrayBuffer()));
      return;
    }

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) headers.set(k, v.join(', '));
      else if (typeof v === 'string') headers.set(k, v);
    }

    const body = ['GET', 'HEAD'].includes(method) ? undefined : await readBody(req);
    const webReq = new Request(url, { method, headers, body });
    const webRes = await worker.fetch(webReq, {});

    const outHeaders = {};
    webRes.headers.forEach((value, key) => {
      outHeaders[key] = value;
    });
    res.writeHead(webRes.status, outHeaders);
    if (method === 'HEAD') {
      res.end();
      return;
    }
    res.end(Buffer.from(await webRes.arrayBuffer()));
  } catch (err) {
    console.error('Vercel handler error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
}
