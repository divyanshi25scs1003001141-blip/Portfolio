import { useEffect, useRef, useState } from 'react'
// Fades a section in when it scrolls into view
export default function Section({ id, title, children }) {
  const ref = useRef(null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShow(true), { threshold: 0.05 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <section id={id} ref={ref} className={show ? 'reveal show' : 'reveal'}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}
