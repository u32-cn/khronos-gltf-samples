import { T as ThrowLiteError, e as U8, U as U32, I as I32, h as F32 } from './index-1Hw1A2RQ.esm.js';

// src/loader-gltf/draco-decode.ts
/**
* Lazy KHR_draco_mesh_compression decoder.
*
* The Draco decoder (JS glue + WASM) is loaded from `/draco_decoder.js` and
* `/draco_decoder.wasm` on first use via a `<script>` injection. This keeps
* bundle size at zero bytes for scenes that do not load Draco-compressed
* glTF assets — the entire module (including this file) is dynamically
* imported from extractAllMeshes only when a primitive carries
* `KHR_draco_mesh_compression`.
*
* The decoder output is always 32-bit: Float32 for FLOAT accessors,
* Uint32Array for indices. Vertex attributes match glTF accessor types
* (POSITION/NORMAL/TANGENT=VEC3, TEXCOORD_0=VEC2, ...).
*/
var dracoBaseUrl = "/";
var modulePromise = null;
var scriptLoadPromise = null;
function loadDracoScript() {
	if (scriptLoadPromise) return scriptLoadPromise;
	scriptLoadPromise = new Promise((resolve, reject) => {
		const existing = globalThis.DracoDecoderModule;
		if (existing) {
			resolve(existing);
			return;
		}
		const script = document.createElement("script");
		script.src = dracoBaseUrl + "draco_decoder.js";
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
			const factory = globalThis.DracoDecoderModule;
			if (!factory) fail("draco_decoder.js loaded but DracoDecoderModule is undefined");
			else {
				cleanup();
				resolve(factory);
			}
		};
		script.onerror = () => fail("Failed to load draco_decoder.js from " + script.src);
		document.head.appendChild(script);
	});
	scriptLoadPromise.catch(() => {
		scriptLoadPromise = null;
	});
	return scriptLoadPromise;
}
async function getDracoModule() {
	if (modulePromise) return modulePromise;
	modulePromise = (async () => {
		return (await loadDracoScript())({ locateFile: (f) => dracoBaseUrl + f });
	})();
	modulePromise.catch(() => {
		modulePromise = null;
	});
	return modulePromise;
}
/**
* Decode a KHR_draco_mesh_compression primitive.
* @param compressed - The raw bytes of the bufferView referenced by the extension.
* @param attributeMap - Map of glTF attribute name (POSITION, NORMAL, ...) to Draco unique id.
* @param accessorTypes - Map of glTF attribute name to component count (3 for VEC3, 2 for VEC2, 4 for VEC4).
*/
async function decodeDracoPrimitive(compressed, attributeMap, accessorTypes) {
	const module = await getDracoModule();
	const decoder = new module.Decoder();
	const buffer = new module.DecoderBuffer();
	buffer.Init(compressed, compressed.byteLength);
	const mesh = new module.Mesh();
	const status = decoder.DecodeBufferToMesh(buffer, mesh);
	if (!status.ok()) {
		const err = status.error_msg();
		module.destroy(buffer);
		module.destroy(mesh);
		module.destroy(decoder);
		throw new Error("Draco decode failed: " + err);
	}
	const numPoints = mesh.num_points();
	const indexCount = mesh.num_faces() * 3;
	const indexByteLength = indexCount * 4;
	const indexPtr = module._malloc(indexByteLength);
	decoder.GetTrianglesUInt32Array(mesh, indexByteLength, indexPtr);
	const indices = new U32(module.HEAPU32.buffer, indexPtr, indexCount).slice();
	module._free(indexPtr);
	const attributes = /* @__PURE__ */ new Map();
	for (const name of Object.keys(attributeMap)) {
		const uniqueId = attributeMap[name];
		const attr = decoder.GetAttributeByUniqueId(mesh, uniqueId);
		const totalComponents = numPoints * (accessorTypes[name] ?? 3);
		const isIntAttr = name === "JOINTS_0" || name === "JOINTS_1";
		const byteLength = totalComponents * 4;
		const ptr = module._malloc(byteLength);
		const dataType = isIntAttr ? module.DT_INT32 : module.DT_FLOAT32;
		decoder.GetAttributeDataArrayForAllPoints(mesh, attr, dataType, byteLength, ptr);
		if (isIntAttr) attributes.set(name, new I32(module.HEAP32.buffer, ptr, totalComponents).slice());
		else attributes.set(name, new F32(module.HEAPF32.buffer, ptr, totalComponents).slice());
		module._free(ptr);
	}
	module.destroy(buffer);
	module.destroy(mesh);
	module.destroy(decoder);
	return {
		_attributes: attributes,
		_indices: indices,
		_vertexCount: numPoints,
		_indexCount: indexCount
	};
}
/**
* Read the bufferView slice referenced by the Draco extension into a Uint8Array.
*/
function getDracoBufferViewBytes(json, binChunk, bufferViewIdx) {
	const view = json.bufferViews[bufferViewIdx];
	if (!view) ThrowLiteError(231, bufferViewIdx);
	const offset = binChunk.byteOffset + (view.byteOffset ?? 0);
	return new U8(binChunk.buffer, offset, view.byteLength);
}

// src/loader-gltf/gltf-feature-draco.ts
var TYPE_COMPONENT_COUNTS = {
	SCALAR: 1,
	VEC2: 2,
	VEC3: 3,
	VEC4: 4,
	MAT2: 4,
	MAT3: 9,
	MAT4: 16
};
var feature = {
	id: "KHR_draco_mesh_compression",
	async preMesh(jsonIn, binChunk) {
		const json = jsonIn;
		const out = /* @__PURE__ */ new Map();
		for (const mesh of json.meshes ?? []) for (const primitive of mesh.primitives ?? []) {
			const ext = primitive.extensions?.KHR_draco_mesh_compression;
			if (!ext) continue;
			const bytes = getDracoBufferViewBytes(json, binChunk, ext.bufferView);
			const accessorTypes = {};
			for (const name of Object.keys(ext.attributes)) {
				const accIdx = primitive.attributes?.[name];
				if (accIdx !== void 0 && json.accessors?.[accIdx]) accessorTypes[name] = TYPE_COMPONENT_COUNTS[json.accessors[accIdx].type] ?? 3;
			}
			const decoded = await decodeDracoPrimitive(bytes, ext.attributes, accessorTypes);
			out.set(primitive, decoded);
		}
		return out;
	}
};

export { feature as default };
//# sourceMappingURL=gltf-feature-draco-BL8CcX5h.esm.js.map
