import type { Metadata } from 'next'
import './globals.css'
import SessionProvider from '@/components/SessionProvider'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'AI Studio – Create, Upscale & Enhance with AI',
  description:
    'AI Studio is a powerful SaaS platform for AI image generation, multi-angle views, upscaling, and skin enhancement. Powered by DALL·E 3 and Replicate.',
  keywords: ['AI image generation', 'image upscaler', 'skin enhancer', 'DALL-E', 'AI art'],
  openGraph: {
    title: 'AI Studio – Create, Upscale & Enhance with AI',
    description: 'Generate stunning AI images with advanced tools. Try free.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-gray-950 text-white min-h-screen">
        <SessionProvider>
          {/* Background orbs */}
          <div className="orb-purple" />
          <div className="orb-cyan" />
          <div className="relative z-10">
            <Navbar />
            <main>{children}</main>
          </div>
        </SessionProvider>
      </body>
    </html>
  )
}
