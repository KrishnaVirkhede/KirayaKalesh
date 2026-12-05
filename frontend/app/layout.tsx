import type { Metadata } from 'next';
import { Inter, Playfair_Display, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KIRAYAKALESH - Rent is Temporary. Kalesh is Permanent.',
  description: 'The ultimate online multiplayer property trading game. Roll the dice, buy the land, destroy your friendships!',
  keywords: ['multiplayer', 'board game', 'property trading', 'online game', 'KIRAYAKALESH'],
  authors: [{ name: 'KIRAYAKALESH Team' }],
  openGraph: {
    title: 'KIRAYAKALESH',
    description: 'Rent is temporary. Kalesh is permanent.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${jetbrains.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="font-sans min-h-screen">
        {children}
      </body>
    </html>
  );
}