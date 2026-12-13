# /// script
# dependencies = ["pypdf==6.21.4"]
# ///
"""Prepare a public copy of Aaron's LaTeX résumé, leaving the source untouched."""
import re
import sys
from io import BytesIO
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject, RectangleObject

source = Path(sys.argv[1]).expanduser() if len(sys.argv) > 1 else Path.home() / "Downloads/Aaron_Chow_Resume.pdf"
target = Path(__file__).resolve().parents[1] / "public/resume.pdf"
phone = re.compile(r"(?<!\d)(?:\+?1[.\s-]?)?\(?\d{3}\)?[.\s-]?\d{3}[.\s-]?\d{4}(?!\d)")


def check_public(reader):
    for page in reader.pages:
        text = page.extract_text()
        if not text.strip() or phone.search(text):
            sys.exit("Cannot verify a phone-free text layer. Export a public PDF without a number.")
        for link in page.get("/Annots", []):
            uri = str(link.get_object().get("/A", {}).get("/URI", ""))
            if uri.lower().startswith("tel:") or phone.search(uri):
                sys.exit("Remove phone links from the source before updating the public résumé.")


reader = PdfReader(source)
page = reader.pages[0]
if phone.search(page.extract_text()):
    # Match just the phone and first separator in this pdfTeX template.
    # Leave unfamiliar PDF layouts untouched instead of guessing at coordinates.
    content = page.get_contents().get_data()
    header = re.search(
        rb"\[\(\d{3}-\d{3}-\d{4}\)\]TJ/F\d+ [\d.]+ Tf ([\d.]+) 0 Td "
        rb"\[\(j\)\]TJ/F\d+ [\d.]+ Tf ([\d.]+) 0 Td ", content
    )
    links = [a.get_object() for a in page["/Annots"][:3]]
    if not header or len(links) != 3 or not all(
        expected in link["/A"]["/URI"]
        for link, expected in zip(links, ("mailto:", "linkedin.com/", "github.com/"))
    ):
        sys.exit("Unrecognized contact layout. Export a phone-free PDF and rerun this command.")
    # Keep the name fixed. Center the remaining contact line, including its
    # separately drawn underlines, separators, and clickable link rectangles.
    shift = sum(float(value) for value in header.groups()) / 2
    underlines = list(re.finditer(rb"0 l S\s+Q", content[header.end():]))
    if len(underlines) < 3:
        sys.exit("Missing contact underlines. Export a phone-free PDF instead.")
    end = header.end() + underlines[2].end()
    email_end = content.index(b"ET", header.end()) + 2
    stream = DecodedStreamObject()
    stream.set_data(
        content[:header.start()] + f"{shift} 0 Td ".encode()
        + content[header.end():email_end]
        + f"\nq 1 0 0 1 {-shift} 0 cm\n".encode()
        + content[email_end:end] + b"\nQ\n" + content[end:]
    )
    page[NameObject("/Contents")] = stream
    for link in links:
        x1, y1, x2, y2 = link["/Rect"]
        link[NameObject("/Rect")] = RectangleObject([x1 - shift, y1, x2 - shift, y2])
    writer = PdfWriter()
    writer.append(reader)
    writer.add_metadata(reader.metadata or {})
    output = BytesIO()
    writer.write(output)
    pdf = output.getvalue()
else:
    pdf = source.read_bytes()

check_public(PdfReader(BytesIO(pdf)))
target.write_bytes(pdf)
print("Updated public/resume.pdf. Review the public copy before deploying.")
