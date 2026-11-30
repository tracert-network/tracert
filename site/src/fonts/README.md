# Fonts

IBM Plex Sans (400, 500, 600) and IBM Plex Mono (400, 500), loaded by `next/font/local` in
[`src/app/layout.tsx`](../app/layout.tsx). The CSS variables are `--font-plex-sans` and
`--font-plex-mono`, which [`globals.css`](../app/globals.css) uses in `--font-sans` and `--font-mono`.

## Licence

IBM Plex is © 2017 IBM Corp., licensed under the SIL Open Font License 1.1, with Reserved Font
Name "Plex". The full text is in [`OFL.txt`](OFL.txt); keep it beside the fonts. The OFL allows
redistributing the fonts bundled with software. These files are redistributed **unchanged**, as
Google Fonts serves them. Do not subset, convert or otherwise edit them here: a modified version
may not keep the name "Plex" under the OFL.

## Where the files come from

Google Fonts, Sans font version 3.201 and Mono 2.3 (`v23` in the URLs), latin + latin-ext
character sets, one static file per weight. They came from Google's older CSS API with a browser
user agent that supports woff2 but not `unicode-range`, because that is the only form where one
file per weight covers both character sets (`next/font/local` cannot split a family by
`unicode-range`):

```sh
curl -A 'Mozilla/5.0 (Windows NT 10.0; rv:40.0) Gecko/20100101 Firefox/40.0' \
  'https://fonts.googleapis.com/css?family=IBM+Plex+Sans:400,500,600|IBM+Plex+Mono:400,500&subset=latin,latin-ext'
```

| File | Source URL (fonts.gstatic.com) | SHA-256 |
| --- | --- | --- |
| `ibm-plex-sans-400.woff2` | `/s/ibmplexsans/v23/zYXGKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1swZSAXcomDVmadSD6llDCag4.woff2` | `4115ec6d21e6e641c130b3a60c61fbf3a3f99c4d2e8ce4d022994770ec49daa0` |
| `ibm-plex-sans-500.woff2` | `/s/ibmplexsans/v23/zYXGKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1swZSAXcomDVmadSD2FlDCag4.woff2` | `d6b7181b89094767235053ff54836855b83169411e0c4cd86febeafd8fc6fe8e` |
| `ibm-plex-sans-600.woff2` | `/s/ibmplexsans/v23/zYXGKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1swZSAXcomDVmadSDNF5DCag4.woff2` | `bb1310e7993f8bf9b5e146f4c1c6c7eb9fc6646dfb74f7f3766c99e66692eede` |
| `ibm-plex-mono-400.woff2` | `/s/ibmplexmono/v23/-F63fjptAgt5VM-kVkqdyU8n1iEq1w.woff2` | `67392d69dac1657b7fca47d5b592003427717c835bd96380c7f3c94289d477d8` |
| `ibm-plex-mono-500.woff2` | `/s/ibmplexmono/v23/-F6qfjptAgt5VM-kVkqdyU8n3twJwl5Fgg.woff2` | `2a56014b17832050da19bf9f65ed9d5f95f09010ad23ca738cc818011cd80552` |

Characters outside these sets (Greek, Cyrillic, Vietnamese, arrows, emoji) render in the
metric-matched Arial fallback faces declared in `globals.css` (`IBM Plex Sans Fallback`,
`IBM Plex Mono Fallback`), then the rest of the `--font-sans` / `--font-mono` stack. Those
metrics belong to these font files: recompute them if the fonts ever change.

## Why not `next/font/google`

Until 2026-11, `next/font/google` downloaded these fonts during `next build`. Builds on GitHub
Actions and Vercel failed at random with `Module not found: Can't resolve
'@vercel/turbopack-next/internal/font/google/font'` / `next/font/google queries have exactly one
entry`. Cause: Google sometimes answers the stylesheet request with font URLs of the form
`fonts.gstatic.com/l/font?kit=…&skey=…&v=v23`, and Turbopack (Next 16.2.12) cannot parse a font
URL that carries its own query string. Committed files take Google out of the build.
