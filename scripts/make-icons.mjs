import fs from "node:fs";
import zlib from "node:zlib";

function png(size, rgb) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function chunk(type, data) {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const typeBuf = Buffer.from(type);
    const crcInput = Buffer.concat([typeBuf, data]);
    let c = 0xffffffff;
    for (const byte of crcInput) {
      c ^= byte;
      for (let i = 0; i < 8; i++) {
        c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
      }
    }
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE((c ^ 0xffffffff) >>> 0);
    return Buffer.concat([length, typeBuf, data, crc]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;

  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let x = 0; x < size; x++) {
      const i = 1 + x * 3;
      row[i] = rgb[0];
      row[i + 1] = rgb[1];
      row[i + 2] = rgb[2];
    }
    rows.push(row);
  }

  const idat = zlib.deflateSync(Buffer.concat(rows));
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

fs.mkdirSync("public/icons", { recursive: true });
const color = [255, 90, 54];
fs.writeFileSync("public/icons/icon-192.png", png(192, color));
fs.writeFileSync("public/icons/icon-512.png", png(512, color));
