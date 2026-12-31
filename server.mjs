import http from 'node:http';
import { readFileSync } from 'node:fs';
import { getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import worker from './dist/server/index.js';

const appletConfig = JSON.parse(readFileSync(new URL('./firebase-applet-config.json', import.meta.url), 'utf8'));
const adminApp = getApps().length ? getApps()[0] : initializeApp({ projectId: appletConfig.projectId });
const firestore = getFirestore(adminApp, appletConfig.firestoreDatabaseId);

const firestoreDbAdapter = {
  prepare(sql) {
    return {
      bind(...args) {
        return {
          async run() {
            if (sql.startsWith('INSERT INTO inquiries')) {
              const [name, email, phone, project, service, message, distributionPlan, notificationStatus] = args;
              const docRef = await firestore.collection('inquiries').add({
                name: String(name ?? ''),
                email: String(email ?? ''),
                phone: String(phone ?? ''),
                project: String(project ?? ''),
                service: String(service ?? ''),
                message: String(message ?? ''),
                distributionPlan: String(distributionPlan ?? ''),
                notificationStatus: String(notificationStatus ?? 'unconfigured'),
                status: 'new',
                adminNotes: '',
                createdAt: FieldValue.serverTimestamp(),
                updatedAt: FieldValue.serverTimestamp(),
              });
              return { meta: { last_row_id: docRef.id } };
            }
            if (sql.startsWith('UPDATE inquiries SET notification_status=')) {
              const [state, id] = args;
              await firestore.collection('inquiries').doc(String(id)).update({
                notificationStatus: String(state ?? 'failed'),
                updatedAt: FieldValue.serverTimestamp(),
              });
              return { meta: { changes: 1 } };
            }
            return { meta: {} };
          },
        };
      },
    };
  },
};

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

const env = {
  DB: firestoreDbAdapter,
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
  NOTIFICATION_FROM: process.env.NOTIFICATION_FROM || '',
  NOTIFICATION_TO: process.env.NOTIFICATION_TO || 'support@vampiremusic.in',
};

const server = http.createServer(async (req, res) => {
  try {
    const rawProto = req.headers['x-forwarded-proto'];
    const proto = (Array.isArray(rawProto) ? rawProto[0] : rawProto)?.split(',')[0]?.trim() || 'http';
    const rawHost = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
    const host = (Array.isArray(rawHost) ? rawHost[0] : rawHost).split(',')[0].trim();
    const url = `${proto}://${host}${req.url || '/'}`;

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (Array.isArray(v)) headers.set(k, v.join(', '));
      else if (typeof v === 'string') headers.set(k, v);
    }

    const method = req.method || 'GET';
    const body = ['GET', 'HEAD'].includes(method) ? undefined : await readBody(req);
    const webReq = new Request(url, { method, headers, body });

    const webRes = await worker.fetch(webReq, env);
    const outHeaders = {};
    webRes.headers.forEach((value, key) => {
      outHeaders[key] = value;
    });
    res.writeHead(webRes.status, outHeaders);
    if (method === 'HEAD') {
      res.end();
      return;
    }
    const buf = Buffer.from(await webRes.arrayBuffer());
    res.end(buf);
  } catch (err) {
    console.error('Server error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

const port = Number(process.env.PORT) || 8080;
server.listen(port, '0.0.0.0', () => {
  console.log(`Vampire Music Company server listening on port ${port}`);
});
