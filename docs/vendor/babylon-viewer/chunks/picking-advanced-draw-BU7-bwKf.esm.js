import { T as ThrowLiteError, S as SS, g as getPickingSceneBGL, c as createSingleUniformBGL, h as F32, U as U32, q as createUniformBuffer, e as U8, j as createMappedBuffer, B as BU } from './index-1Hw1A2RQ.esm.js';

// src/picking/picking-advanced-shader.ts
var PICK_SCENE = `struct SceneUniforms{viewProjection:mat4x4f,fragmentCoord:vec2f,};@group(0)@binding(0)var<uniform>scene:SceneUniforms;`;
var DEFAULT_PICK_DISCARD = `fn shouldDiscardPick(input:PickDiscardInput)->bool{return false;}`;
var DEFAULT_PICK_WORLD_ADJUST = `fn adjustPickWorld(input:PickWorldInput)->vec3f{return input.worldPos;}`;
function inputStructs(exposeVertexData) {
	return `struct PickDiscardInput{worldPos:vec3f,fragmentCoord:vec2f,pickId:u32,thinInstanceIndex:u32,hasThinInstance:u32,instanceExtras:vec4f,${exposeVertexData ? "vertexData: vec4f," : ""}};struct PickWorldInput{worldPos:vec3f,localPos:vec3f,basis0:vec3f,basis1:vec3f,basis2:vec3f,origin:vec3f,instanceExtras:vec4f,thinInstanceIndex:u32,hasThinInstance:u32,vertexData:vec4f,};`;
}
function storageDecls(opts) {
	return opts.storage?.length ? opts.storage.map((storage, binding) => `@group(2)@binding(${binding})var<storage,read> ${storage.name}:${storage.type};`).join("\n") : "";
}
function fragmentShader(exposeVertexData, detailed) {
	return `struct VsOut{@builtin(position)p:vec4f,@location(0)@interpolate(flat)pickId:u32,@location(1)worldPos:vec3f,@location(2)@interpolate(flat)thinInstanceIndex:u32,@location(3)@interpolate(flat)hasThinInstance:u32,@location(4)@interpolate(flat)instanceExtras:vec4f,${exposeVertexData ? "@location(5) @interpolate(flat) vertexData: vec4f," : ""} @location(6)@interpolate(flat)excluded:u32,${detailed ? "@location(7) localPos: vec3f," : ""}};struct FsOut{@location(0)color:vec4f,@location(1)depth:f32,${detailed ? "@location(2) detail: vec4u," : ""}};@fragment fn fs(input:VsOut${detailed ? ", @builtin(primitive_index) primitiveIndex: u32" : ""})->FsOut{if(input.excluded!=0u){discard;}if(shouldDiscardPick(PickDiscardInput(input.worldPos,scene.fragmentCoord,input.pickId,input.thinInstanceIndex,input.hasThinInstance,input.instanceExtras${exposeVertexData ? ", input.vertexData" : ""}))){discard;}let id=input.pickId;let r=f32((id>>16u)&0xFFu)/255.0;let g=f32((id>>8u)&0xFFu)/255.0;let b=f32(id&0xFFu)/255.0;return FsOut(vec4f(r,g,b,1.0),input.p.z${detailed ? ", vec4u(primitiveIndex, bitcast<u32>(input.localPos.x), bitcast<u32>(input.localPos.y), bitcast<u32>(input.localPos.z))" : ""});}`;
}
function regularInput(components) {
	return components === 0 ? "" : `,@location(5)vertexData:vec${components}f`;
}
function paddedVertexData(components) {
	if (components === 2) return "vec4f(vertexData, 0.0, 0.0)";
	if (components === 3) return "vec4f(vertexData, 0.0)";
	if (components === 4) return "vertexData";
	return "vec4f(0.0)";
}
/** Build one regular or thin-instance pick shader variant. */
function pickingShaderVariantSource(thinInstance, opts = {}) {
	const components = opts.vertexDataComponents ?? 0;
	const exposeVertexData = opts.exposeVertexData ?? false;
	const detailed = opts.detailed ?? false;
	const projection = opts._vertexProjection ?? null;
	const shared = ` ${detailed ? "enable primitive_index;" : ""} ${PICK_SCENE} ${inputStructs(exposeVertexData)} ${storageDecls(opts)} ${opts.discardWgsl ?? DEFAULT_PICK_DISCARD} ${opts.worldAdjustWgsl ?? DEFAULT_PICK_WORLD_ADJUST} ${thinInstance ? projection?.thinDeclarations ?? "" : projection?.regularDeclarations ?? ""} ${fragmentShader(exposeVertexData, detailed)}`;
	if (!thinInstance) return ` ${shared} struct MeshUniforms{world:mat4x4f,pickId:u32,};@group(1)@binding(0)var<uniform>mesh:MeshUniforms;@vertex fn vs(@location(0)position:vec3f${regularInput(components)}${projection?.regularInputs ?? ""})->VsOut{var out:VsOut;let vertexPayload= ${paddedVertexData(components)};let baseWorld=(mesh.world*vec4f(position,1.0)).xyz;${projection?.regularBody ?? "let projectedTransform = mesh.world;\nlet projectedWorld = baseWorld;"} let wp=adjustPickWorld(PickWorldInput(projectedWorld,position,projectedTransform[0].xyz,projectedTransform[1].xyz,projectedTransform[2].xyz,projectedTransform[3].xyz,vec4f(0.0),0xffffffffu,0u,vertexPayload));out.p=scene.viewProjection*vec4f(wp,1.0);out.pickId=mesh.pickId;out.worldPos=wp;out.thinInstanceIndex=0xffffffffu;out.hasThinInstance=0u;out.instanceExtras=vec4f(0.0);out.excluded=0u;${detailed ? "out.localPos = position;" : ""} ${exposeVertexData ? "out.vertexData = vertexPayload;" : ""} return out;}`;
	return ` ${shared} struct TIMeshUniforms{world:mat4x4f,baseMeshPickId:u32,excludedThinInstanceStart:u32,excludedThinInstanceCount:u32,};@group(1)@binding(0)var<uniform>tiMesh:TIMeshUniforms;@group(1)@binding(1)var<storage,read>instances:array<mat4x4f>;@vertex fn vs(@location(0)position:vec3f${projection?.thinInputs ?? ""},@builtin(instance_index)instanceIndex:u32)->VsOut{let packed=instances[instanceIndex];let instanceWorld=mat4x4f(vec4f(packed[0].xyz,0.0),vec4f(packed[1].xyz,0.0),vec4f(packed[2].xyz,0.0),vec4f(packed[3].xyz,1.0),);let world=tiMesh.world*instanceWorld;let extras=vec4f(packed[0].w,packed[1].w,packed[2].w,packed[3].w);let baseWorld=(world*vec4f(position,1.0)).xyz;${projection?.thinBody ?? "let projectedTransform = world;\nlet projectedWorld = baseWorld;"} let wp=adjustPickWorld(PickWorldInput(projectedWorld,position,projectedTransform[0].xyz,projectedTransform[1].xyz,projectedTransform[2].xyz,projectedTransform[3].xyz,extras,instanceIndex,1u,vec4f(0.0)));var out:VsOut;out.p=scene.viewProjection*vec4f(wp,1.0);out.pickId=tiMesh.baseMeshPickId+instanceIndex;out.worldPos=wp;out.thinInstanceIndex=instanceIndex;out.hasThinInstance=1u;out.instanceExtras=extras;let excludedOffset=instanceIndex-tiMesh.excludedThinInstanceStart;out.excluded=select(0u,1u,tiMesh.excludedThinInstanceCount>0u&&instanceIndex>=tiMesh.excludedThinInstanceStart&&excludedOffset<tiMesh.excludedThinInstanceCount);${detailed ? "out.localPos = position;" : ""} ${exposeVertexData ? "out.vertexData = vec4f(0.0);" : ""} return out;}`;
}

// src/picking/picking-advanced-pipeline.ts
/** Pipeline/layout owner for advanced GPU mesh-picking variants. */
/** @internal The default picker consumes float32 components, not arbitrary material encodings. */
function validatePickingVertexFormat(mesh, attribute) {
	const format = mesh.material?._attributeFormats?.[attribute];
	if (!format) return;
	const components = attribute === "position" || attribute === "normal" ? 3 : attribute === "uv" || attribute === "uv2" ? 2 : 4;
	if (format !== "float32x4" && !(format === "float32x3" && components <= 3) && !(format === "float32x2" && components === 2)) ThrowLiteError(798, attribute, format, mesh.name);
}
var _cachedDevice = null;
var _meshBGL = null;
var _tiMeshBGL = null;
var _emptyBGL = null;
var _pipelineSets = null;
var _regularVariants = null;
var _thinVariants = null;
function invalidateIfNeeded(engine) {
	if (_cachedDevice === engine._device) return;
	_cachedDevice = engine._device;
	_meshBGL = null;
	_tiMeshBGL = null;
	_emptyBGL = null;
	_pipelineSets = null;
	_regularVariants = null;
	_thinVariants = null;
}
function getEmptyBGL(engine) {
	invalidateIfNeeded(engine);
	return _emptyBGL ??= engine._device.createBindGroupLayout({
		label: "picking-empty-bgl",
		entries: []
	});
}
function getPickingMeshBGL(engine) {
	invalidateIfNeeded(engine);
	return _meshBGL ??= createSingleUniformBGL(engine, "picking-mesh-bgl", SS.VERTEX | SS.FRAGMENT);
}
function getPickingTIMeshBGL(engine) {
	invalidateIfNeeded(engine);
	if (!_tiMeshBGL) _tiMeshBGL = engine._device.createBindGroupLayout({
		label: "picking-ti-mesh-bgl",
		entries: [{
			binding: 0,
			visibility: SS.VERTEX | SS.FRAGMENT,
			buffer: { type: "uniform" }
		}, {
			binding: 1,
			visibility: SS.VERTEX,
			buffer: { type: "read-only-storage" }
		}]
	});
	return _tiMeshBGL;
}
function createDiscardBGL(engine, rule) {
	if (!rule.storage?.length) return null;
	return engine._device.createBindGroupLayout({
		label: `picking-discard-${rule.key}-bgl`,
		entries: rule.storage.map((storage, binding) => ({
			binding,
			visibility: SS.FRAGMENT | (storage.vertex ? SS.VERTEX : 0),
			buffer: { type: "read-only-storage" }
		}))
	});
}
function ruleKey(rule) {
	if (!rule) return "default";
	const stages = rule.storage?.map((storage) => storage.vertex ? "v" : "f").join("") ?? "none";
	return `rule:${rule.key}:${rule.vertexData ?? "none"}:${rule.worldAdjustWgsl ? "adjust" : "identity"}:${stages}`;
}
function positionLayout(interleave) {
	return {
		arrayStride: interleave?._stride ?? 12,
		attributes: [{
			shaderLocation: 0,
			offset: interleave?._offset ?? 0,
			format: "float32x3"
		}]
	};
}
function vertexDataLayout(attribute, interleave) {
	const components = attribute === "normal" ? 3 : attribute === "uv" || attribute === "uv2" ? 2 : 4;
	return {
		components,
		layout: {
			arrayStride: interleave?._stride ?? components * 4,
			attributes: [{
				shaderLocation: 5,
				offset: interleave?._offset ?? 0,
				format: `float32x${components}`
			}]
		}
	};
}
function createPipeline(engine, thinInstance, rule, discardBGL, label, vertexBuffers, vertexDataComponents, detailed, vertexProjection) {
	const module = engine._device.createShaderModule({
		label: `${label}-shader`,
		code: pickingShaderVariantSource(thinInstance, {
			discardWgsl: rule?.wgsl,
			worldAdjustWgsl: rule?.worldAdjustWgsl,
			storage: rule?.storage,
			vertexDataComponents,
			exposeVertexData: !!rule?.vertexData,
			detailed,
			_vertexProjection: vertexProjection?.shader
		})
	});
	const meshBGL = thinInstance ? getPickingTIMeshBGL(engine) : getPickingMeshBGL(engine);
	const bindGroupLayouts = vertexProjection ? [
		getPickingSceneBGL(engine),
		meshBGL,
		discardBGL ?? getEmptyBGL(engine),
		thinInstance ? vertexProjection.thinBGL : vertexProjection.regularBGL
	] : discardBGL ? [
		getPickingSceneBGL(engine),
		meshBGL,
		discardBGL
	] : [getPickingSceneBGL(engine), meshBGL];
	const layout = engine._device.createPipelineLayout({
		label: `${label}-pipeline-layout`,
		bindGroupLayouts
	});
	return engine._device.createRenderPipeline({
		label: `${label}-pipeline`,
		layout,
		vertex: {
			module,
			entryPoint: "vs",
			buffers: [...vertexBuffers]
		},
		fragment: {
			module,
			entryPoint: "fs",
			targets: detailed ? [
				{ format: "rgba8unorm" },
				{ format: "r32float" },
				{ format: "rgba32uint" }
			] : [{ format: "rgba8unorm" }, { format: "r32float" }]
		},
		depthStencil: {
			format: "depth24plus",
			depthCompare: "greater",
			depthWriteEnabled: true
		},
		primitive: {
			topology: "triangle-list",
			cullMode: "none"
		},
		multisample: { count: 1 }
	});
}
/** Base tight-buffer pipelines for the supplied rule. All specialized variants derive from this same owner. */
function getPickingPipelineSet(engine, rule, detailed = false, vertexProjection = null) {
	invalidateIfNeeded(engine);
	const exactDetailed = detailed && engine._device.features.has("primitive-index");
	const key = `${ruleKey(rule)}:${exactDetailed ? "detailed" : "basic"}:${vertexProjection?.key ?? "affine"}`;
	const sets = _pipelineSets ??= /* @__PURE__ */ new Map();
	const cached = sets.get(key);
	if (cached) return cached;
	const activeRule = rule ?? null;
	const discardBGL = activeRule ? createDiscardBGL(engine, activeRule) : null;
	const set = {
		regularPipeline: createPipeline(engine, false, activeRule, discardBGL, activeRule ? `picking-${activeRule.key}-${vertexProjection?.key ?? "affine"}` : `picking-${vertexProjection?.key ?? "affine"}`, [positionLayout(), ...vertexProjection?.vertexBuffers ?? []], 0, exactDetailed, vertexProjection),
		thinInstancePipeline: createPipeline(engine, true, activeRule, discardBGL, activeRule ? `picking-ti-${activeRule.key}-${vertexProjection?.key ?? "affine"}` : `picking-ti-${vertexProjection?.key ?? "affine"}`, [positionLayout(), ...vertexProjection?.vertexBuffers ?? []], 0, exactDetailed, vertexProjection),
		discardBGL,
		detailed: exactDetailed,
		_vertexProjection: vertexProjection
	};
	sets.set(key, set);
	return set;
}
function getPickVertexDataBinding(mesh, attribute) {
	const gpu = mesh._gpu;
	let buffer;
	switch (attribute) {
		case "normal":
			buffer = gpu.normalBuffer;
			break;
		case "uv":
			if (gpu.hasUv === false) return null;
			buffer = gpu.uvBuffer;
			break;
		case "uv2":
			if (gpu.hasUv2 === false || !gpu.uv2Buffer) return null;
			buffer = gpu.uv2Buffer;
			break;
		case "tangent":
			if (gpu.hasTangent === false || !gpu.tangentBuffer) return null;
			buffer = gpu.tangentBuffer;
			break;
		case "color":
			if (gpu.hasColor === false || !gpu.colorBuffer) return null;
			buffer = gpu.colorBuffer;
	}
	validatePickingVertexFormat(mesh, attribute);
	return {
		buffer,
		interleave: gpu._vbLayout?.[attribute]
	};
}
function getPickingRegularPipeline(engine, set, rule, positionInterleave, vertexData) {
	if (!positionInterleave && !vertexData) return set.regularPipeline;
	invalidateIfNeeded(engine);
	const data = vertexData ? vertexDataLayout(vertexData.attribute, vertexData.interleave) : null;
	const key = `${ruleKey(rule)}:${set.detailed ? "detailed" : "basic"}:${set._vertexProjection?.key ?? "affine"}:p${positionInterleave?._stride ?? 12},${positionInterleave?._offset ?? 0}:d${vertexData ? `${vertexData.attribute},${data.layout.arrayStride},${vertexData.interleave?._offset ?? 0}` : "none"}`;
	const variants = _regularVariants ??= /* @__PURE__ */ new Map();
	const cached = variants.get(key);
	if (cached) return cached;
	const label = `picking-vb-${key}`;
	const pipeline = createPipeline(engine, false, rule, set.discardBGL, label, data ? [
		positionLayout(positionInterleave),
		data.layout,
		...set._vertexProjection?.vertexBuffers ?? []
	] : [positionLayout(positionInterleave), ...set._vertexProjection?.vertexBuffers ?? []], data?.components ?? 0, set.detailed, set._vertexProjection);
	variants.set(key, pipeline);
	return pipeline;
}
function getPickingThinInstancePipeline(engine, set, rule, positionInterleave) {
	if (!positionInterleave) return set.thinInstancePipeline;
	invalidateIfNeeded(engine);
	const key = `${ruleKey(rule)}:${set.detailed ? "detailed" : "basic"}:${set._vertexProjection?.key ?? "affine"}:p${positionInterleave._stride},${positionInterleave._offset}`;
	const variants = _thinVariants ??= /* @__PURE__ */ new Map();
	const cached = variants.get(key);
	if (cached) return cached;
	const pipeline = createPipeline(engine, true, rule, set.discardBGL, `picking-ti-vb-${key}`, [positionLayout(positionInterleave), ...set._vertexProjection?.vertexBuffers ?? []], 0, set.detailed, set._vertexProjection);
	variants.set(key, pipeline);
	return pipeline;
}

// src/picking/picking-advanced-draw.ts
var _scratch = /* @__PURE__ */ new ArrayBuffer(80);
var _f32 = new F32(_scratch);
var _u32 = new U32(_scratch);
var _view = new U8(_scratch);
function ignoredRange(ignore) {
	if (ignore?.thinInstanceRange) return [Math.max(0, ignore.thinInstanceRange.start | 0), Math.max(0, ignore.thinInstanceRange.count | 0)];
	return ignore?.thinInstanceIndex === void 0 ? [0, 0] : [Math.max(0, ignore.thinInstanceIndex | 0), 1];
}
function discardGroup(engine, layout, rule, mesh, temporary) {
	if (!rule.storage?.length) return null;
	const entries = [];
	for (let i = 0; i < rule.storage.length; i++) {
		const data = rule.storage[i].data(mesh);
		if (!data) return null;
		const buffer = createMappedBuffer(engine, data, BU.STORAGE, "pick-discard-storage");
		temporary.push(buffer);
		entries.push({
			binding: i,
			resource: { buffer }
		});
	}
	return engine._device.createBindGroup({
		layout,
		entries
	});
}
async function prepareAdvancedDraw(engine, candidates) {
	for (const { mesh } of candidates) if (!mesh.thinInstances || mesh.thinInstances.count > 0 && mesh.thinInstances._gpuBuffer) validatePickingVertexFormat(mesh, "position");
	const vat = candidates.some((candidate) => !!candidate.mesh.vat) ? await import('./vat-picking-pipeline-B9DzTdGb.esm.js') : null;
	const deform = candidates.some((candidate) => !candidate.mesh.vat && (candidate.mesh.morphTargets || candidate.mesh.skeleton)) ? await import('./deform-picking-projection-CwLK_5E3.esm.js') : null;
	return { draw(pass, sceneBG, startId, rule, detailed, detail, temporary, detailedPositions, detailedNormals) {
		let nextId = startId;
		const ranges = [];
		for (const candidate of candidates) {
			const mesh = candidate.mesh;
			const gpu = mesh._gpu;
			const ti = mesh.thinInstances;
			const vatProjection = vat?.getVatPickingProjection(engine, mesh) ?? null;
			const projection = vatProjection ?? deform?.getDeformPickingProjection(engine, mesh) ?? null;
			const defaults = getPickingPipelineSet(engine, null, detailed, projection);
			const discarded = rule ? getPickingPipelineSet(engine, rule, detailed, projection) : null;
			const discardBG = rule && discarded?.discardBGL ? discardGroup(engine, discarded.discardBGL, rule, mesh, temporary) : null;
			const set = discarded && (!discarded.discardBGL || discardBG) ? discarded : defaults;
			const activeRule = set === discarded ? rule : null;
			const position = gpu.positionBuffer;
			if (detailedPositions && mesh._cpuPositions) detailedPositions.set(mesh, mesh._cpuPositions);
			if (detailedNormals && mesh._cpuNormals) detailedNormals.set(mesh, mesh._cpuNormals);
			const world = detail ? detail.copyDetailedWorldMatrix(mesh.worldMatrix) : null;
			_f32.set(mesh.worldMatrix, 0);
			_u32[16] = nextId;
			if (ti) {
				if (ti.count <= 0 || !ti._gpuBuffer) continue;
				const [ignoredStart, ignoredCount] = ignoredRange(candidate.ignore);
				_u32[17] = ignoredStart;
				_u32[18] = ignoredCount;
				const ubo = createUniformBuffer(engine, _view, "pick-thin-instance-ubo");
				temporary.push(ubo);
				const interleave = gpu._vbLayout?.position;
				const pipeline = getPickingThinInstancePipeline(engine, set, activeRule, interleave);
				pass.setPipeline(pipeline);
				pass.setBindGroup(0, sceneBG);
				pass.setBindGroup(1, engine._device.createBindGroup({
					layout: pipeline.getBindGroupLayout(1),
					entries: [{
						binding: 0,
						resource: { buffer: ubo }
					}, {
						binding: 1,
						resource: { buffer: ti._gpuBuffer }
					}]
				}));
				if (discardBG) pass.setBindGroup(2, discardBG);
				pass.setVertexBuffer(0, position);
				if (vatProjection && vat) vat.bindVatPickingProjection(engine, pass, pipeline, mesh, true, 1);
				else if (projection && deform) deform.bindDeformPickingProjection(engine, pass, pipeline, mesh, 1, !!discardBG);
				pass.setIndexBuffer(gpu.indexBuffer, gpu.indexFormat);
				pass.drawIndexed(gpu.indexCount, ti.count, gpu._firstIndex ?? 0, gpu._baseVertex);
				ranges.push({
					base: nextId,
					count: ti.count,
					mesh,
					thin: true,
					world,
					thinVersion: ti._version,
					worldAdjusted: !!activeRule?.worldAdjustWgsl || !!vatProjection
				});
				nextId += ti.count;
				continue;
			}
			const ubo = createUniformBuffer(engine, _view, "pick-mesh-ubo");
			temporary.push(ubo);
			const vertexData = activeRule?.vertexData ? getPickVertexDataBinding(mesh, activeRule.vertexData) : null;
			const interleave = gpu._vbLayout?.position;
			const pipeline = getPickingRegularPipeline(engine, set, activeRule, interleave, vertexData && activeRule?.vertexData ? {
				attribute: activeRule.vertexData,
				interleave: vertexData.interleave
			} : null);
			pass.setPipeline(pipeline);
			pass.setBindGroup(0, sceneBG);
			pass.setBindGroup(1, engine._device.createBindGroup({
				layout: pipeline.getBindGroupLayout(1),
				entries: [{
					binding: 0,
					resource: { buffer: ubo }
				}]
			}));
			if (discardBG) pass.setBindGroup(2, discardBG);
			pass.setVertexBuffer(0, position);
			if (vertexData) pass.setVertexBuffer(1, vertexData.buffer);
			if (vatProjection && vat) vat.bindVatPickingProjection(engine, pass, pipeline, mesh, false, vertexData ? 2 : 1);
			else if (projection && deform) deform.bindDeformPickingProjection(engine, pass, pipeline, mesh, vertexData ? 2 : 1, !!discardBG);
			pass.setIndexBuffer(gpu.indexBuffer, gpu.indexFormat);
			pass.drawIndexed(gpu.indexCount, 1, gpu._firstIndex ?? 0, gpu._baseVertex);
			ranges.push({
				base: nextId,
				count: 1,
				mesh,
				thin: false,
				world,
				thinVersion: 0,
				worldAdjusted: !!activeRule?.worldAdjustWgsl || !!vatProjection
			});
			nextId++;
		}
		return {
			nextId,
			ranges
		};
	} };
}

export { prepareAdvancedDraw };
//# sourceMappingURL=picking-advanced-draw-BU7-bwKf.esm.js.map
