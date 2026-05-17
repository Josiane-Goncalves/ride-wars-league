import { Press_Start_2P } from 'next/font/google'
import './globals.css'

const pixelFont = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
})

export const metadata = {
  title: 'Ride Wars League',
  description: 'RPG 8-bit para ciclistas MTB — XP, bosses semanais e desafios com amigos. Zaphyx Labs.',
  metadataBase: new URL('https://ride-wars-league.vercel.app'),
  openGraph: {
    title: 'Ride Wars League',
    description: 'RPG 8-bit para ciclistas MTB — XP, bosses semanais e desafios com amigos.',
    url: 'https://ride-wars-league.vercel.app',
    siteName: 'Ride Wars League',
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ride Wars League',
    description: 'RPG 8-bit para ciclistas MTB — XP, bosses semanais e desafios com amigos.',
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'RWL',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={pixelFont.className}>
        {children}
      </body>
    </html>
  )
}
