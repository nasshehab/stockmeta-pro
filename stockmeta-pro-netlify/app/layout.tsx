// app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { ThemeScript } from '@/components/ThemeScript';
import { Toaster } from '@/components/Toaster';

export const metadata: Metadata = {
  title: 'StockMeta Pro – AI Metadata Generator for Stock Photos',
  description:
    'Bulk-generate SEO-optimised titles, descriptions, and keywords for Adobe Stock, Shutterstock, 123RF, Freepik, Vecteezy, and Pond5 using GPT-4o or Gemini.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
