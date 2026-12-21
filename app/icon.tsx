import { ImageResponse } from 'next/og'
import { loadCinzel } from '@/lib/og-font'

// The browser-tab icon: a gold K in Cinzel, framed, on the gallery's night wall.
export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

export default async function Icon() {
  const cinzel = await loadCinzel(700)
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0C0C14', padding: 5 }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid #C09040', color: '#EFD08A', fontSize: 38, fontFamily: cinzel ? 'Cinzel' : 'serif' }}>
          K
        </div>
      </div>
    ),
    { ...size, fonts: cinzel ? [{ name: 'Cinzel', data: cinzel, weight: 700, style: 'normal' }] : undefined },
  )
}
