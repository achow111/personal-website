export function ScientistPlatform() {
  return (
    <div className="experience-story">
      <p>
        At Abbott Laboratories, research scientists each had their own way of recording
        results from thermal cyclers, often in separate Excel spreadsheets. A typo could
        go unnoticed, and even finding a colleague’s results to compare with your own
        was difficult.
      </p>
      <p>
        During my first term at 8090, I built a platform that gave scientists a common
        way to record their experiments and search across the team’s work.
      </p>

      <h4>Modelling experimental data</h4>
      <p>
        To build the search experience, I first had to understand how scientists
        described their experiments and what they wanted to compare.
      </p>
      <p>
        The platform used an ontology, a shared vocabulary for the things scientists
        worked with and how they related to one another. Each new experiment added
        connections that scientists could search across. I designed the PostgreSQL
        schema that supported <strong>over 20,000 relationships</strong> between
        compounds, reagents, and assays.
      </p>

      <h4>From ingestion to visualization</h4>
      <p>
        I built import pipelines that validated XML and JSON files, flagged malformed
        uploads, and let scientists upload the same file again without duplicating
        records. The pipelines processed <strong>over 1,000 experiments</strong> and
        turned days of manual data entry into a task that took seconds.
      </p>
      <p>
        I also built the search and graphing tools. Scientists could search past
        experiments, select individual rows in the results, and plot them together
        on a dashboard to compare metrics side by side.
      </p>
      <p>
        I took the platform from prototype to production, showing it to scientists
        every week and refining it based on their feedback. By the end of my term,
        <strong> over 50 scientists</strong> were using it.
      </p>
    </div>
  );
}
