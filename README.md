# frame-master-plugin-assets-to-build

A [Frame-Master](https://github.com/shpaw415/frame-master) plugin that copies specific files or entire directories to your build output directory.

## Features

- Push entire directories or single files directly to the build output.
- Easily map source paths to destination paths relative to your `outdir`.
- Seamlessly integrates with the Frame-Master build process and registers assets automatically.

## Installation

```bash
bun add frame-master-plugin-assets-to-build
```

## Usage

Define the `paths` option and provide an array of objects specifying `src` (your file or folder) and `dist` (the destination relative to your build directory).

```typescript
import type { FrameMasterConfig } from "frame-master/server/types";
import assetsToBuild from "frame-master-plugin-assets-to-build";

const config: FrameMasterConfig = {
  HTTPServer: { port: 3000 },
  plugins: [
    assetsToBuild({
      paths: [
        { src: "public/favicon.ico", dist: "favicon.ico" },
        {
          src: "src/assets/images",
          dist: "images",
          ignore: ["not-public.md", "subfolder/ignore.txt"],
        },
      ],
    }),
  ],
};

export default config;
```

### Options

| Property | Type                                                                | Description                                                                                                                                             |
| :------- | :------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `paths`  | `Array<{ src: string, dist: string, ignore?: RegExp \| string[] }>` | The list of source files/directories and their destination paths (relative to `outdir`). Can conditionally ignore paths using regex or string literals. |

## License

MIT

```

```
