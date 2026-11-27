import { b0 as isRenderingContextRegistered, b1 as createEmptyUniformBuffer, b2 as ensureSceneLightState, w as getSceneBindGroupLayout, b3 as uploadMeshToGPU, j as createMappedBuffer, B as BU, b4 as equirectToCubemapGPU, b9 as getEsmShadowTaskResources, b5 as HDR_LOD_GENERATION_SCALE, b6 as _enableHdrEnvironmentCopySource, b7 as generateBrdfLut, b8 as prefilterCubemapGPU, ba as createEsmDirectionalShadowGenerator, bb as ensureEsmShadowTaskState, bc as setEsmShadowTaskResources } from './index-1Hw1A2RQ.esm.js';

// src/mesh/mesh-draw-range-state.ts
/** Install the readonly count facade only when exact ranges are enabled. */
function setMeshDrawRangeSource(gpu, source) {
	const capacity = gpu.indexCount;
	gpu._drawRangeSource = source;
	Object.defineProperty(gpu, "indexCount", {
		enumerable: true,
		configurable: true,
		get: () => gpu._drawRangeSource?.indexCount ?? capacity
	});
}

// src/engine/recovery-rebuild.ts
/**
* Rebuilds the GPU resources of every registered scene after a WebGPU device
* loss. This whole subtree (mesh geometry, frame-graph tasks, textures,
* skeletons, morph targets) runs only on the recovery path, so it lives here
* behind a single lazy `await import()` from the scene recovery adapter.
* The always-bundled recovery orchestrator therefore carries
* none of it statically, and a recovery-enabled scene only fetches this chunk
* if an actual device loss occurs.
*/
async function rebuildRegisteredScenes(engine) {
	engine._pbrFallbackTex = void 0;
	for (const surface of engine.surfaces) for (const ctx of surface._renderingContexts) {
		if (ctx._kind !== "scene") continue;
		const scene = ctx;
		if (!isRenderingContextRegistered(surface, scene) || scene._z) continue;
		await rebuildSceneGpu(engine, scene);
	}
}
async function rebuildSceneGpu(engine, scene) {
	if (scene._envTextures) {
		const { rebuildSceneEnvironment } = await import('./environment-recovery-Cj-yVJPF.esm.js');
		await runRecoveryStep("rebuilding environment textures", () => rebuildSceneEnvironment(engine, scene));
	}
	await runRecoveryStep("rebuilding material textures", () => rebuildSceneTextures(engine, scene));
	await runRecoveryStep("rebuilding meshes", () => _rebuildMeshes(engine, scene));
	if (scene._z) return;
	if (scene.shadowGenerators.length > 0 || scene.lights.some((light) => light.shadowGenerator)) {
		const { rebuildSceneShadowGenerators } = await import('./shadow-recovery-Dz2vAjNh.esm.js');
		await runRecoveryStep("rebuilding shadows", () => rebuildSceneShadowGenerators(engine, scene));
	}
	if (scene._z) return;
	const rebuilds = scene._renderables.filter((r) => !!r._rebuild).map((r) => r._rebuild);
	scene._renderables.length = scene._uniformUpdaters.length = 0;
	scene._meshDisposables.clear();
	if (scene._lightGpuState) scene._lightGpuState = void 0;
	for (const [build, meshes] of scene._groups) {
		const result = await runRecoveryStep("rebuilding material groups", () => build(scene, meshes));
		if (scene._z) return;
		meshes.r = scene._runtimeBuilds?.base(build, result.rebuildSingle) ?? result.rebuildSingle;
		if (result._w !== void 0) meshes._w = result._w;
		meshes.o = result.renderables;
		scene._renderables.push(...result.renderables);
		if (result.updater) scene._uniformUpdaters.push(result.updater);
	}
	if (rebuilds.length > 0) scene._renderables.push(...await runRecoveryStep("rebuilding renderables", () => rebuildRenderables(rebuilds)));
	scene._renderables.sort((a, b) => a.order - b.order);
	scene._renderableVersion++;
	resetFrameGraphTasks(engine, scene);
	scene._frameGraph.build();
}
/**
* @internal Replay discovered rebuild thunks, preserving their pre-loss relative order.
*
* Sequential rather than concurrent: each thunk re-runs its builder, which allocates GPU resources
* on the replacement device, and the surrounding recovery steps are ordered for the same reason.
*/
async function rebuildRenderables(rebuilds) {
	const rebuilt = [];
	for (const rebuild of rebuilds) {
		const renderable = await rebuild();
		if (renderable) rebuilt.push(renderable);
	}
	return rebuilt;
}
async function runRecoveryStep(description, action) {
	try {
		return await action();
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		throw new Error(`Device-lost Scene recovery failed while ${description}: ${message}`, { cause: error });
	}
}
function resetFrameGraphTasks(engine, scene) {
	for (const task of scene._frameGraph._tasks) {
		if (!("_sceneUBO" in task && "_targetSignature" in task && "_opaqueBindings" in task)) continue;
		const rt = task;
		rt._sceneUBO = createEmptyUniformBuffer(engine, 368);
		rt._lightsUBO = ensureSceneLightState(engine, scene)._buffer;
		rt._sceneBG = engine._device.createBindGroup({
			layout: getSceneBindGroupLayout(engine),
			entries: [{
				binding: 0,
				resource: { buffer: rt._sceneUBO }
			}, {
				binding: 1,
				resource: { buffer: rt._lightsUBO }
			}]
		});
		rt._opaqueBindings.length = 0;
		rt._directBindings.length = 0;
		rt._transparentBindings.length = 0;
		rt._ob.length = 0;
		rt._lastVersion = -1;
		rt._sceneUboCacheKey.length = 0;
	}
}
/** @internal Rebuild retained mesh resources after a device loss. */
async function _rebuildMeshes(engine, scene) {
	let skeletonFactory = null;
	let morphFactory = null;
	for (const mesh of scene.meshes) {
		if (mesh._cpuPositions && mesh._cpuNormals && mesh._cpuIndices) {
			const recoverShared = mesh._gpu._recoverShared;
			mesh._gpu = recoverShared ? recoverShared(engine, mesh, uploadRetainedMesh) : uploadRetainedMesh(engine, mesh);
		}
		if (mesh.skeleton) {
			skeletonFactory ??= (await import('./create-skeleton-DdYPW-89.esm.js')).createSkeleton;
			const old = mesh.skeleton;
			const rebuilt = skeletonFactory(engine, old.joints, old.weights, old.boneCount, old.boneMatrices, old.joints1, old.weights1);
			Object.assign(old, rebuilt);
		}
		if (mesh.morphTargets) {
			morphFactory ??= (await import('./create-morph-targets-B2wTke7d.esm.js')).createMorphTargets;
			const old = mesh.morphTargets;
			const rebuilt = morphFactory(engine, old.targets.map((t) => ({
				positions: t.positions,
				normals: t.normals
			})), mesh._cpuPositions ? mesh._cpuPositions.length / 3 : 0, Array.from(old.weights));
			Object.assign(old, rebuilt);
		}
	}
}
function uploadRetainedMesh(engine, mesh) {
	const old = mesh._gpu;
	const source = old._drawRangeSource;
	if (source) {
		const gpu = uploadMeshToGPU(engine, source.positions, source.normals, source.indices, source.uvs, source.uvs2, source.tangents, source.colors);
		setMeshDrawRangeSource(gpu, { ...source });
		gpu._firstIndex = old._firstIndex;
		gpu._baseVertex = old._baseVertex;
		gpu._vertexCapacity = source.positions.length / 3;
		gpu._indexCapacity = source.indices.length;
		return gpu;
	}
	const positions = mesh._cpuPositions;
	const normals = mesh._cpuNormals;
	const uvs = mesh._cpuUvs;
	const indices = mesh._cpuGpuIndices ?? mesh._cpuIndices;
	const device = engine._device;
	let uvBuffer;
	if (uvs && uvs.length > 0) uvBuffer = createMappedBuffer(engine, uvs, BU.VERTEX);
	else {
		uvBuffer = device.createBuffer({
			size: positions.length / 3 * 8,
			usage: BU.VERTEX,
			mappedAtCreation: true
		});
		uvBuffer.unmap();
	}
	return {
		positionBuffer: createMappedBuffer(engine, positions, BU.VERTEX),
		normalBuffer: createMappedBuffer(engine, normals, BU.VERTEX),
		tangentBuffer: mesh._cpuTangents?.length ? createMappedBuffer(engine, mesh._cpuTangents, BU.VERTEX) : null,
		uvBuffer,
		uv2Buffer: mesh._cpuUv2s ? createMappedBuffer(engine, mesh._cpuUv2s, BU.VERTEX) : null,
		colorBuffer: mesh._cpuColors ? createMappedBuffer(engine, mesh._cpuColors, BU.VERTEX) : null,
		hasUv: !!uvs && uvs.length > 0,
		hasUv2: !!mesh._cpuUv2s && mesh._cpuUv2s.length > 0,
		hasTangent: !!mesh._cpuTangents && mesh._cpuTangents.length > 0,
		hasColor: !!mesh._cpuColors && mesh._cpuColors.length > 0,
		indexBuffer: createMappedBuffer(engine, indices, BU.INDEX),
		indexCount: indices.length,
		indexFormat: mesh._cpuIndexFormat ?? mesh._gpu.indexFormat
	};
}
async function rebuildSceneTextures(engine, scene) {
	const seen = /* @__PURE__ */ new Set();
	const visited = /* @__PURE__ */ new WeakSet();
	const textures = [];
	const visit = (value) => {
		if (!value || typeof value !== "object") return;
		const obj = value;
		if (obj.texture && obj.view && obj.sampler && typeof obj.width === "number" && typeof obj.height === "number") {
			const tex = obj;
			if (!seen.has(tex)) {
				seen.add(tex);
				textures.push(tex);
			}
			return;
		}
		if (visited.has(value)) return;
		visited.add(value);
		for (const child of Object.values(obj)) visit(child);
	};
	for (const mesh of scene.meshes) visit(mesh.material);
	if (textures.length === 0) return;
	const { rebuildTexture2D } = await import('./texture-recovery-Be5She8C.esm.js');
	await Promise.all(textures.map((texture) => rebuildTexture2D(engine, texture)));
}

var recoveryRebuild = /*#__PURE__*/Object.freeze({
	__proto__: null,
	_rebuildMeshes: _rebuildMeshes,
	rebuildRegisteredScenes: rebuildRegisteredScenes,
	rebuildRenderables: rebuildRenderables
});

var hdrIblPipeline = /*#__PURE__*/Object.freeze({
	__proto__: null,
	HDR_LOD_GENERATION_SCALE: HDR_LOD_GENERATION_SCALE,
	_enableHdrEnvironmentCopySource: _enableHdrEnvironmentCopySource,
	equirectToCubemapGPU: equirectToCubemapGPU,
	generateBrdfLut: generateBrdfLut,
	prefilterCubemapGPU: prefilterCubemapGPU
});

var esmDirectionalShadowGenerator = /*#__PURE__*/Object.freeze({
	__proto__: null,
	createEsmDirectionalShadowGenerator: createEsmDirectionalShadowGenerator,
	ensureEsmShadowTaskState: ensureEsmShadowTaskState,
	getEsmShadowTaskResources: getEsmShadowTaskResources,
	setEsmShadowTaskResources: setEsmShadowTaskResources
});

export { esmDirectionalShadowGenerator as e, hdrIblPipeline as h, recoveryRebuild as r };
//# sourceMappingURL=esm-directional-shadow-generator-BLWomdsF.esm.js.map
