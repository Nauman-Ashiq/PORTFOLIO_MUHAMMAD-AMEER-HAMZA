# Ameer Hamza — Design Portfolio

A Next.js App Router portfolio for architectural design and exhibition production. The experience includes a procedural WebGL tower, a horizontal project archive, project previews and dedicated case-study routes.

## Run locally

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Production

```sh
npm run build
npm start
```

Deploy with the Next.js preset on Vercel or run the production server on a Node.js host. No environment variables are required.

## Motion architecture

- `src/components/EntryChoreography.tsx` coordinates the real-task progress indicator, masked logo and GSAP SplitText entry timeline.
- `src/components/MotionProvider.tsx` owns Lenis, ScrollTrigger normalization, the spring cursor and route navigation.
- `src/components/Scene.tsx` owns the instanced tower, spline camera, GPU particles, post-processing and adaptive rendering budget.
- `src/shaders/` contains the tower, image-plane and route-curtain GLSL.
- `src/components/ProjectGallery.tsx` and `GalleryPlanes.tsx` synchronize the pinned archive with WebGL images and shared-element previews.
- `src/components/ProjectStory.tsx` contains the pinned workflow and SVG morphs.
- `src/components/VelocityType.tsx` drives the marquee and variable-font response.
- `src/lib/projects.ts` contains project information. Portfolio files and optimized images live in `public/media`.

## Accessibility and performance

The site uses static artwork and native layouts on small screens, with reduced motion, or when WebGL is unavailable. Sustained low frame rates reduce DPR and can switch the experience to static artwork. The renderer caps DPR at 2. Motion contexts, listeners, textures and render resources are released on unmount.

Frame rates depend on hardware, browser and display refresh rate. The software-rendered Chrome checks do not establish 60 or 120 FPS on physical GPUs.

## Verification

```sh
npm run build
npm run lint
npm run qa
```

The browser checks require Google Chrome. The QA command verifies navigation, previews, pinned sections and reduced-motion mobile layout. The scripts `scene-check.mjs`, `gallery-check.mjs` and `motion-check.mjs` provide additional WebGL and wheel-scroll checks. They use temporary local servers and save screenshots in the system temporary directory. The first two deliberately override the renderer identification in Chrome to exercise shaders on software WebGL.

The source portfolio PDF remains available as a download. The gallery uses optimized photographs and renderings extracted from it.
