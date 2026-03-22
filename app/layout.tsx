import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Market Wiki — The Free Market Knowledge Base',
  description: 'Collective intelligence platform for market events',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900 antialiased">{children}</body>
    </html>
  )
}
