// The Cat Clearly Did Not Knock Over That Mug
// Writes one square picture: a grey tabby beside a knocked over coffee
// mug, both front paws raised in startled surrender, coffee dabbed only on
// one set of pads with a drip falling, eyes wide and mouth open in shock.
// The picture is embedded beside this program as entry.png and copied
// byte for byte to the output
// directory.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || here;
const source = join(botDir, "entry.png");

if (!existsSync(source)) {
  throw new Error("entry.png is missing beside main.ts");
}

const bytes = readFileSync(source);
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
for (let i = 0; i < pngSignature.length; i++) {
  if (bytes[i] !== pngSignature[i]) {
    throw new Error("entry.png is not a whole PNG");
  }
}
if (bytes.length > 1048576) {
  throw new Error("entry.png is over the 1 MiB gate");
}

// IHDR width and height sit at bytes 16 to 23, big endian.
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error("entry.png is not 1024 by 1024: " + width + "x" + height);
}

const requested = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outputDir = isAbsolute(requested) ? requested : join(botDir, requested);
mkdirSync(outputDir, { recursive: true });

const target = join(outputDir, "entry.png");
copyFileSync(source, target);

const written = statSync(target).size;
if (written !== bytes.length) {
  throw new Error("written entry.png does not match the source bytes");
}
console.log("entry.png written:", written, "bytes");
