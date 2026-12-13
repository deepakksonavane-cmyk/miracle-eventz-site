// Miracle Eventz site build. Run from _src/: `npm run build`.
// Templates live in pages/; built HTML is written to the repository root (..),
// where GitHub Pages serves it exactly as before.
export default function (eleventyConfig) {
  eleventyConfig.setInputDirectory("pages");
  eleventyConfig.setIncludesDirectory("_includes");
  eleventyConfig.setOutputDirectory("..");
  eleventyConfig.setQuietMode(true);
}
