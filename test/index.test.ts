import { test, expect, describe, afterAll } from "bun:test";
import assetsToBuild from "../index";
import { rmSync, writeFileSync, mkdirSync } from "fs";

describe("assets-to-build plugin", () => {
  afterAll(() => {
    rmSync("test-out", { recursive: true, force: true });
    rmSync("test-src", { recursive: true, force: true });
  });

  test("should copy files and respect ignore rules string array", async () => {
    mkdirSync("test-src/images", { recursive: true });
    writeFileSync("test-src/images/a.png", "a");
    writeFileSync("test-src/images/b.png", "b");
    writeFileSync("test-src/images/ignore.txt", "ignore");

    const plugin = assetsToBuild({
      paths: [
        {
          src: "test-src/images",
          dist: "images",
          ignore: ["test-src/images/ignore.txt"],
        },
      ],
    });

    const result: Bun.BuildOutput = { logs: [], outputs: [], success: true };
    await plugin.build!.afterBuild!(
      { outdir: "test-out" } as any,
      result,
      {} as any,
    );

    const outFiles = Array.from(
      new Bun.Glob("**/*").scanSync({ cwd: "test-out", onlyFiles: true }),
    );

    expect(outFiles).toContain("images/a.png");
    expect(outFiles).toContain("images/b.png");
    expect(outFiles).not.toContain("images/ignore.txt");
  });

  test("should copy files and respect ignore rules regexp", async () => {
    mkdirSync("test-src/docs", { recursive: true });
    writeFileSync("test-src/docs/a.md", "a");
    writeFileSync("test-src/docs/b.md", "b");
    writeFileSync("test-src/docs/ignore.txt", "ignore");

    const plugin = assetsToBuild({
      paths: [
        {
          src: "test-src/docs",
          dist: "docs",
          ignore: /\.txt$/,
        },
      ],
    });

    const result: Bun.BuildOutput = { logs: [], outputs: [], success: true };
    await plugin.build!.afterBuild!(
      { outdir: "test-out" } as any,
      result,
      {} as any,
    );

    const outFiles = Array.from(
      new Bun.Glob("**/*").scanSync({ cwd: "test-out", onlyFiles: true }),
    );

    expect(outFiles).toContain("docs/a.md");
    expect(outFiles).toContain("docs/b.md");
    expect(outFiles).not.toContain("docs/ignore.txt");
  });

  test("should handle non-existent source gracefully", async () => {
    const plugin = assetsToBuild({
      paths: [
        {
          src: "test-src/non-existent",
          dist: "non-existent",
        },
      ],
    });

    const result: Bun.BuildOutput = { logs: [], outputs: [], success: true };
    await plugin.build!.afterBuild!(
      { outdir: "test-out" } as any,
      result,
      {} as any,
    );

    expect(result.outputs.length).toBe(0);
  });
});
