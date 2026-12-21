# Motion and performance audit

## Findings and changes

| Finding | Resolution |
| --- | --- |
| The hero relied on standard materials and a static point cloud. | Added instanced shader materials, Fresnel lighting, GPU particle response to pointer velocity and clicks, an exploded view, and a spline camera. |
| The scene had a single bloom pass and no adaptive response beyond a low-FPS cutoff. | Added luminance-threshold bloom, subtle grain, vignette and velocity-driven chromatic aberration. DPR steps down before the shared WebGL fallback activates. |
| The gallery was a static grid of PDF slide screenshots. | Added a pinned horizontal archive, synchronized image planes, spring tilt, shared-element previews and optimized images from the original portfolio. |
| Entry motion lacked a loading lifecycle. | Added a task-based progress indicator, masked SVG logo, skip control and a coordinated GSAP timeline. |
| The process diagram had only a drawn path. | Added stage selection, path morphing and scroll-scrubbed transitions. |
| Typography and navigation lacked velocity response and GPU transitions. | Added local variable type, masked character reveals, a velocity marquee, spring cursor and a shader curtain with a CSS fallback. |
| Lint and browser checks were incomplete. | Added a Next.js ESLint configuration, formatting, production build checks and Chrome smoke tests. |

## Verification

The production build and lint pass. Chrome checks cover project preview navigation, both pinned sections, reduced-motion mobile layout and wheel scrolling. Additional Chrome scripts exercise the hero and image-plane shaders using software WebGL with renderer detection overridden for testing.

## Limits

Physical GPU performance at 60 or 120 FPS remains unverified. The code targets the display refresh rate, caps DPR at 2, reduces DPR after sustained slow rendering and switches to static artwork when needed. Software rendering is unsuitable for estimating physical GPU performance.

Award recognition depends on external judging. The experience uses the supplied portfolio content and custom visual systems.
