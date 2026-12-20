import { useEffect, useState } from 'react'
import { roles } from '../data.js'

function useTyping(words) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  const [del, setDel] = useState(false)
  useEffect(() => {
    const full = !del && n === words[i].length
    const timer = setTimeout(() => {
      if (full) setDel(true)
      else if (del && n === 0) { setDel(false); setI((i + 1) % words.length) }
      else setN(n + (del ? -1 : 1))
    }, full ? 1500 : del ? 40 : 90)
    return () => clearTimeout(timer)
  }, [i, n, del, words])
  return words[i].slice(0, n)
}

// The glow and code card follow the mouse
function follow(e) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', (e.clientX - r.left) / r.width)
  e.currentTarget.style.setProperty('--my', (e.clientY - r.top) / r.height)
}

export default function Hero() {
  const typed = useTyping(roles)
  return (
    <div id="home" className="hero" onMouseMove={follow}>
      <div>
        <p className="rise">Hello, I’m</p>
        <h1 className="rise d1">Divyanshi Gupta</h1>
        <p className="typing rise d2">I build {typed}<i /></p>
        <p className="rise d2">B.Tech AI/ML student and aspiring web developer.</p>
        <div className="rise d3">
          <a className="btn primary" href="#projects">View my work</a>
          <a className="btn glass" href="#contact">Contact me</a>
        </div>
      </div>
      <div className="stage rise d2">
        <div className="ring" /><div className="ring small" />
        <div className="window glass">
          <div className="dots"><b /><b /><b /></div>
          <pre>{`const developer = {
  name: "Divyanshi",
  studies: "B.Tech AI/ML",
  builds: "for the web",
  learning: true
}`}</pre>
        </div>
        <em className="chip c1 glass">React</em>
        <em className="chip c2 glass">Python</em>
        <em className="chip c3 glass">JavaScript</em>
      </div>
    </div>
  )
}
