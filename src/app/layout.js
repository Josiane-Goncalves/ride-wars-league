import { Press_Start_2P } from 'next/font/google'
import './globals.css'

const pixelFont = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
})

export const metadata = {
  title: 'Ride Wars League',
  description: 'O jogo retrô para ciclistas de MTB — Zaphyx Labs',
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
