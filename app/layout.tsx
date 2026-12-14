import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SilentOp',
  description: 'Trading calendar: daily P&L at a glance.',
  icons: {
    icon: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png`,
    shortcut: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png`,
    apple: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png`,
  },
  openGraph: {
    title: 'SilentOp',
    description: 'Trading calendar: daily P&L at a glance.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
