(() => {
  const $ = (s) => document.querySelector(s);
  const root = $('.spec-console'), form = $('[data-cmd-form]'), input = document.getElementById('spec-cmd-input');
  const drawer = document.getElementById('spec-console-output'), log = $('[data-cmd-log]');
  if (!root || !form || !input || !drawer || !log) return;
  const data = JSON.parse(root.getAttribute('data-console') || document.getElementById('spec-manifest')?.textContent || '{}');
  const sites = Array.isArray(data.sites) ? data.sites : [];
  const CMDS = ['help', 'whoami', 'pgp', 'status', 'stack', 'cv', 'open', 'clear'];
  const history = [];
  let histIdx = -1;
  const print = (cmdText, bodyText) => {
    const entry = document.createElement('div');
    entry.className = 'console-output__entry';
    const c = document.createElement('p');
    c.className = 'console-output__cmd';
    c.textContent = 'ondra@ondralinek.cz:~$ ' + cmdText;
    const pre = document.createElement('pre');
    pre.className = 'console-output__body';
    pre.textContent = bodyText;
    entry.append(c, pre);
    log.appendChild(entry);
    drawer.hidden = false;
    log.scrollTop = log.scrollHeight;
  };
  const clearDrawer = () => {
    while (log.firstChild) log.removeChild(log.firstChild);
    drawer.hidden = true;
  };
  const handlers = {
    clear: () => { clearDrawer(); },
    help: () => [
      'AVAILABLE COMMANDS:',
      '  help               List commands and keyboard shortcuts',
      '  whoami             Engineer profile, OSVČ details, current position',
      '  pgp --fingerprint  PGP public key fingerprint & verification URL',
      '  status --all       Registered services, stack tags & operational state',
      '  stack              Production languages, databases & hosting setup',
      '  cv --summary       Consulting & engineering dossier summary',
      '  open <target>      Navigate to service (' + sites.map((s) => s.slug).join(', ') + ')',
      '  clear              Clear and dismiss output drawer',
      'KEYS: [/] focus  [Tab] autocomplete  [↑/↓] history  [Esc] dismiss'
    ].join('\n'),
    whoami: () => [
      `${data.fullName || 'Ondřej Línek'} — Senior Backend & Security Engineer (OSVČ)`,
      `Location : ${data.position?.location || 'Czech Republic'}${data.position?.coords ? ` (${data.position.coords})` : ''}`,
      `Contact  : ${data.email || 'me@ondralinek.cz'} | ${data.github || 'https://github.com/ondrej-li'}`,
      'Focus    : 30+ yrs production systems, Go, PostgreSQL, applied crypto, Linux ops.',
      'Telemetry: COFFEE=NOMINAL // Still allergic to unnecessary JS frameworks.'
    ].join('\n'),
    pgp: () => [
      `PGP FINGERPRINT : ${data.pgpFingerprint || 'AC80 B594 7028 B7E2'}`,
      `IDENTITY        : ${data.fullName || 'Ondřej Línek'} <${data.email || 'me@ondralinek.cz'}>`,
      `KEY / DOSSIER   : ${data.pgpUrl || data.cv || 'https://me.ondralinek.cz/'}`
    ].join('\n'),
    stack: () => [
      'LANGUAGES : Go, SQL, Swift / SwiftUI, C, Python, POSIX sh',
      'STORAGE   : PostgreSQL, SQLite, Git-versioned static artifacts',
      'CRYPTO    : TLS 1.3, Hybrid PQ Key Exchange, Ed25519, Passkeys / PGP',
      'HOSTING   : Dedicated ARM64 VPS (Hetzner), Debian Linux, Nginx, systemd'
    ].join('\n'),
    cv: () => [
      'DOSSIER: 30+ years in backend architecture, security engineering & delivery.',
      'Available for selective Go, PostgreSQL & security consulting engagements.',
      `Full dossier: ${data.cv || 'https://me.ondralinek.cz/'} (run "open cv")`
    ].join('\n'),
    status: async () => {
      let list = sites;
      if (data.statusEndpoint) {
        try {
          const r = await fetch(data.statusEndpoint, { headers: { Accept: 'application/json' } });
          if (r.ok) { const j = await r.json(); if (Array.isArray(j.sites)) list = j.sites; }
        } catch (_) {}
      }
      const rows = list.map((s) => `${s.ref}  ${s.domain.padEnd(28)} [${String(s.status).toUpperCase().padEnd(11)}]  ${(s.tech || []).join(', ')}`);
      return `REGISTERED SERVICES (${list.length}) // REV ${data.rev || '2026.12'}\n` + rows.join('\n');
    },
    open: (args) => {
      const target = (args[0] || '').toLowerCase();
      const match = sites.find((s) => s.slug === target || s.domain.toLowerCase().startsWith(target));
      if (!target || !match) return `open: unknown target "${target}". Valid: ${sites.map((s) => s.slug).join(', ')}`;
      window.location.assign(match.url);
      return `Navigating to ${match.url} ...`;
    }
  };

  const run = async (raw) => {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    histIdx = history.length;
    const [cmd, ...args] = line.split(/\s+/);
    const fn = handlers[cmd.toLowerCase()];
    const out = fn ? await fn(args) : `command not found: ${cmd}. Type "help" for available commands.`;
    if (out !== undefined) print(line, out);
  };

  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; run(v); });
  document.querySelectorAll('[data-cmd-run]').forEach((b) => b.addEventListener('click', () => { input.value = ''; run(b.getAttribute('data-cmd-run') || ''); input.focus(); }));
  $('[data-cmd-clear]')?.addEventListener('click', clearDrawer);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); const v = input.value; input.value = ''; run(v); }
    else if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); histIdx = Math.max(0, histIdx - 1); input.value = history[histIdx] || ''; }
    else if (e.key === 'ArrowDown' && history.length) { e.preventDefault(); histIdx = Math.min(history.length, histIdx + 1); input.value = history[histIdx] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const v = input.value.trimStart().toLowerCase();
      const hit = v.startsWith('open ') ? sites.map((s) => 'open ' + s.slug).find((c) => c.startsWith(v)) : CMDS.find((c) => c.startsWith(v));
      if (hit) input.value = hit + (hit === 'open' ? ' ' : '');
    } else if (e.key === 'Escape') { clearDrawer(); input.blur(); }
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); input.focus(); input.select(); }
    else if (e.key === 'Escape' && !drawer.hidden) clearDrawer();
  });
})();
