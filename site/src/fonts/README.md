# Fonts

Overpass (400, 600, 700, 800) and Overpass Mono (400, 600), loaded by `next/font/local` in
[`src/app/layout.tsx`](../app/layout.tsx). The CSS variables are `--font-overpass` and
`--font-overpass-mono`, which [`globals.css`](../app/globals.css) uses in `--font-sans` and
`--font-mono`. Overpass is inspired by Highway Gothic, the lettering on US road signs, which suits the
site's look: a route sign. Overpass Mono is for code, URLs and commands only.

## Licence

Overpass and Overpass Mono are © 2021 The Overpass Project Authors
(https://github.com/RedHatOfficial/Overpass), licensed under the SIL Open Font License 1.1, with no
Reserved Font Name. The full text is in [`OFL.txt`](OFL.txt) (the same for both families); keep it
beside the fonts. The OFL allows redistributing the fonts bundled with software. These files are
redistributed unchanged, as Google Fonts serves them.

## Where the files come from

Google Fonts, Overpass `v19` and Overpass Mono `v21` in the URLs, one static file per weight. They
came from Google's older CSS API with a browser user agent that supports woff2 but not
`unicode-range`, because that is the only form where one file per weight covers both the latin and
latin-ext character sets (`next/font/local` cannot split a family by `unicode-range`):

```sh
curl -A 'Mozilla/5.0 (Windows NT 10.0; rv:40.0) Gecko/20100101 Firefox/40.0' \
  'https://fonts.googleapis.com/css?family=Overpass:400,600,700,800|Overpass+Mono:400,600&subset=latin,latin-ext'
```

| File | Source URL (fonts.gstatic.com) | SHA-256 |
| --- | --- | --- |
| `overpass-400.woff2` | `/s/overpass/v19/qFda35WCmI96Ajtm83upeyoaX6QPnlo6_PPbMJqK.woff2` | `72c5e137608e935725b3987c8a6aa24bcfd184eb061966b9005680ecca9b3a9d` |
| `overpass-600.woff2` | `/s/overpass/v19/qFda35WCmI96Ajtm83upeyoaX6QPnlo6IvTbMJqK.woff2` | `07dbbb8833ed4eb81feb1167fc25ff774fdc90820b342891fb9783d88ef4399c` |
| `overpass-700.woff2` | `/s/overpass/v19/qFda35WCmI96Ajtm83upeyoaX6QPnlo6G_TbMJqK.woff2` | `2252b19c9e872129d5822891ec6eaf3415245c9cfdd7079e14f73f022efa8080` |
| `overpass-800.woff2` | `/s/overpass/v19/qFda35WCmI96Ajtm83upeyoaX6QPnlo6fPTbMJqK.woff2` | `dcf4f15a321e0374b890da159c403d49a3f285e5678493b37197afa4ecb6f8f3` |
| `overpass-mono-400.woff2` | `/s/overpassmono/v21/_Xm5-H86tzKDdAPa-KPQZ-AC_COcRycquHlL6EXUonz6VOs.woff2` | `bc16bda29e2d2e44d7fec9f973b264a55bce46250b24aa667544bdcf9ec15e4c` |
| `overpass-mono-600.woff2` | `/s/overpassmono/v21/_Xm5-H86tzKDdAPa-KPQZ-AC_COcRycquHlL6EUKpXz6VOs.woff2` | `c3249851323e203d3a234f094a204966d5ccee529a5d53391af6bbfda2be352a` |

Characters outside these sets (Greek, Cyrillic, arrows, emoji) render in the metric-matched Arial
fallback face that `next/font/local` generates from these files (`adjustFontFallback`, on by
default), then the rest of the `--font-sans` / `--font-mono` stack.

## Why not `next/font/google`

Until 2026-11, `next/font/google` downloaded the site's fonts during `next build`. Builds on GitHub
Actions and Vercel failed at random with `Module not found: Can't resolve
'@vercel/turbopack-next/internal/font/google/font'` / `next/font/google queries have exactly one
entry`. Cause: Google sometimes answers the stylesheet request with font URLs of the form
`fonts.gstatic.com/l/font?kit=…&skey=…&v=…`, and Turbopack (Next 16.2.12) cannot parse a font URL
that carries its own query string. Committed files take Google out of the build.
