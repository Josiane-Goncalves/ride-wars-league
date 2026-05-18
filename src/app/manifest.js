export default function manifest() {
  return {
    name: 'Ride Wars League',
    short_name: 'RWL',
    description: 'RPG 8-bit para ciclistas MTB — XP, bosses semanais e desafios com amigos',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#1a1a2e',
    theme_color: '#00ff41',
    orientation: 'portrait',
    icons: [
      { src: '/icon.png',       sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
      { src: '/icon.png',       sizes: '512x512',  type: 'image/png', purpose: 'any maskable' },
      { src: '/apple-icon.png', sizes: '180x180',  type: 'image/png' },
    ],
  }
}
