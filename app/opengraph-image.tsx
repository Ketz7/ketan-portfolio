import { ImageResponse } from 'next/og'
import { loadCinzel } from '@/lib/og-font'

// The card people see when the site is shared on LinkedIn, Slack or email: the gallery's
// night wall, a gold frame, the name in Cinzel, and the numbers, not a tech list.
export const alt = 'Ketan Maurya, Senior Software Engineer: backend, cloud and GenAI'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// the monsoon from the landing, as a row of drops (spaced as elements: Satori collapses spaces)
const RAIN = Array.from({ length: 22 }, (_, i) => i)

export default async function OpengraphImage() {
  const cinzel = await loadCinzel(700)
  const display = cinzel ? 'Cinzel' : 'serif'

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0C0C14', padding: 28 }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            padding: 14,
            background: 'linear-gradient(135deg, #A07830, #6B4F10 25%, #C09040 50%, #6B4F10 75%, #A07830)',
          }}
        >
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#0C0C14', position: 'relative' }}>
            <div style={{ position: 'absolute', top: 18, left: 40, right: 40, display: 'flex', justifyContent: 'space-between', color: '#4A6FA5', opacity: 0.55, fontSize: 22 }}>
              {RAIN.map((i) => <span key={i} style={{ marginTop: (i * 7) % 3 * 6 }}>/</span>)}
            </div>
            <div style={{ display: 'flex', color: '#EFD08A', fontSize: 26, fontFamily: display }}>The gallery of</div>
            <div style={{ display: 'flex', color: '#E8E4DC', fontSize: 104, fontFamily: display, letterSpacing: 4, marginTop: 6 }}>KETAN MAURYA</div>
            <div style={{ display: 'flex', width: 120, height: 2, background: '#8B6914', marginTop: 18, marginBottom: 22 }} />
            <div style={{ display: 'flex', color: '#EFD08A', fontSize: 32, fontFamily: display }}>Senior Software Engineer · Backend, Cloud &amp; GenAI</div>
            <div style={{ display: 'flex', color: '#D2CCC3', fontSize: 26, marginTop: 22 }}>300k requests a day · infra cost cut 80% · RAG accuracy +45%</div>
            <div style={{ position: 'absolute', bottom: 22, left: 34, right: 34, display: 'flex', justifyContent: 'space-between', color: '#D2CCC3', fontSize: 22 }}>
              <span>ketanmaurya.com</span>
              {/* the dot is drawn, not typed: the image fonts have no glyph for it */}
              <span style={{ display: 'flex', alignItems: 'center', color: '#6FCF97' }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, background: '#6FCF97', marginRight: 10 }} />
                Open to roles in the EU
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: cinzel ? [{ name: 'Cinzel', data: cinzel, weight: 700, style: 'normal' }] : undefined },
  )
}
