import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'CitationKit — AI Brand Visibility Tracker',
  description: 'Track how often your brand appears in AI-generated responses',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0d1117] text-[#e6edf3] antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
