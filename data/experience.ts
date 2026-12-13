export type Experience = {
  organization: string;
  role: string;
  dates: string;
  description: string;
  logo: string;
};

export const experience: Experience[] = [
  {
    organization: "8090 Solutions",
    role: "Member of Technical Staff",
    dates: "Sep 2026–Present",
    description: "Testing software with AI agents.",
    logo: "/logos/8090.svg"
  },
  {
    organization: "8090 Solutions",
    role: "Member of Technical Staff",
    dates: "Jan–Apr 2026",
    description: "Using AI tools to build AI systems.",
    logo: "/logos/8090.svg"
  },
  {
    organization: "Fairfax Financial",
    role: "Software Developer",
    dates: "May–Aug 2025",
    description: "Building agents that search financial documents.",
    logo: "/logos/fairfax.svg"
  },
  {
    organization: "Home Hardware",
    role: "Software Developer",
    dates: "Sep–Dec 2024",
    description: "Developing APIs for vendor operations.",
    logo: "/logos/hardware.svg"
  },
  {
    organization: "Shen Capital",
    role: "Software Engineer Intern",
    dates: "Jan–Apr 2024",
    description: "Helping portfolio companies retrieve information with RAG.",
    logo: "/logos/shen.png"
  },
  {
    organization: "PE Gate",
    role: "Junior Financial Analyst",
    dates: "Jul–Aug 2022",
    description: "Analyzing financial data in Excel.",
    logo: "/logos/gate.svg"
  },
  {
    organization: "University of Waterloo",
    role: "Systems Design Engineering",
    dates: "2023–28",
    description: "Exploring how people and technology interact.",
    logo: "/logos/waterloo.svg"
  }
];
