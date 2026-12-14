// Reads coin.bin, which tools/coin/coin.py describes and writes.
export const STRIDE = 12;
export const UNITS_PER_RADIUS = 30000;
const HEADER = 4;

export type CoinMesh = { vertices: Uint8Array<ArrayBuffer>; indices: Uint16Array<ArrayBuffer> };

export function readCoin(file: ArrayBuffer): CoinMesh {
  const view = new DataView(file);
  const vertexBytes = view.getUint16(0, true) * STRIDE;
  const indexCount = view.getUint16(2, true);
  if (file.byteLength !== HEADER + vertexBytes + indexCount * 2) throw new Error("coin.bin is incomplete");
  return {
    vertices: new Uint8Array(file, HEADER, vertexBytes),
    indices: new Uint16Array(file, HEADER + vertexBytes, indexCount),
  };
}
