'use client'

// "Mumbai, right now": local time, how far ahead of the visitor that is (handy for booking a
// call from Europe), and the live weather. Weather comes from Open-Meteo (free, no key, no
// visitor data sent); if it fails, the card simply shows the time.
import { useEffect, useState } from 'react'

const MUMBAI = { lat: 19.076, lon: 72.8777, offsetMin: 330 } // IST, UTC+5:30, no DST

type Weather = { temp: number; code: number }

/** WMO weather codes → plain words. */
function describe(code: number): { text: string; wet: boolean } {
  if (code === 0) return { text: 'clear sky', wet: false }
  if (code <= 2) return { text: 'a few clouds', wet: false }
  if (code === 3) return { text: 'overcast', wet: false }
  if (code === 45 || code === 48) return { text: 'haze', wet: false }
  if (code >= 51 && code <= 57) return { text: 'drizzle', wet: true }
  if (code >= 61 && code <= 67) return { text: 'rain', wet: true }
  if (code >= 80 && code <= 82) return { text: 'showers', wet: true }
  if (code >= 95) return { text: 'thunderstorms', wet: true }
  return { text: 'mixed weather', wet: false }
}

function offsetFromVisitor(now: Date): string {
  const diff = MUMBAI.offsetMin - -now.getTimezoneOffset()
  if (diff === 0) return 'same time as you'
  const h = Math.floor(Math.abs(diff) / 60), m = Math.abs(diff) % 60
  const span = `${h ? `${h}h` : ''}${h && m ? ' ' : ''}${m ? `${m}m` : ''}`
  return diff > 0 ? `${span} ahead of you` : `${span} behind you`
}

export default function MumbaiNow() {
  const [now, setNow] = useState<Date | null>(null)
  const [weather, setWeather] = useState<Weather | null | 'failed'>(null)

  useEffect(() => {
    const tick = () => setNow(new Date())
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 15_000)
    return () => { clearTimeout(first); clearInterval(id) }
  }, [])

  useEffect(() => {
    const ctl = new AbortController()
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${MUMBAI.lat}&longitude=${MUMBAI.lon}&current=temperature_2m,weather_code`
    let retry: ReturnType<typeof setTimeout> | undefined
    const ask = (attempt: number) =>
      fetch(url, { signal: ctl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((d) => setWeather({ temp: Math.round(d.current.temperature_2m), code: d.current.weather_code }))
        .catch((e) => {
          if (e.name === 'AbortError') return
          // the free API has brief 503s; ask once more before hiding the weather line
          if (attempt === 0) retry = setTimeout(() => ask(1), 6000)
          else setWeather('failed')
        })
    ask(0)
    return () => { ctl.abort(); clearTimeout(retry) }
  }, [])

  // server render and first client render match: the clock fills in after mount
  const time = now
    ? new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(now)
    : '--:--'
  const sky = weather && weather !== 'failed' ? describe(weather.code) : null

  return (
    <aside className="now-card" aria-label="Mumbai right now">
      <p className="now-label">Mumbai, right now</p>
      <p className="now-time">
        <span className="now-clock">{time}</span>
        <span className="now-zone">IST</span>
      </p>
      <p className="now-offset">{now ? offsetFromVisitor(now) : ' '}</p>
      {weather === null && <p className="now-weather">Checking the sky…</p>}
      {sky && weather && weather !== 'failed' && (
        <>
          <p className="now-weather">{weather.temp}°C, {sky.text}</p>
          <p className="now-aside">
            {sky.wet ? 'Raining there right now, just like the painting.' : 'Dry there right now. The painting remembers July.'}
          </p>
        </>
      )}
      <p className="now-status"><span className="now-dot" aria-hidden="true" />Open to roles in the EU</p>
    </aside>
  )
}
