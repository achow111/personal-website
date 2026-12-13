export type Project = {
  name: string;
  subtitle: string;
  description: string;
  award?: string;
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
    description: "Checks corporate sustainability claims against independent evidence, including satellite data and public records.",
    award: "1st place and Best AI/ML · Hack for Humanity",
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
    description: "Translates lectures in real time and answers questions with citations from course materials.",
    award: "3rd place · HackHive",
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
    description: "Flags suspicious emails and explains which details make them look like phishing attempts.",
    logo: "/logos/go-phish.svg",
    links: {
      devpost: "https://devpost.com/software/go-phish-e7qzo3",
      demo: "https://youtu.be/6sejNYlVdSA",
      code: "https://github.com/achow111/Go-Phish"
    }
  }
];
