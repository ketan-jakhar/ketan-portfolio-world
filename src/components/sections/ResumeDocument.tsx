import { RESUME } from "@/data/resume";

export default function ResumeDocument() {
  return (
    <article className="resume-document">
      <header className="resume-header">
        <div>
          <h1>{RESUME.name}</h1>
          <p className="resume-title">{RESUME.title}</p>
        </div>
        <div className="resume-contacts">
          <p>{RESUME.location} | {RESUME.phone} | <a href={`mailto:${RESUME.email}`}>{RESUME.email}</a></p>
          <p>
            <a href={RESUME.website}>{RESUME.website.replace(/^https?:\/\/(www\.)?/, "")}</a>
            {" | "}
            <a href={RESUME.github}>{RESUME.github.replace(/^https?:\/\//, "")}</a>
            {" | "}
            <a href={RESUME.linkedin}>{RESUME.linkedin.replace(/^https?:\/\/(www\.)?/, "")}</a>
          </p>
        </div>
      </header>

      <section>
        <h2>Summary</h2>
        <p className="resume-summary">{RESUME.summary}</p>
      </section>

      <section>
        <h2>Experience</h2>
        {RESUME.experience.map((entry) => (
          <div className="resume-role" key={entry.company}>
            <div className="resume-role-heading">
              <div className="resume-role-main">
                <h3>{entry.role}</h3>
                <p className="resume-company-line">
                  <strong>{entry.company}</strong>
                  {entry.tagline ? ` — ${entry.tagline}` : ""}
                </p>
              </div>
              <p className="resume-meta resume-period-line">
                <span>{entry.period}</span>
                <span>{entry.location}</span>
              </p>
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

      <section>
        <h2>Technical Skills</h2>
        <div className="resume-skills-list">
          {RESUME.skills.map((skill) => (
            <p className="resume-skill" key={skill.label}>
              <strong>{skill.label}:</strong> {skill.text}
            </p>
          ))}
        </div>
      </section>

      <section>
        <h2>Education</h2>
        <div className="resume-entry">
          <div className="resume-role-heading">
            <div className="resume-role-main">
              <h3>{RESUME.education.degree}</h3>
              <p className="resume-company-line">{RESUME.education.institution}</p>
            </div>
            <p className="resume-meta resume-period-line">
              <span>{RESUME.education.period}</span>
              <span>{RESUME.education.location}</span>
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
