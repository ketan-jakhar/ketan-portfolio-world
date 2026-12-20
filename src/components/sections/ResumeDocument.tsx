import { RESUME } from "@/data/resume";

export default function ResumeDocument() {
  return (
    <article className="resume-document">
      <header className="resume-header">
        <h1>{RESUME.name}</h1>
        <p className="resume-title">{RESUME.title}</p>
        <div className="resume-contacts">
          <p>{RESUME.location} · {RESUME.phone}</p>
          <p><a href={`mailto:${RESUME.email}`}>{RESUME.email}</a></p>
          <p>
            <a href={RESUME.github}>{RESUME.github.replace(/^https?:\/\//, "")}</a> ·{" "}
            <a href={RESUME.linkedin}>{RESUME.linkedin.replace(/^https?:\/\/(www\.)?/, "")}</a>
          </p>
        </div>
      </header>

      <section>
        <h2>Professional Summary</h2>
        <p>{RESUME.summary}</p>
      </section>

      <section>
        <h2>Education</h2>
        <div className="resume-entry">
          <h3>{RESUME.education.institution}</h3>
          <p className="resume-meta">{RESUME.education.degree} · {RESUME.education.location} · {RESUME.education.period}</p>
        </div>
      </section>

      <section>
        <h2>Skills</h2>
        {RESUME.skills.map((skill) => (
          <p className="resume-skill" key={skill.label}>
            <strong>{skill.label}:</strong> {skill.text}
          </p>
        ))}
      </section>

      <section>
        <h2>Experience</h2>
        {RESUME.experience.map((entry) => (
          <div className="resume-role" key={entry.company}>
            <div className="resume-role-heading">
              <h3>{entry.role}</h3>
              <p className="resume-meta">{entry.company} · {entry.location} · {entry.period}</p>
            </div>
            <ul>
              {entry.highlights.map((highlight) => (
                <li key={highlight.text}>
                  {highlight.label && <strong>{highlight.label}: </strong>}
                  {highlight.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </article>
  );
}
