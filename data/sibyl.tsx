import { ProjectGallery } from "@/app/project-gallery";

const images = [
  ["investigation-full.png", 2576, 1490, "Agents share findings on the live dashboard"],
  ["claims-full.png", 3254, 1868, "Claims highlighted in the original report"],
  ["flow-full.jpg", 7079, 4327, "How the eight agents work together"],
  ["report-full.png", 3456, 1988, "The final report and its supporting evidence"],
  ["ifrs-full.jpg", 951, 760, "IFRS S1 and S2 disclosure requirements"],
] as const;

export function Sibyl() {
  return (
    <div className="experience-story project-story">
      <div className="project-award">
        <span aria-hidden="true" />
        <strong>First Place</strong><i aria-hidden="true">·</i><strong>Best Use of AI/ML</strong>
      </div>
      <p>
        We built Sibyl to help analysts check claims in corporate sustainability
        reports and find gaps in what companies disclose. I designed and built
        the AI pipeline that runs when you upload a report.
      </p>
      <ProjectGallery project="Sibyl" images={images} />
      <p>
        Say a company reports that it reforested 500 hectares. Our geography
        agent can pull Sentinel-2 satellite images of the area before and after
        the project. It uses the red and near-infrared bands to estimate how
        much of that land saw an increase in vegetation.
      </p>
      <h4>Coordinating eight agents</h4>
      <p>
        I used LangGraph to split the work across eight agents. One extracts
        claims from the PDF and another decides which of five specialists to
        run in parallel. They share a record of their findings, so the agent
        checking the numbers can use the area estimate from the geography agent.
      </p>
      <p>
        I also had to decide when to stop looking for evidence. The eighth
        agent, the judge, scores the evidence for each claim based on its
        quality, consistency, completeness and whether there’s enough of it.
        I used 0.7 as a cutoff for a second look. Below that, the judge can
        flag what’s missing and send a more specific question back to the
        relevant specialist. I capped the loop at three rounds and left
        “insufficient evidence” as a valid outcome.
      </p>
      <h4>Matching claims to disclosure requirements</h4>
      <p>
        To check for missing disclosures, I needed to find the relevant
        paragraphs in the IFRS S1 and S2 standards even when a company
        phrased things differently. I used pgvector to find passages
        with similar meaning and PostgreSQL full-text search to catch exact
        terms. The two searches score results on different scales, so I used
        reciprocal rank fusion to combine them by rank.
      </p>
      <p>
        I kept the paragraph references as part of the index so an analyst
        can go straight from a flagged disclosure to the wording of the
        requirement and compare it with the original report.
      </p>
    </div>
  );
}
