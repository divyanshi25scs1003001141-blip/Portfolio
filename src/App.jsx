import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Section from './components/Section.jsx'
import ProjectCard from './components/ProjectCard.jsx'
import { about, skills, experience, projects, achievements, certifications, contact } from './content.js'

export default function App() {
  return (
    <>
      <div className="blob violet" /><div className="blob cyan" />
      <Navbar />
      <main>
        <Hero />

        <Section id="about" title="About me">
          <p className="about">{about.text}</p>
          <div className="grid facts">
            {about.facts.map(([k, v]) => <div key={k} className="box glass"><h3>{v}</h3><p>{k}</p></div>)}
          </div>
        </Section>

        <Section id="skills" title="Skills and technologies">
          <div className="grid">
            {Object.entries(skills).map(([group, list]) => (
              <div key={group} className="box glass">
                <h3>{group}</h3>
                <ul className="chips">{list.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="experience" title="Experience">
          <div className="grid">
            {experience.map((e) => (
              <div key={e.title} className="box glass">
                <h3>{e.title}</h3>
                <p>{e.place}</p>
                <p>{e.text}</p>
                <p><b>Status:</b> {e.status}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="projects" title="Featured projects">
          <div className="projects">{projects.map((p) => <ProjectCard key={p.title} {...p} />)}</div>
        </Section>

        <Section id="achievements" title="Achievements and certifications">
          <div className="grid">
            <div className="box glass">
              <h3>Achievements</h3>
              {achievements.map((a) => <p key={a}>{a}</p>)}
            </div>
            <div className="box glass">
              <h3>Certifications</h3>
              <ul className="chips">{certifications.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          </div>
        </Section>

        <Section id="contact" title="Let’s connect">
          <div className="box glass cta">
            <h3>Have a project or an internship in mind?</h3>
            <p>Email: <a href={'mailto:' + contact.email}>{contact.email}</a></p>
            <p>LinkedIn: <a href={contact.linkedin} target="_blank" rel="noreferrer">View my profile</a></p>
          </div>
        </Section>
      </main>
      <footer>© {new Date().getFullYear()} Divyanshi Gupta. Built with React and Vite. <a href="#home">Back to top</a></footer>
    </>
  )
}
