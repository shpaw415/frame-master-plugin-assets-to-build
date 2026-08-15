import type { FrameMasterPlugin } from "frame-master/plugin";
import { cpSync } from "fs";
import { join } from "path";
import { name, peerDependencies, version } from "./package.json";

export type PluginOptions = {
  /** Array of paths (file or directory) with source and destination **Destination relative to the outdir** */
  paths: Array<{ src: string; dist: string; ignore?: RegExp | string[] }>;
};

export default function AssetsToBuild({
  paths,
}: PluginOptions): FrameMasterPlugin {
  return {
    name,
    version,
    requirement: {
      frameMasterVersion: peerDependencies["frame-master"],
    },
    build: {
      async afterBuild(config, result) {
        const newFiles = await Promise.all(
          paths.map((props) =>
            fileToBuildOutput({
              outDir: config.outdir!,
              ...props,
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
  ignore,
}: {
  src: string;
  dist: string;
  outDir: string;
  ignore?: RegExp | string[];
}): Promise<Bun.BuildArtifact[]> {
  const isFile = (await Bun.file(src).stat()).isFile();
  const filesInSrc = isFile
    ? [src]
    : Array.from(
        new Bun.Glob(`${src}/**`).scanSync({
          onlyFiles: true,
          absolute: false,
          dot: true,
        }),
      ).filter((filePath) => {
        if (!ignore) return true;
        if (ignore instanceof RegExp) {
          return !ignore.test(filePath);
        } else return !ignore.some((pattern) => filePath === pattern);
      });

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
