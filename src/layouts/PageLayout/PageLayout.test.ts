import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(import.meta.dir, "PageLayout.astro"), "utf8")

describe("PageLayout edit-on-GitHub button", () => {
  test("renders a GitHub edit link built from the page's project-relative filePath", () => {
    expect(source).toContain("GitHubで編集する")
    expect(source).toContain("https://github.com/ricora/alg.tus-ricora.com/edit/main/${page.filePath}")
  })
})
