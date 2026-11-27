import { T as ThrowLiteError } from './index-1Hw1A2RQ.esm.js';

// src/shader/fragments/shadow-algorithms.ts
/** @internal Prepare only algorithms requested by the supplied light slots. */
async function loadShadowAlgorithms(shadowLights) {
	let needsEsm = false;
	let needsPcf = false;
	for (const slot of shadowLights) {
		needsEsm ||= slot.shadowType === "esm";
		needsPcf ||= slot.shadowType === "pcf";
	}
	const [esm, pcf] = await Promise.all([needsEsm ? import('./shadow-fragment-esm-cRVucAFk.esm.js') : null, needsPcf ? import('./shadow-fragment-pcf-CyY_Hnxg.esm.js') : null]);
	return {
		esm: esm?.shadowAlgorithm,
		pcf: pcf?.shadowAlgorithm
	};
}
/** @internal Identical projection and frustum rejection used by fallback receivers. */
function shadowProjectionCode() {
	return `let clipSpace=posFromLight.xyz/posFromLight.w;let uv=vec2<f32>(0.5*clipSpace.x+0.5,0.5-0.5*clipSpace.y);if(depthMetric<0.0||depthMetric>1.0||uv.x<0.0||uv.x>1.0||uv.y<0.0||uv.y>1.0){return 1.0;}`;
}

// src/shader/fragments/shadow-fragment-builder.ts
var STAGE_FRAGMENT = 2;
/** @internal Load only the fallback algorithms present in one scene's immutable shadow slots. */
async function loadShadowFragmentFactory(shadowLights) {
	const { esm, pcf } = await loadShadowAlgorithms(shadowLights);
	return (id, slots) => createPreparedShadowFragment(id, slots, esm, pcf);
}
/** @internal Assemble a shadow fragment from already-prepared algorithm modules. */
function createPreparedShadowFragment(id, shadowLights, esm, pcf) {
	const varyings = [];
	const bindings = [];
	const vertexLines = [];
	const fragmentLines = [];
	const helperParts = [];
	const vertexHelperParts = [];
	const projection = shadowProjectionCode();
	for (const slot of shadowLights) {
		const lightIndex = slot.lightIndex;
		const suffix = `_${lightIndex}`;
		const shadowInfoDeclaration = `struct shadowInfo${suffix}Uniforms{lightMatrix:mat4x4<f32>,depthValues:vec4<f32>,shadowsInfo:vec4<f32>};`;
		const algorithm = slot.shadowType === "pcf" ? pcf : esm;
		if (!algorithm) ThrowLiteError(861, slot.shadowType.toUpperCase());
		varyings.push({
			_name: `vPosFromLight${suffix}`,
			_type: "vec4<f32>"
		}, {
			_name: `vDepthMetric${suffix}`,
			_type: "f32"
		});
		bindings.push({
			_name: `shadowTex${suffix}`,
			_type: algorithm.shadowTexture,
			_group: "shadow",
			_visibility: STAGE_FRAGMENT
		}, {
			_name: `${algorithm.shadowSamplerName}${suffix}`,
			_type: algorithm.shadowSampler,
			_group: "shadow",
			_visibility: STAGE_FRAGMENT
		}, {
			_name: `shadowInfo${suffix}`,
			_type: { _kind: "uniform-buffer" },
			_group: "shadow",
			_visibility: 3
		});
		helperParts.push(shadowInfoDeclaration, algorithm.shadowHelper(suffix, projection));
		vertexHelperParts.push(shadowInfoDeclaration);
		vertexLines.push(`out.vPosFromLight${suffix} =shadowInfo${suffix}.lightMatrix*worldPos4;`, `out.vDepthMetric${suffix} =(out.vPosFromLight${suffix}.z+shadowInfo${suffix}.depthValues.x)/shadowInfo${suffix}.depthValues.y;`);
		fragmentLines.push(algorithm.shadowFragmentLine(lightIndex, suffix));
	}
	return {
		_id: id,
		_varyings: varyings,
		_bindings: bindings,
		_helperFunctions: `${helperParts.join("\n")}`,
		_vertexHelperFunctions: `${vertexHelperParts.join("\n")}`,
		_vertexSlots: { VB: `${vertexLines.join("\n")}` },
		_fragmentSlots: { AD: `${fragmentLines.join("\n")}` }
	};
}

export { createPreparedShadowFragment, loadShadowFragmentFactory };
//# sourceMappingURL=shadow-fragment-builder-DceUtsCk.esm.js.map
