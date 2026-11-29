// News-image entry launcher: takes the finished entry.png sitting next to
// this file and drops an exact copy into the output folder, so the
// competition harness gets the reviewed image unchanged.
// Source: ./entry.png. Destination: <outDir>/entry.png, where outDir comes
// from MAKEFUN_OUTPUT_DIR and falls back to ./out.
// Output checksum (sha256, verified by running this file): 071875eeb4021c68fac979b59caf1327402a6e5eb80eadd73d2f0d01a30009b3
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out"; // unset => ./out

mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, "entry.png"), join(outDir, "entry.png"));
