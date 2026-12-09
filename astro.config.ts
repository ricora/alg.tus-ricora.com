import { defineConfig } from "astro/config"
import tailwindcss from "@tailwindcss/vite"
import solidJs from "@astrojs/solid-js"
import mdx from "@astrojs/mdx"
import { unified } from "@astrojs/markdown-remark"
import { remarkCallout } from "./src/lib/remark-plugins/remarkCallout"
import { remarkLinkCard } from "./src/lib/remark-plugins/remarkLinkCard"
import {
  rehypeCustomCode,
  type RehypeCustomCodeOptions,
  transformerDiff,
  transformerHighlightLine,
  transformerLineNumbers,
} from "./src/lib/rehype-plugins/custom-code"
import { remarkMetaString } from "remark-meta-string"
import {
  googleSlidesTransformer,
  oEmbedTransformer,
  remarkEmbed,
  youTubeTransformer,
  type RemarkEmbedOptions,
} from "./src/lib/remark-plugins/remarkEmbed"
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"
import { pagefind } from "./src/lib/astro-integrations/pagefind"
import sitemap from "@astrojs/sitemap"
import { remarkInlineCode } from "./src/lib/remark-plugins/remarkInlineCode"
import { bundledLanguages, createHighlighter } from "shiki"

// https://astro.build/config
export default defineConfig({
  site: "https://alg.tus-ricora.com/",
  // Astro 7 で既定値が "jsx" (インライン要素間の改行・空白を削除する) に変わったため、v6 までと同じ表示を保つ設定を明示する
  compressHTML: true,
  redirects: {
    // NOTE: Astroのバグで誤ったリダイレクト用のページが生成されるので、解決されるまでこの設定は無効化し、手動でリダイレクト用のページを生成する
    // "/p/[...id]": "/posts/[...id]",
    "/link": "/links",
    "/about-us": "/about",
    "/posts": "/archives",
  },
  integrations: [solidJs(), mdx(), sitemap(), pagefind()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    // Astro 7 からデフォルトの Markdown プロセッサが Sätteri になったため、remark/rehype プラグインを使うために unified を明示する
    processor: unified({
      remarkPlugins: [
        remarkMath,
        remarkInlineCode,
        remarkCallout,
        remarkMetaString,
        [
          remarkEmbed,
          {
            transformers: [youTubeTransformer, googleSlidesTransformer, oEmbedTransformer],
          } satisfies RemarkEmbedOptions,
        ],
        remarkLinkCard,
      ],
      rehypePlugins: [
        rehypeKatex,
        [
          rehypeCustomCode,
          {
            propsPrefix: "",
            shouldExportCodeAsProps: true,
            highlighter: await createHighlighter({
              langs: Object.keys(bundledLanguages),
              themes: ["one-dark-pro", "github-light"],
            }),
            codeToHastOptions: {
              themes: {
                themes: {
                  light: "github-light",
                  dark: "one-dark-pro",
                },
              },
              transformers: (meta) => [
                transformerLineNumbers(meta, "data"),
                transformerHighlightLine(meta, "data"),
                transformerDiff(meta, "data"),
              ],
            },
          } satisfies RehypeCustomCodeOptions,
        ],
      ],
      remarkRehype: {
        footnoteLabel: "脚注",
        footnoteLabelTagName: "span",
      },
    }),
    syntaxHighlight: false,
  },
})
