'use client';

import { useState, useRef, useEffect } from 'react';

const DEVICES = {
  // Apple
  'iPhone SE': { w: 375, h: 667, radius: 0, bezel: 8 },
  'iPhone 12/13/14': { w: 390, h: 844, radius: 44, bezel: 12 },
  'iPhone 14 Pro': { w: 393, h: 852, radius: 46, bezel: 12 },
  'iPhone 14 Pro Max': { w: 430, h: 932, radius: 50, bezel: 12 },
  'iPhone 15/15 Pro': { w: 393, h: 852, radius: 46, bezel: 12 },
  'iPhone 15 Pro Max': { w: 430, h: 932, radius: 50, bezel: 12 },
  // Google
  'Pixel 5': { w: 393, h: 851, radius: 28, bezel: 10 },
  'Pixel 7': { w: 412, h: 915, radius: 32, bezel: 10 },
  'Pixel 8': { w: 412, h: 915, radius: 32, bezel: 10 },
  'Pixel 8 Pro': { w: 448, h: 998, radius: 34, bezel: 10 },
  // Samsung
  'Galaxy S21': { w: 360, h: 800, radius: 32, bezel: 9 },
  'Galaxy S23': { w: 360, h: 780, radius: 36, bezel: 9 },
  'Galaxy S24': { w: 360, h: 780, radius: 36, bezel: 9 },
  'Galaxy A54': { w: 412, h: 915, radius: 30, bezel: 9 },
  // Motorola
  'Moto G Power': { w: 412, h: 915, radius: 28, bezel: 9 },
  'Moto Edge 40': { w: 393, h: 873, radius: 32, bezel: 9 },
  // Xiaomi
  'Redmi Note 12': { w: 393, h: 873, radius: 28, bezel: 9 },
  'Xiaomi 13': { w: 414, h: 900, radius: 34, bezel: 9 },
  // Tablet
  'iPad Mini': { w: 744, h: 1133, radius: 18, bezel: 10 },
};

export default function Home() {
  const [device, setDevice] = useState('iPhone 12/13/14');
  const [orientation, setOrientation] = useState('portrait');
  const [zoom, setZoom] = useState(0.7);
  const [autoZoom, setAutoZoom] = useState(true);
  const [avail, setAvail] = useState({ w: 800, h: 800 });
  const [showRecents, setShowRecents] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [labTheme, setLabTheme] = useState('dark');
  const [customCss, setCustomCss] = useState('');
  const [showCss, setShowCss] = useState(false);
  const [showConsole, setShowConsole] = useState(false);
  const [logs, setLogs] = useState([]);
  const [offline, setOffline] = useState(false);
  const [throttle, setThrottle] = useState('off');
  const [favName, setFavName] = useState('');
  const [view, setView] = useState('preview'); // 'projects' | 'preview'
  const [projects, setProjects] = useState([]);
  const [navStack, setNavStack] = useState([]);
  const [navIndex, setNavIndex] = useState(-1);
  const [newProject, setNewProject] = useState({ name: '', cwd: '', port: '3001', command: 'npm run dev' });
  const [runMsg, setRunMsg] = useState('');
  const [url, setUrl] = useState('http://127.0.0.1:3001');
  const [inputUrl, setInputUrl] = useState('http://127.0.0.1:3001');
  const [theme, setTheme] = useState('light');
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const iframeRef = useRef(null);
  const mainRef = useRef(null);

  useEffect(() => {
    try {
      const h = JSON.parse(localStorage.getItem('soliato-history') || '[]');
      const rawFav = JSON.parse(localStorage.getItem('soliato-favorites') || '[]');
      // Migração: favoritos antigos eram só strings (URL).
      const f = rawFav.map(x =>
        typeof x === 'string'
          ? { url: x, name: '', id: x }
          : { ...x, id: x.id || x.url }
      );
      setHistory(h);
      setFavorites(f);
    } catch {}
  }, []);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const r = entries[0].contentRect;
      setAvail({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Rotação automática: acompanha a proporção da janela do navegador.
  useEffect(() => {
    if (!autoRotate) return;
    function sync() {
      setOrientation(window.innerWidth > window.innerHeight ? 'landscape' : 'portrait');
    }
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [autoRotate]);

  // Recebe logs/erros enviados pelo app dentro do iframe.
  useEffect(() => {
    function onMsg(e) {
      const d = e.data;
      if (d && d.type === 'soliato:log') {
        setLogs(prev => [...prev.slice(-99), { ...d, t: Date.now() }]);
      }
    }
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Envia configurações (CSS, rede) para o app no iframe.
  useEffect(() => {
    sendConfig();
  }, [customCss, offline, throttle, url]);

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem('soliato-projects') || '[]');
      setProjects(p);
    } catch {}
  }, []);

  function saveProjects(next) {
    setProjects(next);
    localStorage.setItem('soliato-projects', JSON.stringify(next));
  }

  function addProject() {
    if (!newProject.name || !newProject.cwd) {
      setRunMsg('Preencha nome e caminho do projeto.');
      return;
    }
    const p = { ...newProject, id: Date.now().toString() };
    saveProjects([p, ...projects]);
    setNewProject({ name: '', cwd: '', port: '3001', command: 'npm run dev' });
    setRunMsg('Projeto cadastrado.');
  }

  function removeProject(id) {
    if (!confirm('Remover este projeto?')) return;
    saveProjects(projects.filter(p => p.id !== id));
  }

  async function runProject(p) {
    setRunMsg(`Iniciando ${p.name} na porta ${p.port}...`);
    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cwd: p.cwd, command: p.command, port: p.port }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'erro');
      setRunMsg(`Servidor iniciado (PID ${data.pid}). Abrindo...`);
      setTimeout(() => openProject(p), 2500);
    } catch (e) {
      setRunMsg(`Falha ao iniciar: ${e.message}`);
    }
  }

  function openProject(p) {
    const u = `http://127.0.0.1:${p.port}`;
    navigate(u);
    setView('preview');
  }

  function addToHistory(u) {
    setHistory(prev => {
      const next = [u, ...prev.filter(x => x !== u)].slice(0, 20);
      localStorage.setItem('soliato-history', JSON.stringify(next));
      return next;
    });
  }

  function removeFromHistory(u) {
    if (!confirm('Remover do histórico?')) return;
    setHistory(prev => {
      const next = prev.filter(x => x !== u);
      localStorage.setItem('soliato-history', JSON.stringify(next));
      return next;
    });
  }

  function clearHistory() {
    if (!confirm('Limpar todo o histórico?')) return;
    setHistory([]);
    localStorage.removeItem('soliato-history');
  }

  function isFavorite(u) {
    return favorites.some(f => f.url === u);
  }

  function toggleFavorite(u, name) {
    setFavorites(prev => {
      const exists = prev.some(f => f.url === u);
      const next = exists
        ? prev.filter(f => f.url !== u)
        : [{ url: u, name: name || '', id: Date.now().toString() }, ...prev];
      localStorage.setItem('soliato-favorites', JSON.stringify(next));
      return next;
    });
  }

  function removeFavorite(id) {
    if (!confirm('Remover dos favoritos?')) return;
    setFavorites(prev => {
      const next = prev.filter(f => f.id !== id);
      localStorage.setItem('soliato-favorites', JSON.stringify(next));
      return next;
    });
  }

  const d = DEVICES[device] || DEVICES['iPhone 12/13/14'];
  const w = orientation === 'portrait' ? d.w : d.h;
  const h = orientation === 'portrait' ? d.h : d.w;
  const pad = 32;
  const fitZoom = Math.max(0.15, Math.min(
    (avail.w - pad) / (w + d.bezel * 2),
    (avail.h - pad) / (h + d.bezel * 2),
    1
  ));
  const effZoom = autoZoom ? fitZoom : zoom;

  useEffect(() => {
    if (iframeRef.current) {
      iframeRef.current.src = url;
    }
    if (url) addToHistory(url);
  }, [url]);

  function reload() {
    if (iframeRef.current) iframeRef.current.src = iframeRef.current.src;
  }

  function sendConfig() {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const ms = throttle === '2g' ? 2000 : throttle === '3g' ? 800 : 0;
    try {
      win.postMessage({ type: 'soliato:css', css: customCss }, '*');
      win.postMessage({ type: 'soliato:offline', offline }, '*');
      win.postMessage({ type: 'soliato:throttle', ms }, '*');
    } catch {}
  }

  function navigate(u) {
    setNavStack(prev => {
      const next = prev.slice(0, navIndex + 1);
      next.push(u);
      setNavIndex(next.length - 1);
      return next;
    });
    setInputUrl(u);
    setUrl(u);
  }

  function goBack() {
    // Pede ao app dentro do iframe para voltar (funciona cross-origin via postMessage).
    try {
      iframeRef.current?.contentWindow?.postMessage({ type: 'soliato:back' }, '*');
    } catch {}
    // Fallback: histórico interno do Soliato Lab.
    if (navIndex > 0) {
      const ni = navIndex - 1;
      setNavIndex(ni);
      const u = navStack[ni];
      setInputUrl(u);
      setUrl(u);
    }
  }

  function goForward() {
    try {
      iframeRef.current?.contentWindow?.postMessage({ type: 'soliato:forward' }, '*');
    } catch {}
    if (navIndex < navStack.length - 1) {
      const ni = navIndex + 1;
      setNavIndex(ni);
      const u = navStack[ni];
      setInputUrl(u);
      setUrl(u);
    }
  }

  function goHome() {
    setView('projects');
    setShowRecents(false);
  }

  function toggleRecents() {
    setShowRecents(v => !v);
  }

  return (
    <div
      data-lab={labTheme}
      style={{ background: 'var(--bg)', color: 'var(--text)' }}
      className="flex flex-col md:flex-row h-screen"
    >
      {/* Painel de controles */}
      <aside className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-700 p-4 overflow-y-auto flex flex-col gap-4 max-h-[45vh] md:max-h-none shrink-0">
        <h1 className="text-xl font-bold text-indigo-400">Soliato Lab</h1>
        <p className="text-xs text-slate-400">Simulador mobile em tempo real</p>

        <div>
          <label className="text-sm font-semibold">Dispositivo</label>
          <select
            className="w-full mt-1 bg-slate-800 border border-slate-600 rounded p-2"
            value={device}
            onChange={e => setDevice(e.target.value)}
          >
            {Object.keys(DEVICES).map(k => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold">Orientação</label>
          <div className="flex gap-2 mt-1">
            <button
              className={`flex-1 py-2 rounded ${orientation === 'portrait' ? 'bg-indigo-600' : 'bg-slate-700'}`}
              onClick={() => setOrientation('portrait')}
            >
              Retrato
            </button>
            <button
              className={`flex-1 py-2 rounded ${orientation === 'landscape' ? 'bg-indigo-600' : 'bg-slate-700'}`}
              onClick={() => setOrientation('landscape')}
            >
              Paisagem
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold">Zoom: {Math.round(effZoom * 100)}%</label>
            <label className="flex items-center gap-1 text-xs text-slate-400">
              <input
                type="checkbox"
                checked={autoZoom}
                onChange={e => setAutoZoom(e.target.checked)}
              />
              Auto
            </label>
          </div>
          <input
            type="range"
            min="0.15"
            max="1.2"
            step="0.05"
            value={effZoom}
            disabled={autoZoom}
            onChange={e => { setAutoZoom(false); setZoom(parseFloat(e.target.value)); }}
            className="w-full mt-1 disabled:opacity-40"
          />
        </div>

        <div>
          <label className="text-sm font-semibold">Endereço (navegador mobile)</label>
          <div className="flex gap-1 mt-1">
            <button
              className="px-2 py-2 bg-slate-700 rounded"
              onClick={goBack}
              title="Voltar"
            >
              ←
            </button>
            <button
              className="px-2 py-2 bg-slate-700 rounded"
              onClick={goForward}
              title="Avançar"
            >
              →
            </button>
            <input
              className="flex-1 bg-slate-800 border border-slate-600 rounded p-2 text-sm"
              value={inputUrl}
              onChange={e => setInputUrl(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') navigate(inputUrl); }}
            />
            <button
              className="px-3 py-2 bg-indigo-600 rounded font-semibold"
              onClick={() => navigate(inputUrl)}
            >
              Ir
            </button>
          </div>
          <div className="flex gap-1 mt-2">
            <input
              className="flex-1 bg-slate-800 border border-slate-600 rounded p-1 text-xs"
              placeholder="Nome do favorito (opcional)"
              value={favName}
              onChange={e => setFavName(e.target.value)}
            />
            <button
              className="px-2 py-1 text-xs bg-slate-700 rounded"
              onClick={() => { toggleFavorite(url, favName); setFavName(''); }}
            >
              {isFavorite(url) ? '★ Remover' : '☆ Favoritar'}
            </button>
          </div>
        </div>

        {favorites.length > 0 && (
          <div>
            <label className="text-sm font-semibold">Favoritos</label>
            <div className="flex flex-col gap-1 mt-1">
              {favorites.map(f => (
                <div key={f.id} className="flex items-center gap-1">
                  <button
                    className="flex-1 min-w-0 text-left bg-slate-800 hover:bg-slate-700 rounded p-1"
                    onClick={() => navigate(f.url)}
                    title={f.url}
                  >
                    <span className="block text-xs font-semibold truncate">{f.name || f.url}</span>
                    {f.name && <span className="block text-[10px] text-slate-400 truncate">{f.url}</span>}
                  </button>
                  <button
                    className="px-2 py-1 text-xs bg-red-600 rounded"
                    onClick={() => removeFavorite(f.id)}
                    title="Remover"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div>
            <label className="text-sm font-semibold">Histórico</label>
            <div className="flex flex-col gap-1 mt-1 max-h-32 overflow-y-auto">
              {history.map(h => (
                <div key={h} className="flex items-center gap-1">
                  <button
                    className="flex-1 text-xs text-left truncate bg-slate-800 hover:bg-slate-700 rounded p-1"
                    onClick={() => navigate(h)}
                  >
                    {h}
                  </button>
                  <button
                    className="px-2 py-1 text-xs bg-red-600 rounded"
                    onClick={() => removeFromHistory(h)}
                    title="Remover"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <button
              className="mt-1 w-full py-1 text-xs bg-red-700 rounded"
              onClick={clearHistory}
            >
              Limpar histórico
            </button>
          </div>
        )}

        <div>
          <label className="text-sm font-semibold">Tema</label>
          <div className="flex gap-2 mt-1">
            <button
              className={`flex-1 py-2 rounded ${theme === 'light' ? 'bg-indigo-600' : 'bg-slate-700'}`}
              onClick={() => setTheme('light')}
            >
              Claro
            </button>
            <button
              className={`flex-1 py-2 rounded ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-700'}`}
              onClick={() => setTheme('dark')}
            >
              Escuro
            </button>
          </div>
        </div>

        <button
          className="w-full py-2 bg-slate-700 rounded font-semibold"
          onClick={reload}
        >
          Recarregar preview
        </button>

        <div className="border-t border-slate-700 pt-3 flex flex-col gap-2">
          <label className="text-sm font-semibold">Ferramentas</label>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={autoRotate}
              onChange={e => setAutoRotate(e.target.checked)}
            />
            Girar conforme a janela
          </label>

          <div className="flex gap-2">
            <button
              className={`flex-1 py-1 text-xs rounded ${showCss ? 'bg-indigo-600' : 'bg-slate-700'}`}
              onClick={() => setShowCss(v => !v)}
            >
              CSS
            </button>
            <button
              className={`flex-1 py-1 text-xs rounded ${showConsole ? 'bg-indigo-600' : 'bg-slate-700'}`}
              onClick={() => setShowConsole(v => !v)}
            >
              Console ({logs.length})
            </button>
          </div>

          {showCss && (
            <div className="flex flex-col gap-1">
              <textarea
                className="w-full h-24 bg-slate-900 border border-slate-600 rounded p-2 text-xs font-mono"
                placeholder="CSS para injetar no app..."
                value={customCss}
                onChange={e => setCustomCss(e.target.value)}
              />
              <button
                className="py-1 text-xs bg-indigo-600 rounded"
                onClick={sendConfig}
              >
                Aplicar CSS
              </button>
            </div>
          )}

          <div>
            <label className="text-xs text-slate-400">Rede (simulada)</label>
            <select
              className="w-full mt-1 bg-slate-800 border border-slate-600 rounded p-1 text-xs"
              value={throttle}
              onChange={e => setThrottle(e.target.value)}
            >
              <option value="off">Normal</option>
              <option value="3g">3G — 800ms</option>
              <option value="2g">2G — 2s</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={offline}
              onChange={e => setOffline(e.target.checked)}
            />
            Simular offline
          </label>

          <div>
            <label className="text-xs text-slate-400">Tema do Lab</label>
            <div className="flex gap-2 mt-1">
              <button
                className={`flex-1 py-1 text-xs rounded ${labTheme === 'dark' ? 'bg-indigo-600' : 'bg-slate-700'}`}
                onClick={() => setLabTheme('dark')}
              >
                Escuro
              </button>
              <button
                className={`flex-1 py-1 text-xs rounded ${labTheme === 'light' ? 'bg-indigo-600' : 'bg-slate-700'}`}
                onClick={() => setLabTheme('light')}
              >
                Claro
              </button>
            </div>
          </div>
        </div>

        <div className="mt-auto text-xs text-slate-500">
          Preview: {url}
        </div>
      </aside>

      {/* Área de preview / projetos */}
      <main ref={mainRef} className="flex-1 min-h-0 flex items-center justify-center bg-slate-900 overflow-auto p-4 md:p-8">
        {view === 'projects' ? (
          <div className="w-full max-w-2xl flex flex-col gap-4">
            <h2 className="text-xl font-bold text-indigo-400">Projetos</h2>
            <p className="text-xs text-slate-400">
              Cadastre um projeto, informe o caminho e a porta. O Soliato Lab inicia o servidor e abre o preview.
            </p>

            <div className="bg-slate-800 rounded p-3 flex flex-col gap-2">
              <input
                className="bg-slate-900 border border-slate-600 rounded p-2 text-sm"
                placeholder="Nome do projeto"
                value={newProject.name}
                onChange={e => setNewProject({ ...newProject, name: e.target.value })}
              />
              <input
                className="bg-slate-900 border border-slate-600 rounded p-2 text-sm"
                placeholder="Caminho (ex.: C:\\projetos\\meu-app)"
                value={newProject.cwd}
                onChange={e => setNewProject({ ...newProject, cwd: e.target.value })}
              />
              <div className="flex gap-2">
                <input
                  className="w-24 bg-slate-900 border border-slate-600 rounded p-2 text-sm"
                  placeholder="Porta"
                  value={newProject.port}
                  onChange={e => setNewProject({ ...newProject, port: e.target.value })}
                />
                <input
                  className="flex-1 bg-slate-900 border border-slate-600 rounded p-2 text-sm"
                  placeholder="Comando (ex.: npm run dev)"
                  value={newProject.command}
                  onChange={e => setNewProject({ ...newProject, command: e.target.value })}
                />
              </div>
              <button className="py-2 bg-indigo-600 rounded font-semibold" onClick={addProject}>
                Cadastrar projeto
              </button>
              {runMsg && <p className="text-xs text-emerald-400">{runMsg}</p>}
            </div>

            <div className="flex flex-col gap-2">
              {projects.map(p => (
                <div key={p.id} className="bg-slate-800 rounded p-3 flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <strong className="block text-sm truncate">{p.name}</strong>
                    <span className="text-xs text-slate-400 truncate block">{p.cwd} · porta {p.port}</span>
                  </div>
                  <button className="px-2 py-1 text-xs bg-emerald-600 rounded" onClick={() => runProject(p)}>
                    Rodar
                  </button>
                  <button className="px-2 py-1 text-xs bg-slate-600 rounded" onClick={() => openProject(p)}>
                    Abrir
                  </button>
                  <button className="px-2 py-1 text-xs bg-red-600 rounded" onClick={() => removeProject(p.id)}>
                    ×
                  </button>
                </div>
              ))}
              {projects.length === 0 && (
                <p className="text-xs text-slate-500">Nenhum projeto cadastrado ainda.</p>
              )}
            </div>

            <button className="py-2 bg-slate-700 rounded" onClick={() => setView('preview')}>
              Voltar ao preview
            </button>
          </div>
        ) : (
        <div
          style={{
            width: (w + d.bezel * 2) * effZoom,
            height: (h + d.bezel * 2) * effZoom,
            borderRadius: d.radius * effZoom,
            border: `${d.bezel * effZoom}px solid #1f2937`,
            boxSizing: 'border-box',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
            overflow: 'hidden',
            background: theme === 'dark' ? '#0f172a' : '#ffffff',
            position: 'relative',
          }}
        >
          <iframe
            ref={iframeRef}
            src={url}
            onLoad={sendConfig}
            style={{
              width: w,
              height: h - 34,
              border: 'none',
              transform: `scale(${effZoom})`,
              transformOrigin: 'top left',
            }}
            title="preview"
          />
          {/* Aviso de rede simulada */}
          {offline && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                background: '#dc2626',
                color: '#fff',
                textAlign: 'center',
                fontSize: 11 * effZoom,
                padding: 2 * effZoom,
                zIndex: 60,
              }}
            >
              Sem conexão (simulado)
            </div>
          )}

          {/* Notch simulado */}
          {device.includes('iPhone') && device !== 'iPhone SE' && (
            <div
              style={{
                position: 'absolute',
                top: 8 * effZoom,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 120 * effZoom,
                height: 30 * effZoom,
                background: '#000',
                borderRadius: 20 * effZoom,
                zIndex: 10,
              }}
            />
          )}

          {/* Barra de navegação do sistema (rodapé) */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 34 * effZoom,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18 * effZoom,
              background: 'rgba(0,0,0,0.85)',
              zIndex: 50,
              pointerEvents: 'auto',
            }}
          >
            {device.includes('iPhone') ? (
              <button
                onClick={goHome}
                style={{
                  width: 120 * effZoom,
                  height: 4 * effZoom,
                  borderRadius: 2 * effZoom,
                  background: 'rgba(255,255,255,0.85)',
                  border: 'none',
                  cursor: 'pointer',
                }}
                title="Ir para o início"
              />
            ) : (
              <>
                <button
                  onClick={goBack}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
                  title="Voltar"
                >
                  <svg width={18 * effZoom} height={18 * effZoom} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  onClick={goHome}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
                  title="Home"
                >
                  <svg width={16 * effZoom} height={16 * effZoom} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                  </svg>
                </button>
                <button
                  onClick={toggleRecents}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
                  title="Recentes"
                >
                  <svg width={15 * effZoom} height={15 * effZoom} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
                    <rect x="4" y="4" width="16" height="16" rx="1" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {/* Painel de apps recentes */}
          {showRecents && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(15,23,42,0.95)',
                zIndex: 20,
                padding: 16 * effZoom,
                display: 'flex',
                flexDirection: 'column',
                gap: 8 * effZoom,
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ color: '#e2e8f0', fontSize: 14 * effZoom }}>Recentes</strong>
                <button
                  onClick={() => setShowRecents(false)}
                  style={{ background: 'none', border: 'none', color: '#e2e8f0', fontSize: 16 * effZoom, cursor: 'pointer' }}
                >
                  ×
                </button>
              </div>
              {history.length === 0 && (
                <span style={{ color: '#94a3b8', fontSize: 12 * effZoom }}>Nenhuma página recente.</span>
              )}
              {history.map(h => (
                <button
                  key={h}
                  onClick={() => { navigate(h); setShowRecents(false); }}
                  style={{
                    textAlign: 'left',
                    background: 'rgba(30,41,59,0.9)',
                    border: 'none',
                    borderRadius: 8,
                    color: '#e2e8f0',
                    padding: 8 * effZoom,
                    fontSize: 11 * effZoom,
                    cursor: 'pointer',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {h}
                </button>
              ))}
            </div>
          )}
        </div>
        )}

        {showConsole && (
          <div className="fixed bottom-4 right-4 w-96 max-h-72 bg-black/90 text-slate-200 rounded-lg shadow-2xl z-[60] flex flex-col">
            <div className="flex items-center justify-between px-2 py-1 border-b border-slate-700">
              <strong className="text-xs">Console</strong>
              <div className="flex gap-2">
                <button
                  className="text-xs text-slate-400 hover:text-white"
                  onClick={() => setLogs([])}
                >
                  Limpar
                </button>
                <button
                  className="text-xs text-slate-400 hover:text-white"
                  onClick={() => setShowConsole(false)}
                >
                  ×
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 font-mono text-[11px] flex flex-col gap-1">
              {logs.length === 0 && (
                <span className="text-slate-500">Nenhum log capturado.</span>
              )}
              {logs.map((l, i) => (
                <div key={i} className={l.level === 'error' ? 'text-red-400' : 'text-slate-300'}>
                  <span className="text-slate-500">{new Date(l.t).toLocaleTimeString()}</span>{' '}
                  {l.message}
                  {l.source && (
                    <span className="text-slate-500"> — {l.source}:{l.line}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
