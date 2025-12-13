// vite.config.js
// My Vite configuration file.
// I mainly need this for GitHub Pages deployment: setting base to "./" makes sure
// asset paths work correctly when the site is hosted from a repo subfolder (not the domain root).

import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages serves the built site from a sub-path, so using "./" keeps all imports
  // and asset URLs relative (so the build works no matter what the repo name is).
  base: "./",
});
