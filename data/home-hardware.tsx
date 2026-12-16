export function HomeHardware() {
  return (
    <div className="experience-story">
      <p>
        At Home Hardware, I worked on vendor-facing software as part of the company’s
        migration to a new enterprise resource planning (ERP) system.
      </p>
      <p>
        I developed API middleware in Python and a React Native application that enabled
        over <strong>1,100 vendors</strong> to manage their inventory directly from
        their mobile devices.
      </p>

      <h4>Automating document translation</h4>
      <p>
        I also built a pipeline to automate the translation of existing documentation
        from English to French to support Canadian bilingual requirements.
      </p>
      <p>
        An interesting challenge was that much of the content was embedded within
        images. I used Tesseract OCR to extract text from these images and Azure
        Translator to translate both the extracted text and the surrounding document
        content.
      </p>
      <p>
        This reduced a process originally projected to take <strong>four months to
        just two weeks</strong>.
      </p>
    </div>
  );
}
