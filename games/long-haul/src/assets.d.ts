// Image imports resolve to a URL (Vite) or an inlined data URL (scripts/build-trucking-game.mjs).
declare module '*.png' {
  const src: string;
  export default src;
}
