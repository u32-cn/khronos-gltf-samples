import { T as ThrowLiteError, e as U8, D as DV } from './index-1Hw1A2RQ.esm.js';

// src/loader-gltf/meshopt-decode.ts
/**
* Lazy EXT_meshopt_compression decoder.
*
* The meshoptimizer decoder (JS glue + embedded WASM) is loaded from
* `/meshopt_decoder.js` on first use via a `<script>` injection — exactly like
* the Draco decoder. This keeps bundle size at zero bytes for scenes that do
* not load meshopt-compressed glTF assets: the entire module (including this
* file) is dynamic-imported from the meshopt feature only when an asset's
* `extensionsUsed` lists EXT_meshopt_compression.
*/
var meshoptBaseUrl = "https://cdn.babylonjs.com/";
var scriptLoadPromise = null;
function loadMeshoptScript() {
	if (scriptLoadPromise) return scriptLoadPromise;
	scriptLoadPromise = new Promise((resolve, reject) => {
		const existing = globalThis.MeshoptDecoder;
		if (existing) {
			resolve(existing);
			return;
		}
		const script = document.createElement("script");
		script.src = meshoptBaseUrl + "meshopt_decoder.js";
		const cleanup = () => {
			script.onload = null;
			script.onerror = null;
			script.remove();
		};
		const fail = (message) => {
			cleanup();
			reject(new Error(message));
		};
		script.onload = () => {
			const mod = globalThis.MeshoptDecoder;
			if (!mod) fail("meshopt_decoder.js loaded but MeshoptDecoder is undefined");
			else {
				cleanup();
				resolve(mod);
			}
		};
		script.onerror = () => fail("Failed to load meshopt_decoder.js from " + script.src);
		document.head.appendChild(script);
	});
	scriptLoadPromise.catch(() => {
		scriptLoadPromise = null;
	});
	return scriptLoadPromise;
}
/** Resolve the ready meshopt decoder module (WASM instantiated). */
async function getMeshoptDecoder() {
	const mod = await loadMeshoptScript();
	await mod.ready;
	return mod;
}

// src/loader-gltf/gltf-feature-meshopt.ts
/**
* EXT_meshopt_compression feature.
*
* Runs as a `preParse` hook — before any accessor is read — so the core loader
* and accessor reader stay unaware of meshopt. This module is only
* dynamic-imported when the asset's `extensionsUsed` lists
* EXT_meshopt_compression, which in turn loads the meshoptimizer decoder
* (`meshopt-decode.ts`) lazily.
*
* EXT_meshopt_compression is a bufferView-level codec: each compressed
* bufferView carries an extension object describing the compressed source
* (`buffer`/`byteOffset`/`byteLength`), the decoded layout (`count`/`byteStride`)
* and the codec (`mode`/`filter`). We decode every compressed bufferView, copy
* through every uncompressed one, and pack the results into a single contiguous
* binary chunk, rewriting `bufferViews` to point into it. Accessor byteOffsets
* are bufferView-relative and the per-bufferView layout (count * byteStride) is
* preserved, so the existing accessor reader resolves the decoded data
* transparently.
*/
/** Round up to the next 4-byte boundary so relocated bufferViews stay aligned
*  for Float32Array / Uint16Array / Uint32Array views over the packed buffer. */
function align4(n) {
	return n + 3 & -4;
}
var feature = {
	id: "EXT_meshopt_compression",
	async preParse(json, binChunk) {
		const bufferViews = json.bufferViews ?? [];
		const decoder = await getMeshoptDecoder();
		const materialized = new Array(bufferViews.length);
		const newOffsets = new Array(bufferViews.length);
		let total = 0;
		for (let i = 0; i < bufferViews.length; i++) {
			const bv = bufferViews[i];
			const ext = bv.extensions?.EXT_meshopt_compression;
			let bytes;
			if (ext) {
				if ((ext.buffer ?? 0) !== 0) ThrowLiteError(243, ext.buffer);
				const source = new U8(binChunk.buffer, binChunk.byteOffset + (ext.byteOffset ?? 0), ext.byteLength);
				const target = new U8(ext.count * ext.byteStride);
				decoder.decodeGltfBuffer(target, ext.count, ext.byteStride, source, ext.mode, ext.filter ?? "NONE");
				bytes = target;
			} else {
				if ((bv.buffer ?? 0) !== 0) ThrowLiteError(244, bv.buffer);
				bytes = new U8(binChunk.buffer.slice(binChunk.byteOffset + (bv.byteOffset ?? 0), binChunk.byteOffset + (bv.byteOffset ?? 0) + bv.byteLength));
			}
			materialized[i] = bytes;
			newOffsets[i] = total;
			total = align4(total + bytes.length);
		}
		const packed = new U8(total);
		for (let i = 0; i < bufferViews.length; i++) {
			const bv = bufferViews[i];
			packed.set(materialized[i], newOffsets[i]);
			bv.buffer = 0;
			bv.byteOffset = newOffsets[i];
			bv.byteLength = materialized[i].length;
			if (bv.extensions) delete bv.extensions.EXT_meshopt_compression;
		}
		return new DV(packed.buffer);
	}
};

export { feature as default };
//# sourceMappingURL=gltf-feature-meshopt-D0en-b60.esm.js.map
