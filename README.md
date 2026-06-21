# Remotion Text Animation Kit

A public, reusable Remotion project with 449 text animation presets.

This repository contains original implementation code only. It does not include source code, cache files, media, assets, or private identifiers from any third-party video editor.

## What is included

- 210 enter animations
- 127 exit animations
- 112 loop animations
- One reusable React component
- A searchable static catalog in `docs/catalog.html`
- Copy-ready snippets in `snippets/`

## Install

```bash
npm install
```

## Preview

```bash
npm run dev
```

## Render one animation

```bash
npm run render:single -- --props='{"effectId":"enter_009","text":"Your text"}'
```

## Use in a composition

```tsx
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { getEffect } from "./src/effects";
import { TextAnimation } from "./src/TextAnimation";

export const Example = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: "#101116" }}>
      <TextAnimation
        effect={getEffect("enter_009")}
        text="Your text"
        frame={frame}
        durationInFrames={66}
      />
    </AbsoluteFill>
  );
};
```

## Public safety

Run the audit before publishing:

```bash
npm run verify:public
```

The audit checks the preset count, generated snippets, long private-looking IDs, local machine paths, generated media, and common third-party editor markers.

## Project pages

Open `docs/index.html` for the introduction site.
Open `docs/catalog.html` for the full searchable catalog.

## Publish the intro site

After pushing this repository to GitHub:

1. Open repository `Settings`.
2. Open `Pages`.
3. Choose `Deploy from a branch`.
4. Select branch `main` and folder `/docs`.
5. Save. GitHub will publish `docs/index.html` as the intro site.

## License

MIT
