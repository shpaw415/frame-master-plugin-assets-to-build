import type { FrameMasterPlugin } from "frame-master/plugin";
import { cpSync } from "fs";
import { join } from "path";

export type PluginOptions = {
  /** Array of paths (file or directory) with source and destination **Destination relative to the outdir** */
  paths: Array<{ src: string; dist: string }>;
};

export default function AssetsToBuild({
  paths,
}: PluginOptions): FrameMasterPlugin {
  return {
    name: "assets-to-build",
    version: "1.0.0",
    build: {
      async afterBuild(config, result) {
        const newFiles = await Promise.all(
          paths.map(({ src, dist }) =>
            fileToBuildOutput({
              src,
              dist,
              outDir: config.outdir!,
            }),
          ),
        );

        result.outputs.push(...newFiles.flat());
      },
    },
  };
}

async function fileToBuildOutput({
  src,
  dist,
  outDir,
}: {
  src: string;
  dist: string;
  outDir: string;
}): Promise<Bun.BuildArtifact[]> {
  const isFile = (await Bun.file(src).stat()).isFile();
  const filesInSrc = isFile
    ? [src]
    : Array.from(
        new Bun.Glob(`${src}/**`).scanSync({
          onlyFiles: true,
          absolute: false,
        }),
      );

  return await Promise.all(
    filesInSrc.map(async (srcFilePath) => {
      const relativePath = isFile ? "" : srcFilePath.slice(src.length + 1);
      const finalDistPath = join(outDir, dist, relativePath);
      cpSync(srcFilePath, finalDistPath, { recursive: true });
      const newFile = Bun.file(finalDistPath);
      return {
        ...newFile,
        path: finalDistPath,
        loader: "file",
        hash: Bun.hash(await newFile.arrayBuffer()).toString(),
        kind: "asset",
        sourcemap: null,
      } as Bun.BuildArtifact;
    }),
  );
}
