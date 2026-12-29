import { Landscape } from "@/components/scene/Landscape";
import { experience, profile, projects, skillCategories } from "@/lib/data";

const featured = projects.filter((p) => p.featured);
const more = projects.filter((p) => !p.featured);

export default function Home() {
  return (
    <>
      <Landscape />
      <a className="skip" href="#work">Skip to work</a>
      <header className="topbar">
        <a className="topbar__name" href="#top">{profile.name}</a>
        <nav aria-label="Main">
          <a className="topbar__extra" href="#work">Work</a>
          <a className="topbar__extra" href="#experience">Experience</a>
          <a href="#contact">Contact</a>
          <a className="button button--small" href={profile.resume} target="_blank" rel="noreferrer">Resume</a>
        </nav>
      </header>

      <main id="top">
        {/* data-time sets the time of day while a section is on screen: 0 is morning, 1 is night. */}
        <section className="intro" data-time="0">
          <h1>{profile.name}</h1>
          <p className="intro__role">{profile.role}</p>
          <p className="intro__line">{profile.tagline}</p>
          <div className="intro__actions">
            <a className="button" href={profile.resume} target="_blank" rel="noreferrer">Read my resume</a>
            <a className="link" href="#contact">Get in touch</a>
          </div>
          <p className="intro__status">Open to work</p>
        </section>

        <section id="work" className="stop" data-time="0.25">
          <h2>Featured work</h2>
          <ul className="stop__list">
            {featured.map((p) => (
              <li key={p.slug}><a href={p.github} target="_blank" rel="noreferrer">{p.title}</a></li>
            ))}
          </ul>
        </section>

        <section className="stop" data-time="0.5">
          <h2>More work</h2>
          <ul className="stop__list stop__list--small">
            {more.map((p) => (
              <li key={p.slug}><a href={p.github} target="_blank" rel="noreferrer">{p.title}</a></li>
            ))}
          </ul>
        </section>

        <section id="experience" className="stop" data-time="0.75">
          <h2>Experience</h2>
          <ul className="stop__list stop__list--small">
            {experience.map((e) => (
              <li key={e.org}>{e.role}, {e.org}<span>{e.period}</span></li>
            ))}
          </ul>
        </section>

        <section id="contact" className="stop" data-time="1">
          <h2>Say hello</h2>
          <ul className="stop__list stop__list--small">
            <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
            <li><a href={profile.github} target="_blank" rel="noreferrer">GitHub</a></li>
          </ul>
          <p className="stop__note">{skillCategories.flatMap((c) => c.skills).join(", ")}</p>
        </section>
      </main>
    </>
  );
}
