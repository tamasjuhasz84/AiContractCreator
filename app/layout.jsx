import './globals.css';

export const metadata = {
  title: 'AI Contract Creator',
  description: 'POC — Magyar dokumentumokból munkaszerződés generálás AI segítségével',
};

export default function RootLayout({ children }) {
  return (
    <html lang="hu">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}
