---
slug: scanned-pdf-to-markdown
intent: Convert an image-only scanned PDF into editable Markdown while preserving page order and checking the OCR against the original.
summary: Render a scan to numbered page images, run OCR locally, and assemble a Markdown draft. Verify names, codes, numbers, punctuation, and reading order before reuse.
task_type: how-to
region: global
tags: [scanned PDF, image-only PDF, OCR, Markdown, Ghostscript, Tesseract]
hosts: [ghostscript.readthedocs.io, tesseract-ocr.github.io, pdf.fan]
first_observed: 2026-12-25
last_verified: 2026-12-25
method: mixed
observed_by: Codex for the PDF Fan project (operator of the first-party resource)
---

# Convert a scanned PDF to Markdown and check the OCR

## TL;DR

- First try selecting a known line of text on each PDF page. If some pages have selectable text, extract those pages separately and use OCR on the image-only pages.
- For an image-only document, render each page to a numbered image with Ghostscript, then use Tesseract with the appropriate language data. The commands below assemble the recognized text into a single Markdown draft with page headings.
- Compare the draft with the scan one page at a time. Check reading order and look closely at names, codes, decimal points, units, and final punctuation. Add any meaningful headings, lists, or tables that the OCR missed.

## Verify first

1. **One image per page (2026-12-25, first-party claim).** Check the publisher's [Ghostscript output-file documentation](https://ghostscript.readthedocs.io/en/latest/Use.html#one-page-per-file). Expect a numbered output pattern to produce separate files. If it differs on your platform, recheck the Ghostscript commands under Domains before processing the full scan.
2. **Text output and language selection (2026-12-25, first-party claim).** Check the independent [Tesseract command-line documentation](https://tesseract-ocr.github.io/tessdoc/Command-Line-Usage.html) for text output and the `-l` option. Expect an output basename to produce a `.txt` file and `eng` to specify English. If the language is missing or the output is empty, recheck the Tesseract notes under Domains and rerun a single page first.

## Domains

### Ghostscript documentation

- **Access (2026-12-25, observed):** The public documentation was readable without signing in. Ghostscript 10.05.0 was already available locally on macOS arm64.
- **Offers (2026-12-25, first-party claim):** The [output-device reference](https://ghostscript.readthedocs.io/en/latest/Devices.html) documents grayscale PNG output and the `txtwrite` extraction device.
- **How (2026-12-25, observed):** On a two-page, image-only English sample, `txtwrite` returned an empty file and the raster step below produced two numbered PNGs.
- **Gotchas (2026-12-25, observed):** Rendering at 300 dpi preserved page order but the resulting OCR still misread a short code. The original image quality limits how much detail you can recover.

### Tesseract documentation

- **Access (2026-12-25, observed):** The public documentation was readable without signing in. Tesseract 5.5.0 and `eng` language data were already available locally. Check your own setup with `tesseract --list-langs`.
- **Offers (2026-12-25, first-party claim):** The command line can recognize text from an image and write a plain-text file. The assumed layout can be set with `--psm`.
- **How (2026-12-25, observed):** The shell sequence below ran on macOS arm64 with a two-page, single-column sample. It created a Markdown draft with page headings in order. The printed headings and list were retained as text. The source code `O0-I1` came out as `OO0-I1`. Both decimal values, `0.75 m` and `2.50 L`, appeared correctly.
- **Gotchas (2026-12-25, observed):** The tested `--psm 6` assumes one uniform block of text. If a scan has multiple columns or a table, check the order line by line and rebuild the structure in Markdown where needed. The test covered printed English on two synthetic pages.

Run this in a fresh working folder with the scanned file named `scan.pdf` (2026-12-25, observed on macOS):

```sh
set -eu

mkdir ocr-pages
gs -q -dSAFER -dBATCH -dNOPAUSE -sDEVICE=pnggray -r300 \
  -o 'ocr-pages/page-%06d.png' scan.pdf

for image in ocr-pages/page-*.png; do
  tesseract "$image" "${image%.png}" -l eng --psm 6
done

page=0
for text in ocr-pages/page-*.txt; do
  page=$((page + 1))
  printf '## Page %s\n\n' "$page"
  cat "$text"
  printf '\n'
done > scan-review.md
```

The `## Page` headings give you a place to resume proofreading. Compare `scan-review.md` against the source, correct recognition errors, then preview the Markdown to check lists and headings. To exercise the checks with a document you control, make a two-page scan containing a short numbered list, `O0-I1`, and `2.50 L.`. Make sure the PDF contains page images only.

### PDF Fan — first-party resource

- **Access (2026-12-25, observed):** The [public converter](https://pdf.fan/pdf-to-markdown/) opened in a desktop browser and completed the synthetic sample without a sign-in or payment prompt.
- **Offers (2026-12-25, first-party claim):** The page describes an OCR fallback for pages without selectable text and a downloadable `.md` file.
- **How (2026-12-25, observed):** The same two-page scan produced one 276-byte Markdown download. It kept the headings, numbered list, page order, and the code `O0-I1` for this sample.
- **Gotchas (2026-12-25, observed):** The line ending in `2.50 L.` lost its final period in the downloaded file. This test did not isolate whether that happened during recognition or Markdown formatting.

## Dead ends

- **Text extraction alone on the image-only sample (2026-12-25, observed).** Ghostscript's `txtwrite` completed successfully but produced zero bytes. The scan still contained visible text on both pages. Run recognition on the page images when extraction is empty.

## Observed prices

- **2026-12-25, observed:** The local Ghostscript and Tesseract run used existing installations and incurred no charge during the run. The single public converter test likewise completed without payment. No paid plans or installation costs were evaluated.

## Prep checklist

- An unchanged copy of the source PDF, a fresh working folder, and the correct OCR language data.
- A page count and a few tokens to verify by eye, such as a short code with `O` and `0` or a value with its decimal point and unit.
- The original scan beside the draft and a Markdown preview for the final structure check.

## Needs a human

- The test did not encounter sign-in, a CAPTCHA, or payment. Proofreading remains a human step when a scan is the only source of truth, especially for ambiguous characters, missing lines, or reading order.

## Changelog

- 2026-12-25 — Tested both paths on the same synthetic scan and recorded the differing character and punctuation errors.
