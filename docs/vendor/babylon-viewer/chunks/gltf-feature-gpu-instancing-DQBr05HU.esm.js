import { T as ThrowLiteError, r as resolveAccessor, at as setThinInstances, h as F32, au as composeMat4IntoBuffer } from './index-1Hw1A2RQ.esm.js';

// src/mesh/enable-thin-instance-world-bounds.ts
function expandThinInstanceWorldBounds(bounds, mesh) {
	const boundMin = mesh.boundMin;
	const boundMax = mesh.boundMax;
	const world = mesh.worldMatrix;
	const thinInstances = mesh.thinInstances;
	const matrices = thinInstances.matrices;
	const count = Math.min(thinInstances.count, matrices.length / 16 | 0);
	const center = [
		(boundMin[0] + boundMax[0]) * .5,
		(boundMin[1] + boundMax[1]) * .5,
		(boundMin[2] + boundMax[2]) * .5
	];
	const extent = [
		(boundMax[0] - boundMin[0]) * .5,
		(boundMax[1] - boundMin[1]) * .5,
		(boundMax[2] - boundMin[2]) * .5
	];
	for (let instanceIndex = 0; instanceIndex < count; instanceIndex++) {
		const matrixOffset = instanceIndex * 16;
		let linearSize = 0;
		for (let row = 0; row < 3; row++) for (let column = 0; column < 3; column++) linearSize += Math.abs(matrices[matrixOffset + column * 4 + row]);
		if (linearSize < 1e-9) continue;
		for (let row = 0; row < 3; row++) {
			let transformedCenter = world[12 + row];
			let transformedRadius = 0;
			for (let column = 0; column < 3; column++) {
				let coefficient = 0;
				for (let inner = 0; inner < 3; inner++) coefficient += world[inner * 4 + row] * matrices[matrixOffset + column * 4 + inner];
				transformedCenter += coefficient * center[column];
				transformedRadius += Math.abs(coefficient) * extent[column];
			}
			for (let inner = 0; inner < 3; inner++) transformedCenter += world[inner * 4 + row] * matrices[matrixOffset + 12 + inner];
			const min = transformedCenter - transformedRadius;
			const max = transformedCenter + transformedRadius;
			const minKey = row === 0 ? "minX" : row === 1 ? "minY" : "minZ";
			const maxKey = row === 0 ? "maxX" : row === 1 ? "maxY" : "maxZ";
			if (min < bounds[minKey]) bounds[minKey] = min;
			if (max > bounds[maxKey]) bounds[maxKey] = max;
		}
	}
}
/** Enable exact `worldMatrix × instanceMatrix × localBounds` setup-time bounds for a thin-instance mesh. */
function enableThinInstanceWorldBounds(mesh) {
	if (!mesh.thinInstances) ThrowLiteError(619);
	mesh._expandWorldBounds = expandThinInstanceWorldBounds;
}

// src/loader-gltf/gltf-feature-gpu-instancing.ts
/** glTF EXT_mesh_gpu_instancing extension.
*
*  Attaches hardware-instanced thin instances to every mesh that belongs to a
*  node carrying `extensions.EXT_mesh_gpu_instancing`. The extension provides
*  per-instance TRANSLATION / ROTATION / SCALE accessors (all optional); each
*  instance matrix is composed as T·R·S in the node's local frame. The node's
*  own TRS is applied through the regular parent-chain world matrix at render
*  time (`finalWorld = mesh.world * instanceWorld` in thin-instance-fragment),
*  so instance matrices must NOT pre-multiply the node transform.
*
*  Dynamically imported by load-gltf only when the asset declares the
*  extension in `extensionsUsed`, so bundles pay zero bytes otherwise.
*
*  Spec: https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_mesh_gpu_instancing/README.md
*/
/** Collect every Mesh child (direct children only — matches buildNodeHierarchy). */
function collectMeshesUnderNode(tn) {
	const out = [];
	for (const c of tn?.children ?? []) if (c && typeof c === "object" && "material" in c) out.push(c);
	return out;
}
function buildInstanceMatrices(translation, rotation, scale, count) {
	const matrices = new F32(count * 16);
	for (let i = 0; i < count; i++) {
		const tx = translation ? translation[i * 3] : 0;
		const ty = translation ? translation[i * 3 + 1] : 0;
		const tz = translation ? translation[i * 3 + 2] : 0;
		const qx = rotation ? rotation[i * 4] : 0;
		const qy = rotation ? rotation[i * 4 + 1] : 0;
		const qz = rotation ? rotation[i * 4 + 2] : 0;
		const qw = rotation ? rotation[i * 4 + 3] : 1;
		const sx = scale ? scale[i * 3] : 1;
		const sy = scale ? scale[i * 3 + 1] : 1;
		const sz = scale ? scale[i * 3 + 2] : 1;
		composeMat4IntoBuffer(matrices, i * 16, tx, ty, tz, qx, qy, qz, qw, sx, sy, sz);
	}
	return matrices;
}
var ext = {
	id: "EXT_mesh_gpu_instancing",
	async applyAsset(_meshes, _root, ctx) {
		const { _json: json, _binChunk: binChunk, _nodeMap: nodeMap } = ctx;
		if (!nodeMap) return {};
		const nodes = json.nodes ?? [];
		for (let nodeIdx = 0; nodeIdx < nodes.length; nodeIdx++) {
			const attrs = nodes[nodeIdx]?.extensions?.EXT_mesh_gpu_instancing?.attributes;
			if (!attrs) continue;
			const tn = nodeMap[nodeIdx];
			if (!tn) continue;
			const meshesForNode = collectMeshesUnderNode(tn);
			if (meshesForNode.length === 0) continue;
			const tAcc = attrs.TRANSLATION !== void 0 ? resolveAccessor(json, binChunk, attrs.TRANSLATION) : null;
			const rAcc = attrs.ROTATION !== void 0 ? resolveAccessor(json, binChunk, attrs.ROTATION) : null;
			const sAcc = attrs.SCALE !== void 0 ? resolveAccessor(json, binChunk, attrs.SCALE) : null;
			let count = 0;
			for (const acc of [
				tAcc,
				rAcc,
				sAcc
			]) {
				if (!acc) continue;
				if (count === 0) count = acc._count;
				else if (acc._count !== count) ThrowLiteError(242, nodeIdx);
			}
			if (count === 0) continue;
			const matrices = buildInstanceMatrices(tAcc ? tAcc._data : null, rAcc ? rAcc._data : null, sAcc ? sAcc._data : null, count);
			for (const mesh of meshesForNode) {
				setThinInstances(mesh, matrices, count);
				enableThinInstanceWorldBounds(mesh);
			}
		}
		return {};
	}
};

export { ext as default };
//# sourceMappingURL=gltf-feature-gpu-instancing-DQBr05HU.esm.js.map
