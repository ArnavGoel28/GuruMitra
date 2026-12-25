// Puts the offline text reader's files under public/ocr, so it never depends on another site.
import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";

mkdirSync("public/ocr", { recursive: true });
cpSync("node_modules/tesseract.js/dist/worker.min.js", "public/ocr/worker.min.js");
for (const file of readdirSync("node_modules/tesseract.js-core")) {
  if (/lstm.*\.wasm\.js$/.test(file)) cpSync(`node_modules/tesseract.js-core/${file}`, `public/ocr/${file}`);
}
for (const language of ["eng", "hin"]) {
  const folder = `node_modules/@tesseract.js-data/${language}`;
  const best = ["4.0.0_best_int", "4.0.0_fast", "4.0.0"].find((name) => existsSync(`${folder}/${name}`));
  cpSync(`${folder}/${best}/${language}.traineddata.gz`, `public/ocr/${language}.traineddata.gz`);
}
