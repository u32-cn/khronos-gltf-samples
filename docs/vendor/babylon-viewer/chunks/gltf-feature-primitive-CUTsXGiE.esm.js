import { m as mat4Determinant3 } from './index-1Hw1A2RQ.esm.js';

// src/material/pbr/pbr-primitive-topology.ts
/** Builds the `GPUPrimitiveState` partial for glTF's non-triangle primitive modes.
*
*  Its own module, dynamically imported by the glTF primitive feature, so the four topology names,
*  the two index formats and their branches are fetched ONLY by a scene that actually draws points,
*  lines or strips. Two other groups of scenes must not pay for it:
*    - every PBR scene, if it lived on the shared pipeline path (~144 bytes each, which is what
*      pushed eleven scenes past their ceilings);
*    - a scene that loads the primitive feature only for a MIRRORED node (a negative-determinant
*      transform) and is otherwise an ordinary triangle list — the common reason that feature loads
*      at all. Those meshes need the winding bit and nothing here. */
/** Build the exotic primitive partial for a topology index (1=points, 2=lines, 3=line-strip,
*  4=triangle-strip). Never called for a triangle list.
*
*  Deliberately NOT underscore-prefixed: this is reached through a dynamic `import()` and read as a
*  property off the module namespace, which the scene bundler's Terser pass mangles for names
*  matching `/^_[a-z]/` (scripts/bundle-scenes-core.ts) — an `_buildPrimitiveState` here becomes
*  "i is not a function" at runtime in bundled builds. Same reason as `installMirroredMeshSupport`.
*  @internal */
function buildPrimitiveState(topo, indexU32) {
	const prim = { topology: topo === 1 ? "point-list" : topo === 2 ? "line-list" : topo === 3 ? "line-strip" : "triangle-strip" };
	if (topo < 4) prim.cullMode = "none";
	if (topo > 2) prim.stripIndexFormat = indexU32 ? "uint32" : "uint16";
	return prim;
}

// src/loader-gltf/gltf-feature-primitive.ts
/** Primitive-state feature (non-triangle topology + negative-determinant winding) — dynamically
*  imported, gated on a non-triangle primitive mode OR a negative-determinant node.
*
*  Both concerns become a ready-made `GPUPrimitiveState` partial on the mesh, which the shared PBR
*  pipeline path merges over its inline triangle-list default. Resolving them there instead would
*  cost the topology names, the branches and a winding test in every PBR scene, for cases that
*  essentially no asset uses — ~144 bytes that pushed a dozen scenes past their bundle ceilings.
*
*  The winding ALSO stays in the mesh's feature bits, because those key the composed shader variant:
*  a mirrored and an unmirrored mesh that are otherwise identical must not share one, or they would
*  share this state too.
*
*  The common triangle-list positive-winding case never loads this module. */
var MSH_REVERSE_WINDING = 2048;
var MSH_TOPOLOGY_SHIFT = 12;
var MSH_INDEX_U32 = 32768;
var feature = {
	id: "_primitive",
	async applyMesh(meshData, mesh) {
		const mode = meshData._primitive?.mode;
		const topo = mode === 0 ? 1 : mode & 1 ? mode + 3 >> 1 : void 0;
		const mirrored = mat4Determinant3(meshData._worldMatrix) > 0;
		let features = topo ? topo << MSH_TOPOLOGY_SHIFT | (topo > 2 && mesh._gpu.indexFormat === "uint32" ? MSH_INDEX_U32 : 0) : 0;
		if (mirrored) features |= MSH_REVERSE_WINDING;
		if (topo || mirrored) {
			const prim = topo ? buildPrimitiveState(topo, mesh._gpu.indexFormat === "uint32") : {};
			if (mirrored) prim.frontFace = "cw";
			mesh._primitive = prim;
		}
		if (features) mesh._primitiveFeatures = features;
	}
};

export { feature as default };
//# sourceMappingURL=gltf-feature-primitive-CUTsXGiE.esm.js.map
