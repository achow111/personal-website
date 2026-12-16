import { ProjectGallery } from "@/app/project-gallery";

const images = [
  ["transcript.png", 2986, 1650, "Live lecture transcript"],
  ["pipelines.jpg", 3660, 2064, "Parallel translation and citation pipelines"],
  ["architecture-3120.png", 3120, 1760, "Rosetta’s system architecture", "architecture.png"],
  ["notes.png", 2962, 1634, "Editable notes generated after class"],
  ["landing.png", 1919, 1079, "Rosetta’s landing page"],
] as const;

export function Rosetta() {
  return (
    <div className="experience-story project-story">
      <div className="project-award">
        <span aria-hidden="true" />
        <strong>Third Place Overall</strong>
      </div>
      <p>
        We built Rosetta to help students follow lectures in a language they’re
        less comfortable with. Students can listen to translated speech, follow
        a live transcript with references to their course materials, and generate
        editable notes after class.
      </p>
      <p>
        I built the retrieval, translation and speech synthesis services and
        integrated them with the frontend.
      </p>
      <ProjectGallery project="Rosetta" images={images} />
      <h4>Live translation</h4>
      <p>
        I used the browser’s Web Speech API to transcribe incoming audio and
        streamed transcript segments to a FastAPI backend over WebSockets. Each
        segment is translated using an LLM and synthesized into speech using
        ElevenLabs, with support for six languages.
      </p>
      <p>
        I separated translation and citation retrieval into independent WebSocket
        connections so that students could continue listening to the lecture
        while Rosetta searched their course materials.
      </p>
      <h4>Getting citations under 150 ms</h4>
      <p>
        One of the more interesting problems was getting retrieval-augmented
        generation (RAG) to work in real time.
      </p>
      <p>
        Initially, I used a sliding window of two to three sentences from the
        transcript, assuming that additional context would improve retrieval
        accuracy. In practice, this introduced irrelevant context and meant we
        were often waiting for the professor to finish another sentence before
        we could even begin searching.
      </p>
      <p>
        I switched to processing individual transcript segments and removed the
        dependency on external LLM calls for retrieval.
      </p>
      <ul>
        <li><strong>Query enrichment.</strong> Replaced LLM-based keyword extraction with KeyBERT.</li>
        <li><strong>Retrieval.</strong> Used local BGE embeddings to retrieve the five most relevant passages from ChromaDB.</li>
        <li><strong>Re-ranking.</strong> Used a lightweight TinyBERT cross-encoder to evaluate each passage against the original transcript segment, returning up to three citations.</li>
      </ul>
      <p>
        I also introduced a distance threshold to skip re-ranking entirely when
        none of the retrieved passages were sufficiently relevant.
      </p>
      <p>
        Together, these changes brought end-to-end citation latency from
        approximately one second to <strong>under 150 ms</strong>.
      </p>
    </div>
  );
}
