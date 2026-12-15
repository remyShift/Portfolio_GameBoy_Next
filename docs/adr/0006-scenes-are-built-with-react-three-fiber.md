# Scenes are built with React Three Fiber

Every 3D scene, whatever the portfolio, is written with React Three Fiber on top of three.js. The site is in React already, so a scene reads the state of the domain (ADR 0004) like any other component, draws it, and sends back what the visitor did. It can redraw only when something moves, which spares the battery of a phone, and it frees the geometries and materials it created when a scene goes away.

A scene opens its own root with `createRoot` and registers only the three.js classes it uses with `extend`, rather than going through `<Canvas>`, which brings the whole library. Measured on 15 December 2026 on a small scene with a model loader, gzipped, on top of React: 151 KB for three.js alone, 204 KB this way, 252 KB with `<Canvas>`.

## Considered Options

- **three.js alone:** rejected. It is 53 KB lighter, but every scene would have to carry its own link with React, its redraw logic and its clean-up, in each portfolio.
- **React Three Fiber with `<Canvas>`:** rejected for its weight. It handles resizing by itself, which a root opened by hand does not.

## Consequences

- Resizing the canvas is our job, written once and shared by the scenes.
- A scene is loaded after the text of the page. The home page measured on the same day has its largest paint at 3.6 s on a simulated phone, 0.7 s on a computer: a scene is compared with that.
- React Three Fiber 9.8 accepts React up to 19.3. A later React waits for it.
- Objects passed through `<primitive>`, such as a loaded model, are not freed automatically: the scene that loads them disposes of them.
- The content security policy does not allow WebAssembly, which the usual decoders of compressed models need. Models stay light enough to do without, or the policy is changed on purpose.
