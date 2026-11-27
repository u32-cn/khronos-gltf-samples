import { T as ThrowLiteError } from './index-1Hw1A2RQ.esm.js';

// src/shader/fragments/morph-fragment-core.ts
var STAGE_VERTEX = 1;
var MORPH_PRE_SKINNING = `var morphedPos=position;var morphedNorm=normal;for(var i=0u;i<morph.count;i=i+1u){let w=morph.weights[i];let b=(i*morph.vertexCount+vertexIndex)*6u;morphedPos=morphedPos+w*vec3<f32>(morphDeltas.d[b],morphDeltas.d[b+1u],morphDeltas.d[b+2u]);morphedNorm=morphedNorm+w*vec3<f32>(morphDeltas.d[b+3u],morphDeltas.d[b+4u],morphDeltas.d[b+5u]);}`;
/** Rewrite the morph/morphDeltas `var<uniform>` placeholders to read-only `var<storage, read>`,
*  and flip their mesh-BGL entries from `uniform` to `read-only-storage`. Invoked by the PBR and
*  Standard pipelines after composition (never by the generic composer).
*
*  The two morph bindings are declared as `uniform-buffer` placeholders so the shared
*  `shader-composer.ts` needs no storage-buffer support (keeping non-morph scenes byte-identical).
*  The rewrite is anchored on the unique binding names (`morphDeltas`, `morph`) and asserts both were
*  found, so any future change to the composer's decl format fails loudly here rather than silently
*  shipping a wrong address space. The pattern tolerates arbitrary whitespace (`\s*`) around the
*  punctuation because the production WGSL minifier strips spaces adjacent to `)`/`<`/`>`/`:` — the
*  composed decl is `)var<uniform>morphDeltas:` in the minified bundle vs `) var<uniform> morphDeltas:`
*  in dev. A regex with hard-coded single spaces matches 0 in the bundle and breaks every morph scene
*  (see GUIDANCE.md: never depend on emitted WGSL whitespace). */
function patchMorphStorage(composed) {
	const morphBindings = /* @__PURE__ */ new Set();
	let rewrites = 0;
	const vertexWGSL = composed._vertexWGSL.replace(/@group\(1\)@binding\((\d+)\)\s*var<uniform>\s*(morphDeltas|morph)\s*:/g, (_match, num, name) => {
		morphBindings.add(Number(num));
		rewrites++;
		return `@group(1)@binding(${num})var<storage,read> ${name}:`;
	});
	if (rewrites !== 2) ThrowLiteError(860, rewrites);
	const entries = composed._meshBGLDescriptor.entries.map((e) => morphBindings.has(e.binding) ? {
		...e,
		buffer: { type: "read-only-storage" }
	} : e);
	return {
		...composed,
		_vertexWGSL: `${vertexWGSL}`,
		_meshBGLDescriptor: {
			...composed._meshBGLDescriptor,
			entries
		}
	};
}
/**
* Create a morph target fragment.
* The morph extension modifies position/normal variables before the world
* transform, using morphedPos/morphedNorm in place of position/normal.
*/
function createMorphFragment() {
	return {
		_id: "morph",
		_vertexBuiltins: [{
			_name: "vertexIndex",
			_builtin: "vertex_index",
			_type: "u32"
		}],
		_vertexHelperFunctions: `struct morphUniforms{count:u32,vertexCount:u32,_p0:u32,_p1:u32,weights:array<f32>,}struct morphDeltasUniforms{d:array<f32>,}`,
		_vertexBindings: [{
			_name: "morphDeltas",
			_type: { _kind: "uniform-buffer" },
			_visibility: STAGE_VERTEX
		}, {
			_name: "morph",
			_type: { _kind: "uniform-buffer" },
			_visibility: STAGE_VERTEX
		}],
		_vertexSlots: { VR: MORPH_PRE_SKINNING },
		_pc: patchMorphStorage
	};
}

// src/material/pbr/fragments/morph-fragment.ts
/**
* PBR Morph Target Extension
*
* Wires the shared morph fragment (shader/fragments/morph-fragment-core.ts)
* into the PBR material as a vertex-phase extension. The morph WGSL is
* composed at pipeline creation time — no global registration needed.
*/
var pbrExt = {
	id: "morph",
	phase: "vertex",
	frag(ctx) {
		if (!(ctx._meshFeatures & 8)) return null;
		return createMorphFragment();
	},
	bind(ctx, entries, b) {
		const mesh = ctx._mesh;
		if (!(ctx._meshFeatures & 8) || !mesh?.morphTargets) return b;
		entries.push({
			binding: b++,
			resource: { buffer: mesh.morphTargets.deltasBuffer }
		});
		if (mesh.morphTargets.weightsBuffer) entries.push({
			binding: b++,
			resource: { buffer: mesh.morphTargets.weightsBuffer }
		});
		return b;
	}
};

export { createMorphFragment, pbrExt };
//# sourceMappingURL=morph-fragment-N2t9aWbc.esm.js.map
