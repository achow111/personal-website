import { GoPhish } from "./go-phish";
import { Rosetta } from "./rosetta";
import { Sibyl } from "./sibyl";
import type { ComponentType } from "react";

export type Project = {
  name: string;
  subtitle: string;
  story: ComponentType;
  event: string;
  logo: string;
  links: {
    devpost: string;
    demo: string;
    code: string;
  };
};

export const projects: Project[] = [
  {
    name: "Sibyl",
    subtitle: "Sustainability fact-checking",
    story: Sibyl,
    event: "Hack for Humanity 2026",
    logo: "/logos/sibyl.png",
    links: {
      devpost: "https://devpost.com/software/sibyl-x8gpor",
      demo: "https://youtu.be/YWpDHMI29LM",
      code: "https://github.com/HackForHumanity2026/Sibyl"
    }
  },
  {
    name: "Rosetta",
    subtitle: "Live lecture translation",
    story: Rosetta,
    event: "HackHive 2026",
    logo: "/logos/rosetta.svg",
    links: {
      devpost: "https://devpost.com/software/rosetta-hq6aby",
      demo: "https://youtu.be/lfkztHWLoCs",
      code: "https://github.com/AbeerDas/Rosetta-HackHive"
    }
  },
  {
    name: "Go-Phish",
    subtitle: "Phishing detection",
    story: GoPhish,
    event: "CTRL+HACK+DEL 2024",
    logo: "/logos/go-phish.svg",
    links: {
      devpost: "https://devpost.com/software/go-phish-e7qzo3",
      demo: "https://youtu.be/6sejNYlVdSA",
      code: "https://github.com/achow111/Go-Phish"
    }
  }
];
