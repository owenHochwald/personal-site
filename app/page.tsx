import Link from 'next/link'
import { ArrowUpRight, ArrowDown } from 'lucide-react'
import { ProjectShowcase } from '@/components/project-showcase'
import {
  PROJECTS,
  WORK_EXPERIENCE,
  EDUCATION,
  BLOG_POSTS,
  EMAIL,
  SOCIAL_LINKS,
} from './data'

export default function Personal() {
  return (
    <main className="home-main">
      <section className="home-intro">
        <p className="section-kicker">
          UBC Computer Science · Finishing in three years, expected 2027
        </p>
        <h1>Backend, infrastructure &amp; systems.</h1>
        <p className="intro-copy">
          I’m Owen, a software engineer drawn to learning and hard problems.
        </p>
        <a href="#projects" className="intro-link">
          Explore my work <ArrowDown size={16} />
          <span>{PROJECTS.length} projects</span>
        </a>
      </section>
      <ProjectShowcase />
      <section className="home-section" aria-labelledby="work-title">
        <div className="section-heading">
          <h2 id="work-title">Work experience</h2>
          <span>Where I’ve contributed</span>
        </div>
        <div>
          {WORK_EXPERIENCE.map((job) => (
            <a
              className="experience-row"
              href={job.link}
              target="_blank"
              rel="noopener noreferrer"
              key={job.id}
            >
              <div className="row-heading">
                <h3>
                  {job.company}
                  <ArrowUpRight size={16} />
                </h3>
                <span>
                  {job.start} — {job.end}
                </span>
              </div>
              <p>{job.title}</p>
              <ul className="technology-list">
                {job.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </a>
          ))}
        </div>
      </section>
      <section className="home-section" aria-labelledby="education-title">
        <div className="section-heading">
          <h2 id="education-title">Education</h2>
        </div>
        {EDUCATION.map((school) => (
          <a
            className="education-row"
            href={school.link}
            target="_blank"
            rel="noopener noreferrer"
            key={school.id}
          >
            <div className="row-heading">
              <h3>
                {school.school}
                <ArrowUpRight size={16} />
              </h3>
              <span>
                {school.start} — {school.end}
              </span>
            </div>
            <p>{school.degree}</p>
            <p className="education-gpa">GPA {school.gpa}</p>
          </a>
        ))}
      </section>
      <section id="blog" className="home-section" aria-labelledby="blog-title">
        <div className="section-heading">
          <h2 id="blog-title">Writing</h2>
          <span>Notes & ideas</span>
        </div>
        {BLOG_POSTS.map((post) => (
          <Link className="blog-row" key={post.uid} href={post.link}>
            <div className="row-heading">
              <h3
                style={{
                  viewTransitionName: `blog-title-${post.link.split('/').pop()}`,
                }}
              >
                {post.title}
              </h3>
              <ArrowUpRight size={18} />
            </div>
            <p>{post.description}</p>
            <span className="blog-date">
              {post.date} · {post.readingTime} min read
            </span>
          </Link>
        ))}
      </section>
      <section className="home-section connect-section">
        <h2>Let’s talk.</h2>
        <p>
          I enjoy connecting with people who are curious about engineering and
          learning. <a href={`mailto:${EMAIL}`}>Reach out</a> if you’d like to
          compare notes or share what you’re working on.
        </p>
        <a className="email-link" href={`mailto:${EMAIL}`}>
          {EMAIL}
          <ArrowUpRight size={20} />
        </a>
        <div className="social-links">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
              <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}
