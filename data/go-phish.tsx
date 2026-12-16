import { ProjectGallery } from "@/app/project-gallery";

const images = [
  ["screens.png", 1066, 940, "Checking an email for phishing", undefined, "detection"],
  ["screens.png", 1066, 940, "Catching fish and comparing scores", undefined, "rewards"],
  ["screens.png", 1066, 940, "All seven extension screens", undefined, "board"],
] as const;

export function GoPhish() {
  return (
    <div className="experience-story">
      <p>
        We built Go-Phish, a Chrome extension that helps users identify phishing
        emails. We also wanted to give employees an incentive to report them, so
        we built a fishing game into the extension. Every time you successfully
        identify a phishing email, you get to catch a fish.
      </p>
      <ProjectGallery project="Go-Phish" images={images} />
      <h4>Detecting phishing emails</h4>
      <p>
        We trained a Random Forest classifier using scikit-learn on over 18,600
        labelled emails, achieving <strong>96% classification accuracy</strong>.
        The model considers factors such as word choice, excessive punctuation,
        spelling and language conveying urgency.
      </p>
      <p>
        I integrated Llama 3 through Groq to explain why an email might be
        suspicious. When the classifier flags an email, the extension passes
        its contents to the LLM and displays a breakdown of the specific details
        a user should look out for.
      </p>
      <h4>Catching fish</h4>
      <p>
        I built the reward mechanics in React and TypeScript, assigning different
        probabilities to each fish based on its rarity. Users can collect fish in
        their own virtual aquarium and compete with colleagues through an
        organization-wide leaderboard.
      </p>
      <p>
        I also integrated the leaderboard with our Django backend, which stores
        user accounts, organizations and fish collections in PostgreSQL.
      </p>
      <p>The rarest catch is a Purple Whale, with a 1% drop rate.</p>
    </div>
  );
}
