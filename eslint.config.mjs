import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  // Three.js uniforms and scene objects are intentionally mutated in the render loop.
  {
    files: ["src/components/Scene.tsx", "src/components/GalleryPlanes.tsx"],
    rules: { "react-hooks/immutability": "off" },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "node_modules/**",
    "public/**",
    "next-env.d.ts",
  ]),
]);
