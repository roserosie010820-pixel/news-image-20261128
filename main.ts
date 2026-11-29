// Entry program for the news-image-20261128 competition.
// Copies the reviewed entry image (entry.png, in this repository) to the
// output directory, byte for byte. Input: ./entry.png. Output: <outDir>/entry.png
// (MAKEFUN_OUTPUT_DIR, or ./out when unset). Expected output sha256:
// 071875eeb4021c68fac979b59caf1327402a6e5eb80eadd73d2f0d01a30009b3 (101,484 bytes).
// Copy the reviewed entry image to the output directory, byte for byte.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out"; // unset => ./out

mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, "entry.png"), join(outDir, "entry.png"));
