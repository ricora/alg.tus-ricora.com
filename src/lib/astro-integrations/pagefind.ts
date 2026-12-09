import type { AstroIntegration } from "astro"
import sirv from "sirv"
import { fileURLToPath } from "node:url"
import { existsSync } from "node:fs"
import * as path from "node:path"
import { createIndex } from "pagefind"

export const pagefind = (): AstroIntegration => {
  let outDir: string
  let pagefindDir: string

  return {
    name: "pagefind",
    hooks: {
      "astro:config:setup": ({ config, updateConfig, logger }) => {
        outDir = fileURLToPath(config.outDir)
        pagefindDir = path.join(outDir, "pagefind")

        // NOTE: Astro 7 では astro:server:setup で追加したミドルウェアより先に Astro のルーティングが処理され、
        // /pagefind/* が動的ルート ([...id]) に一致して 404 になるため、enforce: "pre" の Vite プラグインで登録する
        updateConfig({
          vite: {
            plugins: [
              {
                name: "pagefind-dev-server",
                enforce: "pre",
                apply: "serve",
                configureServer(server) {
                  if (!existsSync(pagefindDir)) {
                    logger.warn(
                      `pagefind output directory "${pagefindDir}" does not exist. Please run "astro build" before running "astro dev". Otherwise, Pagefind will not work.`,
                    )
                  }

                  const pagefindMiddleware = sirv(pagefindDir, { dev: true, etag: true })

                  server.middlewares.use((req, res, next) => {
                    const originalUrl = req.url
                    if (!originalUrl?.startsWith("/pagefind/")) return next()

                    // sirv は pagefindDir をルートとして配信するため、/pagefind の接頭辞を外して渡す
                    req.url = originalUrl.slice("/pagefind".length)
                    return pagefindMiddleware(req, res, () => {
                      // ファイルが見つからなかった場合は、URL を元に戻して後続の処理に渡す
                      req.url = originalUrl
                      next()
                    })
                  })
                },
              },
            ],
          },
        })
      },
      "astro:build:done": async ({ logger }) => {
        // Create a Pagefind search index to work with
        const { index } = await createIndex({})
        if (!index) {
          throw new Error("Failed to create Pagefind index")
        }

        // Index all HTML files in a directory
        await index.addDirectory({
          path: outDir,
        })

        // Write the index to disk
        await index.writeFiles({
          outputPath: pagefindDir,
        })

        logger.info(`Pagefind index written to ${pagefindDir}`)
      },
    },
  }
}
