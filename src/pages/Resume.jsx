import { useContent } from '../lib/content.jsx';

/** A plain résumé made from the same content. Prints to one or two pages. */
export default function Resume() {
  const { person, site, experience, work, toolbox } = useContent();
  return (
    <main id="main" className="resume">
      <div className="resume-bar">
        <a className="link" href="/">
          Back to the site
        </a>
        {person.resumeFile ? (
          <a className="button" href={person.resumeFile} download>
            Download PDF
          </a>
        ) : (
          <button type="button" className="button" onClick={() => window.print()}>
            Print or save as PDF
          </button>
        )}
      </div>
      <article>
        <header>
          <h1>{person.name}</h1>
          <p>
            {person.role}
            {person.location && `, ${person.location}`}
          </p>
          <ul>
            <li>
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </li>
            {person.phone && <li>{person.phone}</li>}
            {site.url && (
              <li>
                <a href={site.url}>{site.url.replace(/^https?:\/\//, '')}</a>
              </li>
            )}
            {person.socials.map((s, i) => (
              <li key={i}>
                <a href={s.url}>{s.label}</a>
              </li>
            ))}
          </ul>
        </header>
        <section>
          <h2>Experience</h2>
          {experience.jobs.map((j, i) => (
            <div key={i} className="resume-item">
              <h3>
                {j.role}, {j.company}
              </h3>
              <p className="resume-when">
                {j.start === j.end ? j.start : `${j.start} – ${j.end}`}
                {j.location && `, ${j.location}`}
              </p>
              <p>{j.summary}</p>
              <ul>
                {j.highlights.map((h, k) => (
                  <li key={k}>{h}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
        <section>
          <h2>Projects</h2>
          {work.projects.map((p) => (
            <div key={p.slug} className="resume-item">
              <h3>
                <a href={`/work/${p.slug}/`}>{p.title}</a>
              </h3>
              <p className="resume-when">{p.year}</p>
              <p>
                {p.summary} {p.stack.length > 0 && `Made with ${p.stack.join(', ')}.`}
              </p>
            </div>
          ))}
        </section>
        <section>
          <h2>Skills</h2>
          {toolbox.groups.map((g, i) => (
            <p key={i}>
              <strong>{g.label}:</strong> {g.items.join(', ')}
            </p>
          ))}
        </section>
        {experience.education.length > 0 && (
          <section>
            <h2>Education</h2>
            {experience.education.map((e, i) => (
              <p key={i}>
                <strong>{e.title}</strong>, {[e.place, e.year].filter(Boolean).join(', ')}
              </p>
            ))}
          </section>
        )}
      </article>
    </main>
  );
}
