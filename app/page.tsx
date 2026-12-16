import { previewPosition } from "@/lib/preview-move";
import { getChessData } from "@/lib/chess-data";
import Image from "next/image";
import { Entry, EntryProvider } from "./entry";
import { profile } from "@/data/profile";
import { experience } from "@/data/experience";
import "./gallery.css";
import "./detail-link.css";
import { projects, type Project } from "@/data/projects";
import { disclosure, profileUrl, username } from "@/data/chess";
import { Chess } from "./chess";
import { ExternalLinkIcon } from "./external-link-icon";

// Refresh the pre-rendered homepage on the first request after 12 hours.
export const revalidate = 43200;

const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.SITE_URL || `https://${productionHost || "aaronchow.dev"}`;
const title = `${profile.name} — Software Engineer`;
export async function generateMetadata() {
  const { win, replay } = await getChessData();
  const gameId = win?.url.split("/").filter(Boolean).pop();
  const image = {
    url: gameId && replay
      ? `/social-preview.png?game=${encodeURIComponent(gameId)}&board=${previewPosition(replay)}`
      : "/social-preview.png",
    width: 1200,
    height: 630,
    alt: "Aaron Chow, software engineer and University of Waterloo student. AI systems and infrastructure, alongside a chessboard.",
  };

  return {
    title,
    description: profile.description,
    metadataBase: new URL(siteUrl),
    alternates: { canonical: siteUrl },
    openGraph: {
      type: "website",
      title,
      description: profile.description,
      url: siteUrl,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: profile.description,
      images: [image],
    },
  };
}

function Profile() {
  return (
    <section className="profile">
      <h1>{profile.name}</h1>
      <p className="education">
        <Image src="/logos/waterloo.svg" alt="" width={14} height={16} />
        {profile.education}
      </p>
      <p className="max-w-[46ch] text-pretty">{profile.introduction}</p>
      <header className="mt-[22px] mb-1 flex flex-wrap items-center justify-between gap-x-2">
        <h2>Experience</h2>
        <a href="/resume.pdf" target="_blank" rel="noopener" className="py-1 text-[14px] leading-tight">
          Résumé<span className="sr-only"> (PDF)</span>&nbsp;<ExternalLinkIcon />
        </a>
      </header>
      <ul>
        {experience.map(({ organization, website, role, dates, logo, description: Description }) => (
          <Entry key={organization + dates} name={organization} website={website} subtitle={role} dates={dates} logo={logo}>
            <Description />
          </Entry>
        ))}
      </ul>
    </section>
  );
}

function ProjectLinks({ links }: Pick<Project, "links">) {
  return (
    <nav aria-label="Project links" className="project-icons">
      {([
        ["Devpost", "devpost", links.devpost],
        ["Demo on YouTube", "youtube", links.demo],
        ["GitHub", "github", links.code],
      ] as const).map(([label, icon, href]) => (
        <a key={label} href={href} aria-label={label} data-label={label}
          target="_blank" rel="noopener noreferrer">
          <span className="link-icon" style={{ maskImage: `url(/icons/${icon}.svg)` }} />
        </a>
      ))}
    </nav>
  );
}

function Projects() {
  return (
    <section className="projects">
      <h2 className="mb-2">Selected projects</h2>
      <ul>
        {projects.map(({ name, subtitle, logo, links, event, story: Story }) => (
          <Entry key={name} name={name} subtitle={subtitle} logo={logo}
            event={event} headerActions={<ProjectLinks links={links} />}>
            <Story />
          </Entry>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  return (
    <EntryProvider>
      <main className="site">
        <Profile />
        <Projects />
        <nav aria-label="Contact" className="contact flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`} data-destination={profile.email}>
            <span aria-hidden="true" className="link-icon envelope" />
          </a>
          {profile.contacts.map(({ label, href, icon }) => (
            <a key={href} href={href} aria-label={label} data-destination={href}>
              <span aria-hidden="true" className="link-icon" style={{ maskImage: `url(${icon})` }} />
            </a>
          ))}
        </nav>
        <Chess />
        <div className="chess-profile flex items-center">
          <a href={profileUrl} data-destination={profileUrl} aria-label={`Chess.com profile for ${username}`}>
            <span aria-hidden="true" className="link-icon knight" />
          </a>
        </div>
        <footer className="text-center">{disclosure}</footer>
      </main>
    </EntryProvider>
  );
}
