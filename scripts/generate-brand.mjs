import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

// Renderizar los SVG con la dependencia ya fijada en el workspace de la API.
const sharp = createRequire(new URL("../apps/api/package.json", import.meta.url))("sharp");
const web = new URL("../apps/web/", import.meta.url);
const admin = new URL("../apps/admin/", import.meta.url);
const source = await readFile(new URL("public/brand/bgsorteosrd.svg", web), "utf8");
const symbol = source.match(/<defs>[\s\S]*?<\/linearGradient>/)?.[0];
const initials = source.match(/<g id="bg"[\s\S]*?<\/g>/)?.[0];
if (!symbol || !initials) throw new Error("No se encontró el monograma BG en el SVG.");

const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="38 16 680 680" width="680" height="680" role="img" aria-label="BGsorteosrd">
  ${symbol}
  </defs>
  ${initials}
</svg>\n`;
const icon = mark.replace("<defs>", '<rect x="38" y="16" width="680" height="680" rx="128" fill="#fff"/>\n  <defs>');
const preview = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="glow" cx=".14" cy=".54" r=".75">
      <stop stop-color="#3b151b"/><stop offset=".6" stop-color="#121316"/><stop offset="1" stop-color="#090a0c"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g fill="none" transform="rotate(-13 600 315)">
    <ellipse cx="600" cy="315" rx="875" ry="291" stroke="#dc0018" stroke-width="6"/>
    <ellipse cx="600" cy="315" rx="890" ry="307" stroke="#ffffff" stroke-opacity=".22" stroke-width="2"/>
    <ellipse cx="600" cy="315" rx="905" ry="353" stroke="#dc0018" stroke-opacity=".28" stroke-width="18"/>
  </g>
  <g transform="translate(62 137) scale(.5)">${source.slice(source.indexOf("<defs>"), source.lastIndexOf("</svg>"))}</g>
</svg>`;

// ICO con un directorio de imágenes PNG para distintas densidades de pantalla.
const sizes = [16, 32, 48, 64];
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
const images = [];
let offset = header.length;
for (const [index, size] of sizes.entries()) {
  const image = await sharp(Buffer.from(icon)).resize(size).png().toBuffer();
  const entry = 6 + index * 16;
  header[entry] = header[entry + 1] = size;
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(image.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += image.length;
  images.push(image);
}
const apple = await sharp(Buffer.from(mark)).resize(256).flatten({ background: "#fff" }).png().toBuffer();
for (const app of [web, admin]) {
  await writeFile(new URL("src/app/icon.svg", app), icon);
  await writeFile(new URL("src/app/apple-icon.png", app), apple);
  await writeFile(new URL("src/app/favicon.ico", app), Buffer.concat([header, ...images]));
}
await writeFile(new URL("public/brand/bgsorteosrd.svg", admin), source);
await writeFile(new URL("public/brand/bg.svg", web), mark);
await writeFile(new URL("public/brand/bgsorteosrd-claro.svg", web), source.replace('<g fill="#fff">', '<g fill="#16191d">'));
await writeFile(new URL("src/app/opengraph-image.png", web), await sharp(Buffer.from(preview)).png().toBuffer());
