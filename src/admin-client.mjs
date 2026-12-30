import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { collection, deleteDoc, doc, getFirestore, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const ADMIN_EMAIL = 'kmayank254@gmail.com';
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo: (u?.providerData || []).map((p) => ({
        providerId: p.providerId,
        email: p.email,
      })),
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const root = document.getElementById('admin-root');
if (root) {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
  }

  let unsub = null;
  let currentLeads = [];
  let flashMessage = '';
  let showOpenInBrowser = window.self !== window.top;

  function renderSignIn(errorText = '') {
    root.innerHTML = `
      <div class="lead-card">
        <h2>Sign in to view Vampire Music inquiries</h2>
        <p>Access is restricted strictly to the verified Vampire Music admin Google account.</p>
        <div class="actions" style="margin-top:.5rem">
          <button type="button" id="admin-signin-btn">Sign in with Google</button>
          ${
            showOpenInBrowser
              ? `<a class="btn secondary" href="${escapeHtml(standaloneUrl.toString())}" target="_blank" rel="noopener noreferrer">Open in Browser to Sign In</a>`
              : ''
          }
        </div>
        ${errorText ? `<p role="alert" style="color:#ffb4c4">${escapeHtml(errorText)}</p>` : ''}
      </div>
    `;
    document.getElementById('admin-signin-btn')?.addEventListener('click', async () => {
      if (standaloneUrl.hostname === '127.0.0.1') {
        standaloneUrl.hostname = 'localhost';
        window.location.replace(standaloneUrl.toString());
        return;
      }
      try {
        await signInWithPopup(auth, new GoogleAuthProvider());
      } catch (err) {
        const code = err?.code || '';
        if (
          code === 'auth/popup-blocked' ||
          code === 'auth/popup-closed-by-user' ||
          code === 'auth/cancelled-popup-request' ||
          code === 'auth/unauthorized-domain'
        ) {
          showOpenInBrowser = true;
        }
        renderSignIn(err instanceof Error ? err.message : 'Sign-in failed.');
      }
    });
  }

  function renderDenied(email) {
    root.innerHTML = `
      <div class="lead-card" role="alert">
        <h2>Access denied</h2>
        <p>Signed in as <strong>${escapeHtml(email)}</strong>. Only the verified studio administrator can access client inquiries.</p>
        <div><button type="button" id="admin-signout-btn" class="btn secondary">Sign out</button></div>
      </div>
    `;
    document.getElementById('admin-signout-btn')?.addEventListener('click', () => signOut(auth));
  }

  function renderInbox(user) {
    const itemsHtml =
      currentLeads.length === 0
        ? `<div class="lead-card"><p>No inquiries recorded yet. New submissions from Contact, Music Distribution, and YouTube Ads forms will appear here live.</p></div>`
        : `<ul class="lead-list">${currentLeads
            .map((item) => {
              const dt = item.createdAtMs ? new Date(item.createdAtMs).toLocaleString('en-IN') : 'Just now';
              return `
                <li class="lead-card" data-id="${escapeHtml(item.id)}">
                  <div class="lead-head">
                    <div>
                      <h3>${escapeHtml(item.name)}</h3>
                      <p>${escapeHtml(item.email)}${item.phone ? ' · ' + escapeHtml(item.phone) : ''} · <small>${escapeHtml(dt)}</small></p>
                    </div>
                    <span class="eyebrow" style="margin:0">${escapeHtml(item.service)}${
                      item.distributionPlan ? ' · ' + escapeHtml(item.distributionPlan) : ''
                    }</span>
                  </div>
                  ${item.project ? `<p><strong>Project / Artist:</strong> ${escapeHtml(item.project)}</p>` : ''}
                  <div class="lead-msg">${escapeHtml(item.message)}</div>
                  <div class="lead-actions">
                    <select aria-label="Lead status" class="lead-status">
                      ${['new', 'contacted', 'in_progress', 'closed']
                        .map(
                          (st) =>
                            `<option value="${st}" ${item.status === st ? 'selected' : ''}>Status: ${st.replace('_', ' ')}</option>`
                        )
                        .join('')}
                    </select>
                    <input type="text" class="lead-notes" maxlength="2000" placeholder="Internal follow-up notes…" value="${escapeHtml(item.adminNotes)}" aria-label="Admin notes">
                    <div class="actions">
                      <button type="button" class="save-lead-btn">Save</button>
                      <button type="button" class="del-lead-btn btn secondary">Delete</button>
                    </div>
                  </div>
                </li>
              `;
            })
            .join('')}</ul>`;

    root.innerHTML = `
      <div class="admin-bar">
        <div>
          <strong>Signed in as ${escapeHtml(user.email)}</strong>
          <p>Total inquiries: ${currentLeads.length}${flashMessage ? ' · ' + escapeHtml(flashMessage) : ''}</p>
        </div>
        <button type="button" id="admin-signout-btn" class="btn secondary">Sign out</button>
      </div>
      ${itemsHtml}
    `;

    document.getElementById('admin-signout-btn')?.addEventListener('click', () => signOut(auth));

    for (const card of root.querySelectorAll('.lead-card[data-id]')) {
      const id = card.getAttribute('data-id');
      const statusEl = card.querySelector('.lead-status');
      const notesEl = card.querySelector('.lead-notes');
      card.querySelector('.save-lead-btn')?.addEventListener('click', async () => {
        try {
          await updateDoc(doc(db, 'inquiries', id), {
            status: statusEl.value,
            adminNotes: notesEl.value.slice(0, 2000),
            updatedAt: serverTimestamp(),
          });
          flashMessage = 'Lead updated';
          renderInbox(user);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
        }
      });
      card.querySelector('.del-lead-btn')?.addEventListener('click', async () => {
        try {
          await deleteDoc(doc(db, 'inquiries', id));
          flashMessage = 'Lead deleted';
          renderInbox(user);
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `inquiries/${id}`);
        }
      });
    }
  }

  onAuthStateChanged(auth, (user) => {
    if (unsub) {
      unsub();
      unsub = null;
    }
    if (!user) {
      currentLeads = [];
      renderSignIn();
      return;
    }
    if (user.email !== ADMIN_EMAIL || !user.emailVerified) {
      currentLeads = [];
      renderDenied(user.email || 'unknown');
      return;
    }

    unsub = onSnapshot(
      collection(db, 'inquiries'),
      (snap) => {
        currentLeads = snap.docs
          .map((d) => {
            const v = d.data();
            return {
              id: d.id,
              name: v.name || '',
              email: v.email || '',
              phone: v.phone || '',
              project: v.project || '',
              service: v.service || '',
              message: v.message || '',
              distributionPlan: v.distributionPlan || '',
              status: v.status || 'new',
              adminNotes: v.adminNotes || '',
              createdAtMs: v.createdAt?.toMillis ? v.createdAt.toMillis() : 0,
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        renderInbox(user);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries')
    );
  });
}
