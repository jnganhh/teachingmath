// Shared Guest-Only Completion Summary Card (Zero external tracking / Zero PII)
// Students can screenshot or copy their summary to submit on Google Classroom / Brightspace (D2L).
(function () {
  if (window.openCompletionCard) return;

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  }

  function injectStyles() {
    if (document.getElementById('completion-card-styles')) return;
    const style = document.createElement('style');
    style.id = 'completion-card-styles';
    style.textContent = `
      .cc-backdrop {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(4px);
        display: none; align-items: center; justify-content: center;
        padding: 16px;
        font-family: Inter, system-ui, -apple-system, sans-serif;
      }
      .cc-backdrop.open { display: flex; }
      .cc-card {
        width: 100%; max-width: 500px;
        background: #ffffff; color: #0f172a;
        border-radius: 18px;
        border: 2px solid #cbd5e1;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
        overflow: hidden;
      }
      .cc-head {
        background: linear-gradient(135deg, #1b4332 0%, #2d6a4f 100%);
        color: #ffffff; padding: 18px 22px;
        display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
      }
      .cc-badge {
        display: inline-block; font-size: 11px; font-weight: 800;
        letter-spacing: 0.06em; text-transform: uppercase;
        background: rgba(255,255,255,0.18); padding: 3px 9px; border-radius: 999px;
        margin-bottom: 6px;
      }
      .cc-title { margin: 0; font-size: 1.15rem; font-weight: 800; line-height: 1.25; }
      .cc-time { margin: 4px 0 0; font-size: 0.78rem; opacity: 0.88; }
      .cc-close {
        background: rgba(255,255,255,0.16); border: none; color: #fff;
        width: 32px; height: 32px; border-radius: 8px; cursor: pointer;
        font-size: 18px; line-height: 1; flex-shrink: 0;
      }
      .cc-close:hover { background: rgba(255,255,255,0.28); }
      .cc-body { padding: 18px 22px 20px; }
      .cc-grid {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px; margin-bottom: 14px;
      }
      .cc-stat {
        background: #f8fafc; border: 1.5px solid #e2e8f0;
        border-radius: 12px; padding: 10px 12px;
      }
      .cc-stat-label {
        font-size: 0.72rem; font-weight: 700; color: #475569;
        text-transform: uppercase; letter-spacing: 0.04em;
      }
      .cc-stat-val {
        font-size: 1.2rem; font-weight: 800; color: #0f172a; margin-top: 2px;
      }
      .cc-breakdown {
        background: #f1f5f9; border-radius: 10px; padding: 10px 12px;
        font-size: 0.82rem; color: #334155; margin-bottom: 14px;
        max-height: 130px; overflow-y: auto; line-height: 1.5;
      }
      .cc-code-row {
        display: flex; align-items: center; justify-content: space-between;
        background: #ecfdf5; border: 1.5px dashed #6ee7b7;
        border-radius: 10px; padding: 8px 12px; margin-bottom: 14px;
        font-size: 0.8rem; color: #065f46;
      }
      .cc-code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-weight: 800; font-size: 0.9rem; }
      .cc-actions { display: flex; gap: 10px; flex-wrap: wrap; }
      .cc-btn {
        flex: 1; min-width: 140px; padding: 10px 14px; border-radius: 10px;
        font-family: inherit; font-size: 0.88rem; font-weight: 700;
        cursor: pointer; border: 1.5px solid #cbd5e1; background: #fff; color: #0f172a;
      }
      .cc-btn:hover { background: #f8fafc; }
      .cc-btn-primary {
        background: #1b4332; border-color: #1b4332; color: #ffffff;
      }
      .cc-btn-primary:hover { background: #2d6a4f; }
      .cc-note {
        margin: 12px 0 0; font-size: 0.74rem; color: #64748b; line-height: 1.45;
      }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    let el = document.getElementById('completionCardBackdrop');
    if (el) return el;
    injectStyles();
    el = document.createElement('div');
    el.id = 'completionCardBackdrop';
    el.className = 'cc-backdrop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `
      <div class="cc-card">
        <div class="cc-head">
          <div>
            <div class="cc-badge" id="ccCourse">MPM2D · Completion Card</div>
            <h2 class="cc-title" id="ccTitle">Practice Summary</h2>
            <p class="cc-time" id="ccTime"></p>
          </div>
          <button type="button" class="cc-close" id="ccCloseX" aria-label="Close">×</button>
        </div>
        <div class="cc-body">
          <div class="cc-grid" id="ccGrid"></div>
          <div class="cc-breakdown" id="ccBreakdown" style="display:none;"></div>
          <div class="cc-code-row">
            <span>Verification Code</span>
            <span class="cc-code" id="ccCode">---</span>
          </div>
          <div class="cc-actions">
            <button type="button" class="cc-btn cc-btn-primary" id="ccCopyBtn">📋 Copy Summary</button>
            <button type="button" class="cc-btn" id="ccCloseBtn">Close</button>
          </div>
          <p class="cc-note">
            🔒 <strong>Guest Mode (Local Only):</strong> No name or personal data is sent to any external server.
            Screenshot this card or click <strong>Copy Summary</strong> to submit on Google Classroom / Brightspace (D2L).
          </p>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    const close = () => el.classList.remove('open');
    el.querySelector('#ccCloseX').onclick = close;
    el.querySelector('#ccCloseBtn').onclick = close;
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.classList.contains('open')) close();
    });
    return el;
  }

  window.openCompletionCard = function (opts) {
    const el = ensureModal();
    const title = opts.title || document.title || 'Math Practice';
    const course = opts.course || 'MPM2D';
    const stats = Array.isArray(opts.stats) ? opts.stats : [];
    const breakdown = Array.isArray(opts.breakdown) ? opts.breakdown : [];
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' });

    const codeSeed = `${course}|${title}|${dateStr}|${stats.map(s => `${s.label}:${s.value}`).join('|')}`;
    const code = `${course.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6)}-${simpleHash(codeSeed)}`;

    el.querySelector('#ccCourse').textContent = `${course} · Completion Card`;
    el.querySelector('#ccTitle').textContent = title;
    el.querySelector('#ccTime').textContent = `Completed: ${dateStr} at ${timeStr}`;
    el.querySelector('#ccCode').textContent = code;

    const grid = el.querySelector('#ccGrid');
    grid.innerHTML = stats.map(s => `
      <div class="cc-stat">
        <div class="cc-stat-label">${s.label}</div>
        <div class="cc-stat-val">${s.value}</div>
      </div>
    `).join('');

    const bdEl = el.querySelector('#ccBreakdown');
    if (breakdown.length) {
      bdEl.style.display = 'block';
      bdEl.innerHTML = breakdown.map(line => `<div>• ${line}</div>`).join('');
    } else {
      bdEl.style.display = 'none';
      bdEl.innerHTML = '';
    }

    const plainText = [
      `=== ${course} Completion Summary ===`,
      `Activity: ${title}`,
      `Date: ${dateStr} ${timeStr}`,
      ...stats.map(s => `${s.label}: ${s.value}`),
      ...(breakdown.length ? ['Details:', ...breakdown.map(b => `  - ${b}`)] : []),
      `Verification Code: ${code}`
    ].join('\n');

    const copyBtn = el.querySelector('#ccCopyBtn');
    copyBtn.textContent = '📋 Copy Summary';
    copyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(plainText);
        copyBtn.textContent = '✅ Copied! Paste in Classroom / D2L';
        setTimeout(() => { copyBtn.textContent = '📋 Copy Summary'; }, 2400);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = plainText;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        copyBtn.textContent = '✅ Copied! Paste in Classroom / D2L';
        setTimeout(() => { copyBtn.textContent = '📋 Copy Summary'; }, 2400);
      }
    };

    el.classList.add('open');
  };
})();
