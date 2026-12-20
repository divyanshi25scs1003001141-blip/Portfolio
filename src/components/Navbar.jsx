import { useEffect, useState } from 'react'
const links = ['Home', 'About', 'Skills', 'Experience', 'Projects', 'Achievements', 'Contact']

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max : 0)
      const current = links.filter((l) => document.getElementById(l.toLowerCase())?.getBoundingClientRect().top < window.innerHeight / 2).pop()
      setActive(max - window.scrollY < 4 ? 'Contact' : current || '')
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    onScroll()
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('keydown', onKey) }
  }, [])
  return (
    <header className="nav glass">
      <a href="#home" className="logo">DG</a>
      <button className="burger" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav className={open ? 'open' : ''}>
        {links.map((l) => (
          <a key={l} href={'#' + l.toLowerCase()} className={active === l ? 'active' : ''} onClick={() => setOpen(false)}>{l}</a>
        ))}
      </nav>
      <div className="progress" style={{ transform: `scaleX(${progress})` }} />
    </header>
  )
}
