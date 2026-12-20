// Card tilts and glows where the mouse is
export default function ProjectCard({ title, text, tags = [], status, code, live }) {
  const move = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--x', x * 100 + '%')
    el.style.setProperty('--y', y * 100 + '%')
    el.style.transform = `perspective(800px) rotateX(${(0.5 - y) * 3}deg) rotateY(${(x - 0.5) * 3}deg)`
  }
  return (
    <article className="card glass" onMouseMove={move} onMouseLeave={(e) => (e.currentTarget.style.transform = '')}>
      <div className="visual" aria-hidden="true">
        <strong>{title}</strong>
        <i /><i /><i /><i />
      </div>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
        {status && <p><b>Status:</b> {status}</p>}
        <ul className="chips">{tags.map((t) => <li key={t}>{t}</li>)}</ul>
        {(code || live) && (
          <div className="links">
            {code && <a href={code} target="_blank" rel="noreferrer">View code</a>}
            {live && <a href={live} target="_blank" rel="noreferrer">Live demo</a>}
          </div>
        )}
      </div>
    </article>
  )
}
