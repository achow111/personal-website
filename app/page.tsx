import { Entry } from "./entry";
import { profile } from "@/data/profile";
import { experience } from "@/data/experience";
import { projects } from "@/data/projects";
import { disclosure, profileUrl, username } from "@/data/chess";
import { Chess } from "./chess";

// Refresh the pre-rendered homepage on the first request after 12 hours.
export const revalidate = 43200;

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.SITE_URL || (productionHost && `https://${productionHost}`);

export const metadata = {
  title: profile.name,
  description: profile.introduction,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  openGraph: {
    type: "website",
    title: profile.name,
    description: profile.introduction,
    url: siteUrl,
  },
};

function Profile() {
  return (
    <section className="profile">
      <h1>{profile.name}</h1>
      <p className="max-w-[46ch] text-pretty">{profile.introduction}</p>
      <header className="mt-[22px] mb-1 flex flex-wrap items-center justify-between gap-x-2">
        <h2>Experience &amp; education</h2>
        <a href="/resume.pdf" target="_blank" rel="noopener" className="py-1 text-[14px] leading-tight">
          Résumé<span className="max-[360px]:sr-only"> (PDF)</span> ↗
        </a>
      </header>
      <ul>
        {experience.map(({ organization, role, dates, logo, description }) => (
          <Entry key={organization + dates} name={organization} subtitle={role} dates={dates} logo={logo}>
            <p>{description}</p>
          </Entry>
        ))}
      </ul>
    </section>
  );
}

function Projects() {
  return (
    <section className="projects">
      <h2 className="mb-2">Selected projects</h2>
      <ul>
        {projects.map(({ name, subtitle, logo, description, award, links }) => (
          <Entry key={name} name={name} subtitle={subtitle} logo={logo}>
            <p>{description}</p>
            {award && <div className="award">{award}</div>}
            <div className="project-links">
              <a href={links.devpost}>Devpost ↗</a>
              <a href={links.demo}>Demo ↗</a>
              <a href={links.code}>Code ↗</a>
            </div>
          </Entry>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  return (
    <main className="site">
      <Profile />
      <Projects />
      <nav aria-label="Contact" className="contact flex flex-wrap items-center gap-x-[18px] gap-y-1.5">
        {profile.contacts.map(({ label, href }) => (
          <a key={href} href={href}>{label}</a>
        ))}
      </nav>
      <Chess />
      <div className="chess-profile flex items-center">
        <a href={profileUrl}>{username} ↗</a>
      </div>
      <footer className="text-center">{disclosure}</footer>
    </main>
  );
}
