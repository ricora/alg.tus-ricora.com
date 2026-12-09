// @ts-check

/** @type {import("prettier").Config} */
export default {
  printWidth: 120,
  semi: false,
  plugins: ["prettier-plugin-astro", "prettier-plugin-tailwindcss"],
  tailwindStylesheet: "./src/styles/global.css",
  // astro.config.ts の compressHTML と合わせる
  astroCompressHTML: "html",
  overrides: [
    {
      files: "*.astro",
      options: {
        parser: "astro",
      },
    },
  ],
}
