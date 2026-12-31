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
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Use POST' }));
    return;
  }
  try {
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
  } catch (err) {
    console.error('Vercel /api/inquiries bridge error:', err);
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Could not reach inquiry service. Please try again or use WhatsApp.' }));
  }
}
