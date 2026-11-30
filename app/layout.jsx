import './globals.css';

export const metadata = {
  title: 'Soliato Lab — Mobile Preview',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
