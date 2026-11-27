import { h as F32, j as createMappedBuffer, B as BU, U as U32, e as U8 } from './index-1Hw1A2RQ.esm.js';

/** Floats per (target, vertex) in the deltas buffer: position xyz + normal xyz. */
var MORPH_FLOATS_PER_VERTEX = 6;
/** Create morph target GPU data from parsed glTF targets.
*  @param engine       - Engine context (provides GPU device)
*  @param targets      - Array of `{positions, normals}` deltas per target
*  @param vertexCount  - Number of vertices in the base mesh
*  @param morphWeights - Initial morph weights (one per target, may be null)
*  @param names        - Optional index-aligned diagnostic names; count need not match targets
*/
function createMorphTargets(engine, targets, vertexCount, morphWeights, names) {
	const targetCount = targets.length;
	const deltaData = new F32(targetCount * vertexCount * MORPH_FLOATS_PER_VERTEX);
	for (let t = 0; t < targetCount; t++) {
		const tgt = targets[t];
		const tBase = t * vertexCount * MORPH_FLOATS_PER_VERTEX;
		for (let v = 0; v < vertexCount; v++) {
			const o = tBase + v * MORPH_FLOATS_PER_VERTEX;
			deltaData[o] = tgt.positions[v * 3];
			deltaData[o + 1] = tgt.positions[v * 3 + 1];
			deltaData[o + 2] = tgt.positions[v * 3 + 2];
			if (tgt.normals) {
				deltaData[o + 3] = tgt.normals[v * 3];
				deltaData[o + 4] = tgt.normals[v * 3 + 1];
				deltaData[o + 5] = tgt.normals[v * 3 + 2];
			}
		}
	}
	const deltasBuffer = createMappedBuffer(engine, deltaData, BU.STORAGE);
	const headerBuf = /* @__PURE__ */ new ArrayBuffer(16 + targetCount * 4);
	const headerU32 = new U32(headerBuf, 0, 2);
	headerU32[0] = targetCount;
	headerU32[1] = vertexCount;
	const headerWeights = new F32(headerBuf, 16, targetCount);
	for (let i = 0; i < targetCount; i++) headerWeights[i] = morphWeights?.[i] ?? 0;
	const weightsBuffer = createMappedBuffer(engine, new U8(headerBuf), BU.STORAGE);
	const weights = new F32(targetCount);
	weights.set(headerWeights);
	return {
		deltasBuffer,
		count: targetCount,
		weightsBuffer,
		targets,
		weights,
		...names ? { names } : {}
	};
}

export { createMorphTargets };
//# sourceMappingURL=create-morph-targets-B2wTke7d.esm.js.map
