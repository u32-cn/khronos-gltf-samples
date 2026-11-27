import { h as F32, U as U32, f as U16, e as U8 } from './index-1Hw1A2RQ.esm.js';

// src/loader-gltf/gltf-strided-attribute.ts
var FLOAT = 5126;
var UNSIGNED_SHORT = 5123;
var UNSIGNED_INT = 5125;
/** Copy an over-strided glTF accessor into tight typed-array storage. */
function copyStridedAttribute(accessor, bufferView, binChunk, componentCount, componentBytes) {
	const ct = accessor.componentType;
	const count = accessor.count;
	const out = new (ct === FLOAT ? F32 : ct === UNSIGNED_INT ? U32 : ct === UNSIGNED_SHORT ? U16 : U8)(count * componentCount);
	const base = (bufferView.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
	const stride = bufferView.byteStride;
	for (let v = 0; v < count; v++) {
		const row = base + v * stride;
		for (let c = 0; c < componentCount; c++) {
			const off = row + c * componentBytes;
			out[v * componentCount + c] = ct === FLOAT ? binChunk.getFloat32(off, true) : ct === UNSIGNED_INT ? binChunk.getUint32(off, true) : ct === UNSIGNED_SHORT ? binChunk.getUint16(off, true) : binChunk.getUint8(off);
		}
	}
	return out;
}

export { copyStridedAttribute };
//# sourceMappingURL=gltf-strided-attribute-BZQ5O5dW.esm.js.map
