import { afterEach, describe, expect, test } from "bun:test";
import assetsToBuild from "../index";
import {
  createPluginTestEnv,
  type PluginTestEnv,
  withTempDir,
  writeFixture,
} from "frame-master/testing";
import { join } from "node:path";

describe("assets-to-build plugin", () => {
  let env: PluginTestEnv | undefined;

  afterEach(async () => {
    await env?.dispose();
    env = undefined;
  });

  test("copies assets and respects ignore rules through the Frame-Master build", async () => {
    await withTempDir(async (dir) => {
      const entry = await writeFixture(dir, "src/index.ts", "export {};\n");
      const sourceDir = join(dir, "public/images");
      const ignoredPath = join(dir, "public/docs/ignore.txt");
      const outdir = join(dir, "dist");
      await writeFixture(dir, "public/images/a.png", "a");
      await writeFixture(dir, "public/images/b.png", "b");
      await writeFixture(dir, "public/images/ignore.txt", "ignore");
      await writeFixture(dir, "public/docs/readme.md", "readme");
      await writeFixture(dir, "public/docs/ignore.txt", "ignore");

      env = await createPluginTestEnv({
        plugins: [
          assetsToBuild({
            paths: [
              {
                src: sourceDir,
                dist: "images",
                ignore: /\.txt$/,
              },
              {
                src: join(dir, "public/docs"),
                dist: "docs",
                ignore: [ignoredPath],
              },
            ],
          }),
        ],
        cwd: dir,
        startServer: false,
      });

      const result = await env.build({
        buildConfig: {
          entrypoints: [entry],
          outdir,
        },
      });

      expect(result.success).toBe(true);
      expect(await Bun.file(join(outdir, "images/a.png")).text()).toBe("a");
      expect(await Bun.file(join(outdir, "images/b.png")).text()).toBe("b");
      expect(await Bun.file(join(outdir, "images/ignore.txt")).exists()).toBe(
        false,
      );
      expect(await Bun.file(join(outdir, "docs/readme.md")).text()).toBe(
        "readme",
      );
      expect(await Bun.file(join(outdir, "docs/ignore.txt")).exists()).toBe(
        false,
      );
      expect(result.outputs.map((output) => output.path)).toContain(
        join(outdir, "images/a.png"),
      );
    });
  });
});
