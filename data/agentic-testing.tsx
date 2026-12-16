export function AgenticTesting() {
  return (
    <div className="experience-story">
      <p>
        I’m working on Software Factory, a platform that uses AI agents throughout the SDLC.
        My focus is simple: using AI agents to test software the way a human would.
      </p>
      <p>
        I built the Test module, which allows users to describe test cases in natural language
        and have agents execute them in isolated browser environments in the cloud. Each agent
        interacts with the application, verifies expected behaviour, and returns screenshots
        and recordings as evidence, along with a verdict.
      </p>

      <h4>The agent harness</h4>
      <p>
        A large part of my work has been designing the harness that guides agents through
        test executions.
      </p>
      <ul>
        <li><strong>Seeding.</strong> Preparing the application state, user accounts, and test data needed to reproduce scenarios.</li>
        <li><strong>Actions.</strong> Interacting with the browser through Playwright, with field guides for complex workflows.</li>
        <li><strong>Verdicts.</strong> Defining what constitutes a valid assertion and outcome, and collecting supporting evidence.</li>
      </ul>
      <p>
        An interesting problem has been figuring out how to make these agents better over
        time. We introduced a recursive self-improvement (RSI) loop, using automations to
        study past test executions, identify recurring agent failures, and make changes to
        the harness, field guides, and test cases themselves.
      </p>

      <h4>Rethinking browser interaction</h4>
      <p>
        I also spent time experimenting with how agents interact with browsers, as having an
        LLM reason through every click, keystroke, and navigation can quickly become expensive
        and slow.
      </p>
      <p>
        I built a browser driver that translates the browser’s accessibility tree into a
        structured menu of available actions. A smaller decision model handles browser
        interactions, leaving higher-level reasoning to the primary agent. This accelerated
        browser execution by <strong>10.7×</strong> while reducing model costs by <strong>35%</strong>.
      </p>
      <p>
        I also explored the opposite direction. What if we gave the agent more freedom and
        less infrastructure?
      </p>
      <p>
        Drawing inspiration from Rich Sutton’s{" "}
        <a href="https://bitterlesson.org/" target="_blank" rel="noopener noreferrer">The Bitter Lesson</a>,
        I experimented with replacing a collection of predefined Playwright tools with a
        single tool that allowed the agent to write and execute its own browser automation code.
      </p>
      <p>
        The agent achieved the same accuracy while reducing test execution time from
        11 minutes to 7 minutes, a <strong>36% reduction</strong>.
      </p>
      <p>
        What I found particularly interesting was how much the agent could accomplish when
        given the freedom to decide <em>how</em> to solve a problem.
      </p>
    </div>
  );
}
