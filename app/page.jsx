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
      const f = JSON.parse(localStorage.getItem('soliato-favorites') || '[]');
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

  function addToHistory(u) {
    setHistory(prev => {
      const next = [u, ...prev.filter(x => x !== u)].slice(0, 20);
      localStorage.setItem('soliato-history', JSON.stringify(next));
      return next;
    });
  }

  function removeFromHistory(u) {
    setHistory(prev => {
      const next = prev.filter(x => x !== u);
      localStorage.setItem('soliato-history', JSON.stringify(next));
      return next;
    });
  }

  function clearHistory() {
    setHistory([]);
    localStorage.removeItem('soliato-history');
  }

  function toggleFavorite(u) {
    setFavorites(prev => {
      const next = prev.includes(u) ? prev.filter(x => x !== u) : [u, ...prev];
      localStorage.setItem('soliato-favorites', JSON.stringify(next));
      return next;
    });
  }

  function removeFavorite(u) {
    if (!confirm('Remover dos favoritos?')) return;
    setFavorites(prev => {
      const next = prev.filter(x => x !== u);
      localStorage.setItem('soliato-favorites', JSON.stringify(next));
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

  function goBack() {
    try {
      iframeRef.current?.contentWindow?.history?.back();
      return;
    } catch {}
    // fallback: histórico interno
    if (history.length > 1) {
      const prev = history[1];
      setInputUrl(prev);
      setUrl(prev);
    }
  }

  function goHome() {
    try {
      const origin = new URL(url).origin;
      setInputUrl(origin);
      setUrl(origin);
    } catch {
      setInputUrl('http://127.0.0.1:3001');
      setUrl('http://127.0.0.1:3001');
    }
    setShowRecents(false);
  }

  function toggleRecents() {
    setShowRecents(v => !v);
  }

  return (
    <div className="flex flex-col md:flex-row h-screen">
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
              onClick={() => {
                try { iframeRef.current?.contentWindow?.history?.back(); } catch {}
              }}
              title="Voltar"
            >
              ←
            </button>
            <button
              className="px-2 py-2 bg-slate-700 rounded"
              onClick={() => {
                try { iframeRef.current?.contentWindow?.history?.forward(); } catch {}
              }}
              title="Avançar"
            >
              →
            </button>
            <input
              className="flex-1 bg-slate-800 border border-slate-600 rounded p-2 text-sm"
              value={inputUrl}
              onChange={e => setInputUrl(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') setUrl(inputUrl); }}
            />
            <button
              className="px-3 py-2 bg-indigo-600 rounded font-semibold"
              onClick={() => setUrl(inputUrl)}
            >
              Ir
            </button>
          </div>
          <button
            className="mt-2 w-full py-1 text-xs bg-slate-700 rounded"
            onClick={() => toggleFavorite(url)}
          >
            {favorites.includes(url) ? '★ Remover dos favoritos' : '☆ Adicionar aos favoritos'}
          </button>
        </div>

        {favorites.length > 0 && (
          <div>
            <label className="text-sm font-semibold">Favoritos</label>
            <div className="flex flex-col gap-1 mt-1">
              {favorites.map(f => (
                <div key={f} className="flex items-center gap-1">
                  <button
                    className="flex-1 text-xs text-left truncate bg-slate-800 hover:bg-slate-700 rounded p-1"
                    onClick={() => { setInputUrl(f); setUrl(f); }}
                  >
                    {f}
                  </button>
                  <button
                    className="px-2 py-1 text-xs bg-red-600 rounded"
                    onClick={() => removeFavorite(f)}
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
                    onClick={() => { setInputUrl(h); setUrl(h); }}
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

        <div className="mt-auto text-xs text-slate-500">
          Preview: {url}
        </div>
      </aside>

      {/* Área de preview */}
      <main ref={mainRef} className="flex-1 min-h-0 flex items-center justify-center bg-slate-900 overflow-auto p-4 md:p-8">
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
            style={{
              width: w,
              height: h - 34,
              border: 'none',
              transform: `scale(${effZoom})`,
              transformOrigin: 'top left',
            }}
            title="preview"
          />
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
                  onClick={() => { setInputUrl(h); setUrl(h); setShowRecents(false); }}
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
      </main>
    </div>
  );
}
