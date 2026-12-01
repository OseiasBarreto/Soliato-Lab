'use client';

import { useState } from 'react';

const MENU = [
  {
    name: 'Kumo Roll',
    desc: 'Salmão, cream cheese e cebolinha',
    price: 'R$ 38',
  },
  {
    name: 'Nigiri de Atum',
    desc: 'Atum fresco sobre arroz temperado',
    price: 'R$ 26',
  },
  {
    name: 'Sashimi Premium',
    desc: 'Oito fatias de peixe selecionado',
    price: 'R$ 52',
  },
  {
    name: 'Temaki de Salmão',
    desc: 'Cone crocante, salmão e gergelim',
    price: 'R$ 29',
  },
  {
    name: 'Combinado Kumo',
    desc: 'Vinte e quatro peças selecionadas',
    price: 'R$ 96',
  },
  {
    name: 'Hot Roll',
    desc: 'Salmão empanado com molho tarê',
    price: 'R$ 34',
  },
];

function IconFish({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 12c3.5-4 8-6 13-6 2.2 0 4 .8 5 2-1 1.2-2.8 2-5 2-5 0-9.5-2-13-6" />
      <path d="M3 12c3.5 4 8 6 13 6 2.2 0 4-.8 5-2-1-1.2-2.8-2-5-2-5 0-9.5 2-13 6" />
      <circle cx="17.5" cy="11" r=".6" fill="currentColor" />
    </svg>
  );
}

function IconBike({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="5.5" cy="17.5" r="3.5" />
      <circle cx="18.5" cy="17.5" r="3.5" />
      <path d="M8 17.5h6l-2-7h3l2 7" />
      <path d="M12 10.5 9 6h3" />
    </svg>
  );
}

function IconLeaf({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M20 4C11 4 4 9 4 17c0 1.6.4 3 .4 3S8 12 20 4Z" />
      <path d="M4.4 20C6 15 9.5 11.5 15 9" />
    </svg>
  );
}

function IconBox({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5v-7Z" />
      <path d="m3 8.5 9 4.5 9-4.5" />
      <path d="M12 13v7" />
    </svg>
  );
}

function IconBag({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export default function DemoSushi() {
  const [cart, setCart] = useState(0);

  return (
    <main className="min-h-screen bg-[#0b0b0c] text-[#f4efe6] antialiased">
      <style>{`
        html, body { scrollbar-width: none; -ms-overflow-style: none; }
        html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
      `}</style>

      {/* Espaço para o notch / barra de status */}
      <div className="h-10 bg-[#0b0b0c]" aria-hidden="true" />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0b0c]/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d8a24a]/50 text-[#d8a24a]">
              <IconFish className="h-4 w-4" />
            </span>
            <span className="font-serif text-lg tracking-[0.25em]">KUMO</span>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-white/65 sm:flex">
            <a href="#menu" className="transition-colors hover:text-white">Cardápio</a>
            <a href="#sobre" className="transition-colors hover:text-white">Sobre</a>
            <a href="#contato" className="transition-colors hover:text-white">Contato</a>
          </nav>

          <button
            onClick={() => setCart(c => c + 1)}
            className="relative flex items-center gap-2 rounded-full bg-[#e0392b] px-4 py-2 text-xs font-semibold text-white transition-transform active:scale-95"
          >
            <IconBag className="h-4 w-4" />
            Pedir
            {cart > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d8a24a] px-1 text-[10px] font-bold text-black">
                {cart}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative flex min-h-[78vh] items-end overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=80"
          alt="Seleção de sushi artesanal"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0c] via-[#0b0b0c]/70 to-[#0b0b0c]/20" />
        <div className="relative mx-auto w-full max-w-5xl px-4 pb-12">
          <p className="text-[11px] tracking-[0.35em] text-[#d8a24a]">SUSHI ARTESANAL</p>
          <h1 className="mt-3 font-serif text-4xl leading-[1.05] sm:text-6xl">
            Fresco, na hora,
            <br />
            do jeito certo.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            Peixes selecionados, arroz no ponto e combinações feitas por quem entende do assunto.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#menu" className="rounded-full bg-[#e0392b] px-5 py-3 text-sm font-semibold text-white transition-transform active:scale-95">
              Ver cardápio
            </a>
            <a href="#contato" className="rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white/90 transition-colors hover:border-white/50">
              Como chegar
            </a>
          </div>
        </div>
      </section>

      {/* Destaques */}
      <section className="mx-auto max-w-5xl px-4 py-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { icon: IconBike, title: 'Entrega rápida', text: 'Em até 40 minutos na sua porta.' },
            { icon: IconLeaf, title: 'Ingredientes frescos', text: 'Seleção diária, sem congelados.' },
            { icon: IconBox, title: 'Combos sob medida', text: 'Do jantar a dois ao evento grande.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <Icon className="h-6 w-6 text-[#d8a24a]" />
              <h3 className="mt-3 text-sm font-semibold">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-white/55">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cardápio */}
      <section id="menu" className="mx-auto max-w-5xl px-4 pb-12">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] tracking-[0.3em] text-[#d8a24a]">CARDÁPIO</p>
            <h2 className="mt-2 font-serif text-3xl">Escolhas da casa</h2>
          </div>
          <span className="hidden text-xs text-white/45 sm:block">Preços por porção</span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MENU.map(item => (
            <div
              key={item.name}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-[#d8a24a]/40"
            >
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold">{item.name}</h3>
                <p className="mt-0.5 truncate text-xs text-white/50">{item.desc}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-sm font-semibold text-[#d8a24a]">{item.price}</span>
                <button
                  onClick={() => setCart(c => c + 1)}
                  aria-label={`Adicionar ${item.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-[#e0392b] hover:bg-[#e0392b] hover:text-white active:scale-90"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sobre */}
      <section id="sobre" className="border-y border-white/10 bg-white/[0.02]">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-12 sm:grid-cols-2 sm:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <img
              src="https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=900&q=80"
              alt="Preparo do sushi"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-[11px] tracking-[0.3em] text-[#d8a24a]">NOSSA COZINHA</p>
            <h2 className="mt-2 font-serif text-3xl">Tradição com toque próprio</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              O chef Kenji aprendeu o ofício em Osaka e traz para a Kumo o equilíbrio entre técnica
              clássica e ingredientes brasileiros. Cada peça é montada na hora do pedido.
            </p>
            <div className="mt-6 flex gap-8">
              <div>
                <p className="font-serif text-2xl text-[#d8a24a]">12</p>
                <p className="text-xs text-white/50">anos de casa</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#d8a24a]">4.9</p>
                <p className="text-xs text-white/50">avaliação média</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#d8a24a]">28</p>
                <p className="text-xs text-white/50">peças no combinado</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contato */}
      <section id="contato" className="mx-auto max-w-5xl px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-[11px] tracking-[0.3em] text-[#d8a24a]">ONDE ESTAMOS</p>
            <h2 className="mt-2 font-serif text-3xl">Venha nos visitar</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              Rua das Flores, 128 — Vila Madalena
              <br />
              São Paulo, SP
            </p>
            <p className="mt-4 text-sm text-white/60">
              Terça a domingo
              <br />
              18h às 23h
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="font-serif text-xl">Reserve sua mesa</h3>
            <p className="mt-1 text-xs text-white/50">Respondemos em minutos no WhatsApp.</p>
            <div className="mt-5 flex flex-col gap-2">
              <a href="#top" className="rounded-full bg-[#e0392b] px-4 py-3 text-center text-sm font-semibold text-white transition-transform active:scale-95">
                Chamar no WhatsApp
              </a>
              <a href="#top" className="rounded-full border border-white/20 px-4 py-3 text-center text-sm font-semibold text-white/85 transition-colors hover:border-white/40">
                Ver no mapa
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-4 py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 text-xs text-white/40 sm:flex-row">
          <span className="font-serif tracking-[0.25em] text-white/60">KUMO</span>
          <span>Sushi artesanal · São Paulo</span>
          <span>© 2026 Kumo Sushi. Site demonstrativo.</span>
        </div>
      </footer>

      {/* CTA fixa no mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b0b0c]/95 px-4 py-3 backdrop-blur sm:hidden">
        <button
          onClick={() => setCart(c => c + 1)}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#e0392b] py-3 text-sm font-semibold text-white transition-transform active:scale-[0.98]"
        >
          <IconBag className="h-4 w-4" />
          Pedir agora
          {cart > 0 && (
            <span className="rounded-full bg-[#d8a24a] px-2 py-0.5 text-[11px] font-bold text-black">
              {cart}
            </span>
          )}
        </button>
      </div>

      {/* Espaço para a CTA fixa não cobrir o rodapé */}
      <div className="h-20 sm:hidden" />
    </main>
  );
}
