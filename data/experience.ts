import type { ComponentType } from "react";
import { AgenticTesting } from "./agentic-testing";
import { ScientistPlatform } from "./scientist-platform";
import { Fairfax } from "./fairfax";
import { HomeHardware } from "./home-hardware";
import { ShenCapital } from "./shen-capital";
import { PEGate } from "./pe-gate";

export type Experience = {
  organization: string;
  website: string;
  role: string;
  dates: string;
  description: ComponentType;
  logo: string;
};

export const experience: Experience[] = [
  {
    organization: "8090 Solutions",
    website: "https://www.8090.ai/",
    role: "Member of Technical Staff",
    dates: "Sep 2026–Present",
    description: AgenticTesting,
    logo: "/logos/8090.svg"
  },
  {
    organization: "8090 Solutions",
    website: "https://www.8090.ai/",
    role: "Member of Technical Staff",
    dates: "Jan–Apr 2026",
    description: ScientistPlatform,
    logo: "/logos/8090.svg"
  },
  {
    organization: "Fairfax Financial",
    website: "https://www.fairfax.ca/",
    role: "Software Developer",
    dates: "May–Aug 2025",
    description: Fairfax,
    logo: "/logos/ffh.png"
  },
  {
    organization: "Home Hardware",
    website: "https://www.homehardware.ca/",
    role: "Software Developer",
    dates: "Sep–Dec 2024",
    description: HomeHardware,
    logo: "/logos/hardware.svg"
  },
  {
    organization: "Shen Capital",
    website: "https://shencapital.ca/",
    role: "Software Engineer Intern",
    dates: "Jan–Apr 2024",
    description: ShenCapital,
    logo: "/logos/shen-icon.png"
  },
  {
    organization: "PE Gate",
    website: "https://www.pe-gate.com/",
    role: "Junior Financial Analyst",
    dates: "Jul–Aug 2022",
    description: PEGate,
    logo: "/logos/gate.svg"
  }
];
