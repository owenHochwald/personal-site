import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Header } from './header'
import { AmbientBackground } from '@/components/ambient-background'
import { Footer } from './footer'
import { ThemeProvider } from 'next-themes'
import { Analytics } from '@vercel/analytics/next'
import { CommandPalette } from '@/components/ui/command-palette'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
}

export const metadata: Metadata = {
  title: 'Owen Hochwald — Software Engineer',
  description:
    'CS student at UBC building distributed systems, CLIs, and ML-powered products.',
  verification: { google: 'google212fd64ec34b7c1f.html' },
  openGraph: {
    title: 'Owen Hochwald',
    description: 'Software Engineer · UBC Computer Science',
    images: [{ url: '/og', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Owen Hochwald',
    images: ['/og'],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white font-sans tracking-tight antialiased dark:bg-zinc-950">
        <ThemeProvider
          enableSystem={true}
          attribute="class"
          storageKey="theme"
          defaultTheme="system"
        >
          <div className="flex min-h-screen w-full flex-col">
            <AmbientBackground />
            <CommandPalette />
            <div className="relative mx-auto w-full max-w-screen-sm flex-1 px-5 pt-16 sm:pt-20">
              <Header />

              {children}
              <Analytics />

              <Footer />
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
