import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'FinTrack - პერსონალური ფინანსების მართვა',
  description:
    'FinTrack არის თანამედროვე ფინანსური პლატფორმა, რომელიც გეხმარებათ ხარჯების აღრიცხვაში, ბიუჯეტის დაგეგმვაში და ფინანსური მიზნების მიღწევაში.',
  keywords: ['ფინანსები', 'ბიუჯეტი', 'ხარჯები', 'დაზოგვა', 'FinTrack'],
  icons: {
    icon: '/fintrack-title.png',
    shortcut: '/fintrack-title.png',
    apple: '/fintrack-title.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ka">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div id="__next">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
