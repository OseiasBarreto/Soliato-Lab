# Soliato Lab

Simulador de navegador mobile para desenvolvedores: abra qualquer site ou app web dentro de uma moldura de celular realista e veja como ele se comporta antes de publicar.

| Retrato | Paisagem |
| --- | --- |
| ![Soliato Lab em retrato](docs/preview-portrait.jpg) | ![Soliato Lab em paisagem](docs/preview-landscape.jpg) |

![Modo apresentação](docs/presentation.jpg)

---

## O problema

Testar responsividade no desktop não mostra como a página se comporta num celular de verdade. O DevTools exige abrir o navegador, ativar o modo dispositivo e configurar cada tela — e ainda assim não simula bem moldura, notch, barra do sistema e gestos.

## A solução

O Soliato Lab é uma interface web onde você informa a URL do seu projeto local e vê o site dentro de um celular, com controles de dispositivo, orientação e zoom. O ciclo fica curto: **editei → vi no celular → ajustei**.

## Funcionalidades

- **Modelos de celular**: iPhone SE, 12/13/14, 14 Pro, 14 Pro Max, 15/15 Pro, 15 Pro Max, Pixel 5/7/8/8 Pro, Galaxy S21/S23/S24/A54, Moto G Power, Moto Edge 40, Redmi Note 12, Xiaomi 13 e iPad Mini.
- **Orientação**: retrato e paisagem.
- **Zoom automático**: o aparelho se ajusta para caber inteiro na tela (com opção manual).
- **Barra do sistema funcional**: voltar, home e recentes agem no app de verdade.
- **Favoritos com nome** e histórico com remoção individual.
- **Tema do smartphone** (fundo do aparelho) e **tema do Lab** (claro/escuro).
- **Modo apresentação**: esconde o painel e mostra só o celular, sem endereço — ideal para prints e vídeos.
- **Cadastro de projetos**: nome, caminho, porta e comando; o botão *Rodar* inicia o servidor e abre o preview.

## Como rodar

```bash
npm install
npm run dev
```

Abra `http://127.0.0.1:3002` no navegador, cole a URL do projeto que quer testar (por exemplo, `http://127.0.0.1:3000`) e clique em **Ir**.

## Site de demonstração

A rota `/demo` traz uma landing page fictícia de restaurante de sushi (Kumo) para demonstrar o simulador:

```text
http://127.0.0.1:3002/demo
```

## Modo apresentação

Clique em **Apresentar** (canto superior direito) para esconder o painel e mostrar apenas o celular. O botão *Sair* some sozinho para não aparecer no print; para sair, pressione **Esc**.

## Stack

- Next.js 15 (App Router)
- React 19
- Tailwind CSS 4

## Estrutura

```text
app/
  page.jsx          # interface do simulador
  demo/page.jsx     # landing page fictícia (Kumo Sushi)
  api/run/route.js  # inicia o servidor do projeto cadastrado
docs/               # capturas usadas neste README
```

## Roadmap

- Editor visual na prévia: arrastar, redimensionar e substituir elementos.
- Comparação lado a lado de dois dispositivos.
- Captura de tela e console integrados.

## Aviso de segurança

A rota `/api/run` executa comandos locais para iniciar servidores de desenvolvimento. Por isso, **este projeto não deve ser publicado publicamente na internet**. Ele é uma ferramenta local de desenvolvimento.
