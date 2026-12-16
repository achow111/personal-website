export function Fairfax() {
  return (
    <div className="experience-story">
      <p>
        At Fairfax, I worked on building a retrieval-augmented generation (RAG) system
        to help financial analysts navigate derivatives contracts and over 40 years
        of financial filings.
      </p>
      <p>
        A significant part of my work involved ISDA agreements, legal documents
        governing over-the-counter derivatives transactions. Analysts frequently
        needed to locate specific contractual terms, figures, and obligations across
        these documents for compliance purposes.
      </p>

      <h4>Document ingestion</h4>
      <p>
        I used IBM Docling to parse PDFs, developing custom chunking logic that
        preserved the hierarchical structure of legal agreements and extracted
        metadata such as counterparties and effective dates.
      </p>
      <p>Each passage was indexed using two complementary representations in Qdrant.</p>
      <ul>
        <li><strong>Dense embeddings (BGE-M3)</strong> to capture semantic meaning.</li>
        <li><strong>Sparse embeddings (SPLADE-v3)</strong> to capture specific terminology and keywords.</li>
      </ul>
      <p>
        I also built a knowledge graph in Neo4j, modelling relationships between
        passages, neighbouring sections, parent documents, and company profiles.
        This allowed agents to traverse relationships through Cypher queries when
        answering questions that required information from multiple sources.
      </p>

      <h4>Agentic retrieval</h4>
      <p>
        I designed a retrieval agent that could dynamically adjust search parameters,
        metadata filters, and the number of retrieved passages.
      </p>
      <p>
        I experimented with query augmentation, using initial search results to
        formulate more informed follow-up queries, and introduced a cross-encoder
        to rerank passages by evaluating each query and passage together.
      </p>
      <p>
        A separate judge agent evaluated the retrieved evidence and directed
        further investigation when necessary.
      </p>

      <h4>Evaluating the system</h4>
      <p>
        One of the more interesting challenges was determining whether changes to
        the pipeline were actually improving retrieval.
      </p>
      <p>
        I worked with analysts to curate a set of 100 representative questions and
        instrumented the pipeline using TruLens. An LLM judge evaluated three metrics.
      </p>
      <ul>
        <li><strong>Groundedness.</strong> Is the answer supported by the retrieved evidence?</li>
        <li><strong>Context relevance.</strong> Are the retrieved passages relevant to the question?</li>
        <li><strong>Answer relevance.</strong> Does the answer actually address the question?</li>
      </ul>
      <p>
        Through experimentation with chunking strategies and cross-encoder reranking,
        I improved the average evaluation score from <strong>74% to 89%</strong>.
      </p>
      <p>
        I also built a React and Flask interface used by eight analysts to upload
        documents, configure retrieval parameters, and inspect the original sources
        behind generated answers.
      </p>
    </div>
  );
}
