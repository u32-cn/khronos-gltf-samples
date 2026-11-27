import { D as DV, T as ThrowLiteError, e as U8 } from './index-1Hw1A2RQ.esm.js';

// src/loader-gltf/gltf-glb-parser.ts
/** GLB binary container parsing. Kept separate so .gltf-only scenes do not ship it. */
function parseGlbContainer(buffer) {
	const view = new DV(buffer);
	if (view.getUint32(0, true) !== 1179937895) ThrowLiteError(250);
	let offset = 12;
	const jsonLength = view.getUint32(offset, true);
	if (view.getUint32(offset + 4, true) !== 1313821514) ThrowLiteError(251);
	const jsonStr = new TextDecoder().decode(new U8(buffer, offset + 8, jsonLength));
	const json = JSON.parse(jsonStr);
	offset += 8 + jsonLength;
	const binLength = view.getUint32(offset, true);
	if (view.getUint32(offset + 4, true) !== 5130562) ThrowLiteError(252);
	return {
		json,
		binChunk: new DV(buffer, offset + 8, binLength)
	};
}

export { parseGlbContainer };
//# sourceMappingURL=gltf-glb-parser-VrCZXPBn.esm.js.map
