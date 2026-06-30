import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback, useRef } from 'react'

export const Route = createFileRoute('/')({
  component: BirthdayInvitation,
})

function BirthdayInvitation() {
  const [opened, setOpened] = useState(false)
  const [coverVisible, setCoverVisible] = useState(true)
  const [flowers, setFlowers] = useState<{ id: number; emoji: string; left: string; duration: string }[]>([])
  const [muted, setMuted] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)

  const openCard = useCallback(() => {
    setOpened(true)
    document.body.classList.add('unlocked')
    if (audioRef.current) {
      audioRef.current.play().catch(() => {})
    }
    setTimeout(() => {
      setCoverVisible(false)
    }, 1200)
  }, [])

  const toggleMute = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.muted = !audioRef.current.muted
      setMuted(m => !m)
    }
  }, [])

  // Open automatically if URL contains ?open=true or ?open=1
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const openParam = params.get('open')
      if (openParam === 'true' || openParam === '1') {
        // slightly delay so any initial layout/animations have time to set up
        setTimeout(() => openCard(), 50)
      }
    } catch {
      // ignore (server rendering or invalid URL)
    }
  }, [openCard])

  // Gate link generator + copy
  const getGateLink = useCallback(() => {
    try {
      const u = new URL(window.location.href)
      u.searchParams.set('open', 'true')
      return u.toString()
    } catch {
      return window.location.href + '?open=true'
    }
  }, [])

  const copyGateLink = useCallback(async () => {
    const link = getGateLink()
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(link)
        // provide lightweight feedback (replace with nicer UI if you want)
        alert('Gate link copied to clipboard:\n' + link)
      } catch {
        void prompt('Copy this link:', link)
      }
    } else {
      void prompt('Copy this link:', link)
    }
  }, [getGateLink])

  useEffect(() => {
    let nextId = 0
    const interval = setInterval(() => {
      const id = nextId++
      const emoji = Math.random() > 0.5 ? '🌸' : '💖'
      const left = `${Math.random() * 100}vw`
      const duration = `${5 + Math.random() * 5}s`
      setFlowers(prev => [...prev, { id, emoji, left, duration }])
      setTimeout(() => {
        setFlowers(prev => prev.filter(f => f.id !== id))
      }, 10000)
    }, 300)

    return () => clearInterval(interval)
  }, [])

  return (
    <>
      <audio ref={audioRef} src="/birthday.mp3" loop />

      {flowers.map(f => (
        <div
          key={f.id}
          className="flower"
          style={{ left: f.left, animationDuration: f.duration }}
        >
          {f.emoji}
        </div>
      ))}

      {coverVisible && (
        <div className={`cover${opened ? ' open' : ''}`}>
          <div className="card">
            <h1>Happy Birthday</h1>
            <h2>Untuk Seseorang Yang Istimewa ❤️</h2>
            <p>
              Sebuah surat buat kamu cantik.
              Tekan tombol di bawah untuk membukanya.
            </p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button className="open-btn" onClick={openCard}>
                🎁 Buka Kartu
              </button>
              <button className="open-btn" onClick={copyGateLink} title="Salin link untuk buka langsung">
                🔗 Salin Gate Link
              </button>
            </div>
          </div>
        </div>
      )}

      {!coverVisible && (
        <div className="main">
          <h1>Selamat Datang ❤️</h1>
          <p>
            Adilla khairunnisa. Wanita cantik yang selalu tersenyum dan harus selalu seperti itu aku gak mau liat kamu sedih apa lagi sampai hilang senyumanmu. Aku tau di beberapa bulan ini kamu lagi hetic banget dan masalah yang datang juga banyak dari kerjaan maupun keluarga aku cuma bisa bilang terus semangat yaa dill, pasti ada hal baik yang menunggu waktu yang tepat buat datang dan buat kamu bahagia. Di umur yang sekarang semoga makin sukses selalu dan bahagia selamanya. Tetap tersenyum yaa cantikkk
          </p>
          <p className="main-sender">Dear : Fachri</p>
        </div>
      )}

      {!coverVisible && (
        <button className="music-btn" onClick={toggleMute} title={muted ? 'Nyalakan musik' : 'Matikan musik'}>
          {muted ? '🔇' : '🎵'}
        </button>
      )}
    </>
  )
}