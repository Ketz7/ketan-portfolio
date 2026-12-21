import { ImageResponse } from 'next/og'
import { loadCinzel } from '@/lib/og-font'

// Home-screen icon (iOS): the same framed gold K, larger.
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default async function AppleIcon() {
  const cinzel = await loadCinzel(700)
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0C0C14', padding: 16 }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '6px solid #C09040', color: '#EFD08A', fontSize: 104, fontFamily: cinzel ? 'Cinzel' : 'serif' }}>
          K
        </div>
      </div>
    ),
    { ...size, fonts: cinzel ? [{ name: 'Cinzel', data: cinzel, weight: 700, style: 'normal' }] : undefined },
  )
}
