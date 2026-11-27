import { S as SS, g as getPickingSceneBGL, c as createSingleUniformBGL } from './index-1Hw1A2RQ.esm.js';

// src/picking/picking-shader.ts
var PICK_INPUT = `struct PickDiscardInput{worldPos:vec3f,fragmentCoord:vec2f,pickId:u32,thinInstanceIndex:u32,hasThinInstance:u32,instanceExtras:vec4f,};`;
var DEFAULT_DISCARD = `fn shouldDiscardPick(input:PickDiscardInput)->bool{return false;}`;
function storageDecls(opts) {
	const storage = opts?.storage;
	return storage?.length ? storage.map((s, binding) => `@group(2)@binding(${binding})var<storage,read> ${s.name}:${s.type};`).join("\n") : "";
}
var SCENE = `struct SceneUniforms{viewProjection:mat4x4f,fragmentCoord:vec2f,};@group(0)@binding(0)var<uniform>scene:SceneUniforms;`;
var FRAGMENT = `struct VsOut{@builtin(position)p:vec4f,@location(0)@interpolate(flat)pickId:u32,@location(1)worldPos:vec3f,@location(2)@interpolate(flat)thinInstanceIndex:u32,@location(3)@interpolate(flat)hasThinInstance:u32,@location(4)@interpolate(flat)instanceExtras:vec4f,};struct FsOut{@location(0)color:vec4f,@location(1)depth:f32};@fragment fn fs(input:VsOut)->FsOut{if(shouldDiscardPick(PickDiscardInput(input.worldPos,scene.fragmentCoord,input.pickId,input.thinInstanceIndex,input.hasThinInstance,input.instanceExtras))){discard;}let id=input.pickId;let r=f32((id>>16u)&0xFFu)/255.0;let g=f32((id>>8u)&0xFFu)/255.0;let b=f32(id&0xFFu)/255.0;return FsOut(vec4f(r,g,b,1.0),input.p.z);}`;
function pickingShaderSource(opts) {
	const projection = opts?._vertexProjection ?? null;
	return ` ${SCENE} struct MeshUniforms{world:mat4x4f,pickId:u32,};@group(1)@binding(0)var<uniform>mesh:MeshUniforms;${PICK_INPUT} ${storageDecls(opts)} ${opts?.discardWgsl ?? DEFAULT_DISCARD} ${projection?.regularDeclarations ?? ""} ${FRAGMENT} @vertex fn vs(@location(0)position:vec3f${projection?.regularInputs ?? ""})->VsOut{var out:VsOut;${projection ? `${projection.regularBody} let wp=projectedWorld;` : `let wp=(mesh.world*vec4f(position,1.0)).xyz;`} out.p=scene.viewProjection*vec4f(wp,1.0);out.pickId=mesh.pickId;out.worldPos=wp;out.thinInstanceIndex=0xffffffffu;out.hasThinInstance=0u;out.instanceExtras=vec4f(0.0);return out;}`;
}

// src/picking/picking-pipeline.ts
/** Basic position-only picking pipelines. */
var _device = null;
var _meshBGL = null;
var _sets = null;
function invalidate(engine) {
	if (_device === engine._device) return;
	_device = engine._device;
	_meshBGL = null;
	_sets = null;
}
function meshBGL(engine) {
	invalidate(engine);
	return _meshBGL ??= createSingleUniformBGL(engine, "picking-mesh-bgl", SS.VERTEX | SS.FRAGMENT);
}
function discardBGL(engine, discard) {
	return engine._device.createBindGroupLayout({
		label: `picking-discard-${discard.key}-bgl`,
		entries: (discard.storage ?? []).map((_, binding) => ({
			binding,
			visibility: SS.FRAGMENT,
			buffer: { type: "read-only-storage" }
		}))
	});
}
var POSITION = {
	arrayStride: 12,
	attributes: [{
		shaderLocation: 0,
		offset: 0,
		format: "float32x3"
	}]
};
function pipeline(engine, discard, group2, label, projection) {
	const device = engine._device;
	const module = device.createShaderModule({
		label: `${label}-shader`,
		code: pickingShaderSource({
			discardWgsl: discard?.wgsl,
			storage: discard?.storage,
			_vertexProjection: projection?.shader
		})
	});
	const group1 = meshBGL(engine);
	const base = group2 ? [
		getPickingSceneBGL(engine),
		group1,
		group2
	] : [getPickingSceneBGL(engine), group1];
	const layout = device.createPipelineLayout({
		label: `${label}-pipeline-layout`,
		bindGroupLayouts: projection?._layouts?.(engine, base) ?? base
	});
	return device.createRenderPipeline({
		label: `${label}-pipeline`,
		layout,
		vertex: {
			module,
			entryPoint: "vs",
			buffers: projection?._buffers ?? [POSITION]
		},
		fragment: {
			module,
			entryPoint: "fs",
			targets: [{ format: "rgba8unorm" }, { format: "r32float" }]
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
function getPickingPipelineSet(engine, discard, projection = null) {
	invalidate(engine);
	const key = `${discard ? `discard:${discard.key}` : "default"}:${projection?.key ?? "affine"}`;
	const sets = _sets ??= /* @__PURE__ */ new Map();
	const cached = sets.get(key);
	if (cached) return cached;
	const active = discard ?? null;
	const group2 = active?.storage?.length ? discardBGL(engine, active) : null;
	const regularPipeline = pipeline(engine, active, group2, active ? `picking-${active.key}` : "picking", projection);
	const set = {
		regularPipeline,
		thinInstancePipeline: regularPipeline,
		discardBGL: group2
	};
	sets.set(key, set);
	return set;
}

export { getPickingPipelineSet };
//# sourceMappingURL=picking-pipeline-BzdPdYwU.esm.js.map
