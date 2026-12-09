// @ts-check
import eslint from "@eslint/js"
import tseslint from "typescript-eslint"
import gitignore from "eslint-config-flat-gitignore"
import eslintConfigPrettier from "eslint-config-prettier"
import globals from "globals"
import typescriptESLintParser from "@typescript-eslint/parser"
import astroESLintParser from "astro-eslint-parser"
import tailwind from "eslint-plugin-tailwindcss"
import astro from "eslint-plugin-astro"

const tailwindRecommended = /** @type {import("eslint").Linter.Config} */ (tailwind.configs.recommended)

const globalConfig = tseslint.config(
  gitignore(),
  eslint.configs.recommended,
  eslintConfigPrettier,
  tseslint.configs.recommended,
  {
    ...tailwindRecommended,
    // eslint-plugin-tailwindcss v4 の推奨設定は .astro ファイルを対象に含まないため、明示的に追加する
    files: [...(tailwindRecommended.files ?? []), "**/*.astro"],
    settings: {
      tailwindcss:
        /** @type {import("eslint-plugin-tailwindcss").PluginSettings} */
        ({
          cssConfigPath: "./src/styles/global.css",
        }),
    },
    rules: {
      ...tailwindRecommended.rules,
      "tailwindcss/no-custom-classname": [
        "warn",
        {
          whitelist: [
            // src/styles/park-ui/park-ui.css で定義されている Park UI のクラス
            "(button|code|drawer|switchRecipe|tooltip)(__[a-zA-Z]+)?(--[a-zA-Z]+_[a-zA-Z0-9]+)?",
            // @tailwindcss/typography のクラス
            "not-prose",
          ],
        },
      ],
    },
  },
  {
    rules: {
      "no-console": "error",
      "no-var": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          // AstroではPropsという名前の型を暗黙的にpropsの型として利用するため、未使用でもエラーを表示しない
          varsIgnorePattern: "(Props)|(^_)",
          argsIgnorePattern: "^_",
        },
      ],
    },
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
)

const astroConfig = tseslint.config(...astro.configs.recommended, {
  files: ["**/*.astro"],
  languageOptions: {
    parser: astroESLintParser,
    parserOptions: {
      parser: typescriptESLintParser,
      extraFileExtensions: [".astro"],
    },
  },
})

export default tseslint.config(...globalConfig, ...astroConfig)
