import type { Metadata } from 'next';
import Script from 'next/script';
import { Geist, Geist_Mono } from 'next/font/google';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Conduit — DAG Workflow Engine',
  description: 'Visual node-based AI workflow orchestrator',
};

const THEME_INIT_SCRIPT = `
  (function() {
    try {
      var raw = localStorage.getItem('conduit_theme');
      var theme = 'system';
      if (raw === 'light' || raw === 'dark' || raw === 'system') {
        theme = raw;
      } else if (raw && raw.length <= 1024) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.state && (parsed.state.theme === 'light' || parsed.state.theme === 'dark' || parsed.state.theme === 'system')) {
          theme = parsed.state.theme;
        }
      } else if (raw && raw.length > 1024) {
        localStorage.removeItem('conduit_theme');
      }
      var resolved = theme === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : theme;
      document.documentElement.setAttribute('data-theme', resolved);
    } catch (e) {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  })();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="h-full overflow-hidden">
        <Script id="conduit-theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}