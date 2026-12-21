# Images and fonts

## Photography

Patryk’s photo `IMG_1458.jpeg` supplies the homepage and social preview in both languages. Keep the camera export local. It is ignored by Git and the site only uses the optimised copies in [public/images](../public/images). The web copies contain no camera metadata.

| Files | Dimensions | Purpose |
| --- | --- | --- |
| `inlet-small.avif`, `inlet-small.webp` | 540 × 405 | Small displays |
| `inlet-medium.avif` | 672 × 504 | Intermediate pixel density |
| `inlet.avif`, `inlet.webp` | 960 × 720 | Larger and high-density displays |
| `inlet-share.jpg` | 960 × 504 | Open Graph preview |

The 4∶3 crop starts 347 pixels from the top of the original. The social crop starts at 481 pixels. Both use the full width. To change the photo, replace these files and the two `home.imageAlt` descriptions. If dimensions change, also update [the homepage](../src/templates.js) and [social metadata](../src/layout.js).

## Area images

The three editorial still lifes were created with the built-in imagegen tool. They are illustrative. Each is served at 672 or 1120 pixels wide and displayed in monochrome by CSS. Replace them with personal photographs at the same paths and update the corresponding `imageAlt` fields.

### Style

[`public/images/style.webp`](../public/images/style.webp) and [`public/images/style-small.webp`](../public/images/style-small.webp)

<details>
<summary>Generation prompt</summary>

```text
Use case: photorealistic-natural
Asset type: horizontal 3:2 photograph in a quiet independent European print journal. One photograph edge to edge, no text, no page mock-up, no border, no illustration.
Primary request: An intimate, cropped study of classic men's clothes hanging together on a simple natural wooden hanger. Beautifully textured, subdued olive-brown herringbone tweed tailored jacket casually over a pale ivory cotton button-down shirt, top button undone. The detailed folds of a soft rolled lapel, collar, a dark horn button, a little buttonhole stitching, an edge of natural wood, the shirt peeking from underneath. An off-centre, very close detail of the top of the garments, the jacket fills most of the picture. Naturally lit from the left with raking light on the weave, a hint of warm stone plaster wall to the left out of focus. Quiet candid detail, personal and unstyled, not a catalog product photograph. No visible brand, no labels, no tie, no human body.
Atmosphere: a real, ordinary home. Timeless, subtle cinematic still with natural contrast and deep, rich shadows. Analog 50mm lens, nuanced subdued natural colours in a restrained palette of olive, warm ivory, wood, charcoal. Fine but noticeable tactile film grain like a vintage medium format colour negative printed on uncoated stock. Avoid orange colour cast, overprocessed or saturated colours, CGI, excessive blur, text, watermarks and artificial light.
```

</details>

### Together

[`public/images/together.webp`](../public/images/together.webp) and [`public/images/together-small.webp`](../public/images/together-small.webp)

<details>
<summary>Generation prompt</summary>

```text
Use case: photorealistic-natural
Asset type: horizontal 3:2 photograph in a quiet independent European print journal. One photograph edge to edge, no text, no page mock-up, no border, no illustration.
Primary request: A quiet, intimate moment at home. Two different hand-thrown coffee cups with coffee, one off-white speckled stoneware, the other slightly smaller in muted mossy olive glaze, comfortably within reach of each other and slightly staggered near the middle of a broad oak kitchen table. Handles turned in different directions, subtle imperfections. The edge of a softly crumpled cream linen napkin, a hint of an out-of-focus bentwood chair, an indistinct warm wall. Long oblique bands of soft light from a window to the left, faint shadows of leaves. Oblique view from above, uncluttered composition, tactile and natural, not styled product photography. No saucers, no heart, no foam art, no visible steam, no food, no flowers, no computer, no people.
Atmosphere: a real, ordinary home. Timeless, subtle cinematic still with natural contrast and deep, rich shadows. Analog 50mm lens, nuanced subdued natural colours in a restrained palette of olive, warm ivory, wood, charcoal. Fine but noticeable tactile film grain like a vintage medium format colour negative printed on uncoated stock. Avoid orange colour cast, overprocessed or saturated colours, CGI, excessive blur, text, watermarks and artificial light.
```

</details>

### Career

[`public/images/career.webp`](../public/images/career.webp) and [`public/images/career-small.webp`](../public/images/career-small.webp)

<details>
<summary>Generation prompt</summary>

```text
Use case: photorealistic-natural
Asset type: horizontal 3:2 photograph in a quiet independent European print journal. One photograph edge to edge, no text, no page mock-up, no border, no illustration.
Primary request: A candid oblique view of the corner of a work desk beside a tall window in an old apartment. A slim unbranded graphite laptop, open at an angle on the left, seen from just behind so the viewer sees the plain metal back, the slim edge and a glimpse of a keyboard, no display, no logos. Beside it lies a small open ivory paper notebook with a single dark pencil across its blank pages on the warm mid-tone wooden tabletop. Soft directional afternoon light from an old window on the right, with muted green foliage just visible through the window, out of focus in the far background. Off-centre tender composition. Emphasis on the notebook near the center with the laptop cropped at the left. No mugs, no visible writing, no desk accessories, no lamps, no person, no brands, not a corporate office.
Atmosphere: a real, ordinary home. Timeless, subtle cinematic still with natural contrast and deep, rich shadows. Analog 50mm lens, nuanced subdued natural colours in a restrained palette of olive, warm ivory, wood, charcoal. Fine but noticeable tactile film grain like a vintage medium format colour negative printed on uncoated stock. Avoid orange colour cast, overprocessed or saturated colours, CGI, excessive blur, text, watermarks and artificial light.
```

</details>

## Typography

[Newsreader](https://fontsource.org/fonts/newsreader) and [DM Sans](https://fontsource.org/fonts/dm-sans) are self-hosted. The WOFF2 files were subset with FontTools from the Fontsource Variable 5.3.1 packages. Upright faces retain weights 400–700. The italic uses weight 400. The small Latin Extended files cover the Polish alphabet alongside the base Latin files.

Both families use the SIL Open Font License. Retain the [Newsreader licence](../public/fonts/newsreader-OFL.txt) and [DM Sans licence](../public/fonts/dm-sans-OFL.txt) with the fonts.
