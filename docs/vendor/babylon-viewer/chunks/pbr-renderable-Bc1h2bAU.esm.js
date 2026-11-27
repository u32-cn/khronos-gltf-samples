import { U as U32, M as MAX_LIGHTS, ak as _getPbrExts, aQ as PBR2_HAS_UV2, aR as PBR2_HAS_BASE_COLOR_FACTOR, aS as PBR_HAS_OCCLUSION, aT as PBR_HAS_SPECULAR_AA, T as ThrowLiteError, s as SCENE_UBO_WGSL, aB as PBR_HAS_ANISOTROPY, P as PBR2_ESM_SHADOW_OUTPUT, aU as PBR2_NO_COLOR_OUTPUT, aV as PBR_HAS_GAMMA_ALBEDO, al as PBR_HAS_EMISSIVE_COLOR, am as _registerPbrExt, aW as _getPbrSceneHooks, aX as StandardToneMapping, aY as clearPbrPipelineCache, aZ as getOrCreatePbrBindings, h as F32, av as packMat4IntoF32, q as createUniformBuffer, a_ as createPbrMeshBindGroup, Z as acquireTexture, a$ as getOrCreatePbrPipeline } from './index-1Hw1A2RQ.esm.js';
import { c as collectPbrBoundTextures, r as releaseTexture } from './collect-pbr-bound-textures-BQAAex9R.esm.js';

/** Mesh has no NORMAL attribute → must be flat-shaded (glTF spec). */
var MSH_FLAT_NORMAL = 1024;
/** @internal The tangent bit alone — side-effect free, unlike `_computeMeshFeatures` (see `_meshFeatureExtra`). */
function _meshTangentFeature(mesh) {
	return mesh._gpu.tangentBuffer ? 1 : 0;
}
/** @internal Compute mesh/pass feature bits shared by material renderers. */
function _computeMeshFeatures(mesh, receiveShadows = false) {
	const gpu = mesh._gpu;
	let features = _meshTangentFeature(mesh);
	if (mesh.vat) {
		features |= 512;
		if (mesh.vat.joints1Buffer) features |= 4;
	} else if (mesh.skeleton) {
		features |= 2;
		if (mesh.skeleton.joints1Buffer) features |= 4;
	}
	if (mesh.morphTargets) features |= 8;
	if (mesh.thinInstances) {
		features |= 16;
		if (mesh.thinInstances.colors) features |= 32;
	}
	if (gpu.colorBuffer) features |= 64;
	if (gpu.uv2Buffer) features |= 128;
	if (mesh._flatNormal) features |= MSH_FLAT_NORMAL;
	if (receiveShadows) features |= 256;
	return features;
}

// src/render/mesh-light-selection.ts
var MSH_LIGHT_INDEX_WORD_OFFSET = 20;
/** @internal Shared inclusion/exclusion predicate for a packed-light receiver.
*  Object sets are applied first and both apply: an inclusion restricts the light and an exclusion
*  then subtracts from it, matching Babylon.js `Light.canAffectMesh`. The ID sets keep their own
*  precedence, where an inclusion wins outright, so `.babylon`-loaded lists are unchanged. */
function lightAffectsMesh(light, mesh) {
	const isExcluded = light.excludedMeshes?.has(mesh);
	const includedMeshes = light.includedOnlyMeshes;
	if (includedMeshes?.size) return includedMeshes.has(mesh) && !isExcluded;
	const meshId = mesh.id;
	const includedIds = light.includedOnlyMeshIds;
	return isExcluded ? false : includedIds?.size ? !!meshId && includedIds.has(meshId) : !meshId || !light.excludedMeshIds?.has(meshId);
}
/** @internal Writes mesh light indices when data is provided.
*  Returns zero for no lights, the one-based index for one light, or negative affected count. */
function writeMeshLightSelection(mesh, lights, data) {
	const u32 = data ? new U32(data.buffer, data.byteOffset, data.byteLength / 4) : null;
	let count = 0;
	let single = -1;
	let pi = 0;
	for (const light of lights) {
		if (pi >= MAX_LIGHTS) break;
		if (!light._writeLightUbo) continue;
		if (lightAffectsMesh(light, mesh)) {
			single = pi;
			if (u32) u32[MSH_LIGHT_INDEX_WORD_OFFSET + count] = pi;
			count++;
		}
		pi++;
	}
	if (u32) {
		u32[16] = count;
		for (let i = count; i < MAX_LIGHTS; i++) u32[MSH_LIGHT_INDEX_WORD_OFFSET + i] = 0;
	}
	return count === 1 ? single + 1 : -count;
}

// src/material/pbr/pbr-material-features.ts
/** @internal Compute PBR material-only feature bits. Mesh/pass bits are added per renderable. */
function _computePbrMaterialFeatures(mat) {
	let features = (mat.emissiveTexture ? 2 : 0) | (mat.normalTexture ? 1 : 0) | (mat.alphaBlend === true || (mat._alphaCutOff ?? 0) <= 0 && mat.alpha < 1 ? 64 : 0) | (mat.specGlossTexture ? 128 : 0) | (mat.doubleSided ? 256 : 0);
	if ((mat.occlusionStrength ?? 1) > 0) features |= PBR_HAS_OCCLUSION;
	if (mat.enableSpecularAA) features |= PBR_HAS_SPECULAR_AA;
	let features2 = 0;
	for (const ext of _getPbrExts().values()) if (ext.detect) {
		const d = ext.detect(mat);
		features |= d.f;
		features2 |= d.f2;
	}
	if (mat._uv2Mask) features2 |= PBR2_HAS_UV2;
	if (mat.baseColorFactor) features2 |= PBR2_HAS_BASE_COLOR_FACTOR;
	return {
		features,
		features2
	};
}

// src/shader/ubo-layout.ts
var TYPE_INFO = {
	f32: {
		align: 4,
		size: 4
	},
	u32: {
		align: 4,
		size: 4
	},
	i32: {
		align: 4,
		size: 4
	},
	"vec2<f32>": {
		align: 8,
		size: 8
	},
	"vec3<f32>": {
		align: 16,
		size: 12
	},
	"vec4<f32>": {
		align: 16,
		size: 16
	},
	"vec4<u32>": {
		align: 16,
		size: 16
	},
	"mat4x4<f32>": {
		align: 16,
		size: 64
	}
};
function alignUp(offset, alignment) {
	return offset + alignment - 1 & ~(alignment - 1);
}
function typeInfo(type) {
	const info = TYPE_INFO[type];
	if (info) return info;
	const m = /^array<vec4<u32>,\s*(\d+)>$/.exec(type);
	if (m) return {
		align: 16,
		size: Number(m[1]) * 16
	};
	ThrowLiteError(862, type);
}
/**
* Compute the UBO byte layout from an ordered array of fields.
* Returns the total byte size, a map of field name → byte offset,
* and the WGSL struct body string (fields only, no `struct Name {}` wrapper).
*/
function computeUboLayout(fields) {
	const _offsets = /* @__PURE__ */ new Map();
	const lines = [];
	let cursor = 0;
	for (const field of fields) {
		const info = typeInfo(field._type);
		cursor = alignUp(cursor, info.align);
		_offsets.set(field._name, cursor);
		lines.push(`${field._name}: ${field._type},`);
		cursor += info.size;
	}
	return {
		_totalBytes: alignUp(cursor, 16),
		_offsets,
		_structBody: lines.join("\n")
	};
}

// src/shader/shader-composer.ts
var STAGE_VERTEX = 1;
var STAGE_FRAGMENT$1 = 2;
var VERTEX_SECTIONS = [
	"/*SU*/",
	"/*MU*/",
	"/*VI*/",
	"/*VO*/",
	"/*VD*/",
	"/*VP*/",
	"/*VH*/"
];
var FRAGMENT_SECTIONS = [
	"/*SU*/",
	"/*MU*/",
	"/*FI*/",
	"/*HF*/",
	"/*FB*/"
];
var MATERIAL_BINDING_GROUPS = ["mesh", "shadow"];
function replaceSections(template, markers, sections) {
	for (let index = 0; index < markers.length; index++) template = template.replace(markers[index], sections[index]);
	return template;
}
function topoSort(fragments) {
	const nodes = /* @__PURE__ */ new Map();
	for (const f of fragments) {
		if (nodes.has(f._id)) throw Error();
		nodes.set(f._id, {
			_fragment: f,
			_remaining: f._dependencies?.length ?? 0,
			_dependents: []
		});
	}
	for (const f of fragments) for (const d of f._dependencies ?? []) {
		const dependency = nodes.get(d);
		if (!dependency) throw Error();
		dependency._dependents.push(f._id);
	}
	const q = [];
	for (const [id, node] of nodes) if (node._remaining === 0) q.push(id);
	q.sort();
	const out = [];
	let qi = 0;
	while (qi < q.length) {
		const id = q[qi++];
		const node = nodes.get(id);
		out.push(node._fragment);
		for (const d of node._dependents) {
			const dependent = nodes.get(d);
			if (--dependent._remaining === 0) {
				let i = qi;
				while (i < q.length && q[i] < d) i++;
				q.splice(i, 0, d);
			}
		}
	}
	if (out.length !== fragments.length) throw Error();
	return out;
}
function dedup(base, extra) {
	const seen = /* @__PURE__ */ new Set();
	const all = [];
	for (const list of [base, extra]) for (const value of list) if (!seen.has(value._name)) {
		seen.add(value._name);
		all.push(value);
	}
	return all;
}
var SLOT_RE = /\/\*([A-Z_0-9]+)\*\//g;
function injectSlots(tpl, sorted, key) {
	return tpl.replace(SLOT_RE, (_, slot) => {
		const parts = [];
		for (const f of sorted) {
			const s = f[key];
			if (s?.[slot]) parts.push(s[slot]);
		}
		return parts.join("\n");
	});
}
function composeShader(template, fragments, meshVertexLayout) {
	const sorted = topoSort(fragments);
	const fragAttrs = [];
	const fragVaryings = [];
	const helpers = [];
	const vHelpers = [];
	const vBuiltins = [];
	for (const f of sorted) {
		if (f._vertexAttributes) fragAttrs.push(...f._vertexAttributes);
		if (f._varyings) fragVaryings.push(...f._varyings);
		if (f._helperFunctions) helpers.push(f._helperFunctions);
		if (f._vertexHelperFunctions) vHelpers.push(f._vertexHelperFunctions);
		for (const b of f._vertexBuiltins ?? []) vBuiltins.push(`@builtin(${b._builtin})${b._name}:${b._type},`);
	}
	const allAttrs = dedup(template._baseVertexAttributes, fragAttrs);
	const inputLines = [];
	const _vertexBufferLayouts = [];
	const groups = /* @__PURE__ */ new Map();
	for (let i = 0; i < allAttrs.length; i++) {
		const a = allAttrs[i];
		const meshLayout = a._stepMode !== "instance" ? meshVertexLayout?.[a._name] : void 0;
		inputLines.push(`@location(${i})${a._name}:${a._type},`);
		let layout = a._bufferGroup ? groups.get(a._bufferGroup) : void 0;
		if (!layout) {
			layout = {
				arrayStride: meshLayout?._stride ?? a._arrayStride,
				stepMode: a._stepMode ?? "vertex",
				attributes: []
			};
			if (a._bufferGroup) groups.set(a._bufferGroup, layout);
			else _vertexBufferLayouts.push(layout);
		}
		layout.attributes.push({
			shaderLocation: i,
			offset: meshLayout?._offset ?? a._offset ?? 0,
			format: a._gpuFormat
		});
	}
	for (const layout of groups.values()) _vertexBufferLayouts.push(layout);
	let nextLoc = allAttrs.length;
	for (const f of sorted) if (f._pipelineVertexBuffers) {
		const r = f._pipelineVertexBuffers(nextLoc);
		_vertexBufferLayouts.push(...r._buffers);
		nextLoc = r._nextLoc;
	}
	const varyBody = `@builtin(position)clipPos:vec4f,` + dedup(template._baseVaryings, fragVaryings).map((v, i) => `@location(${i})${v._name}:${v._type},`).join("\n");
	const hasMaterialUbo = !!(template._baseMaterialUboFields && template._baseMaterialUboFields.length > 0);
	const meshFields = [...template._baseMeshUboFields];
	const materialFields = hasMaterialUbo ? [...template._baseMaterialUboFields] : [];
	for (const f of sorted) if (f._uboFields?.length) (hasMaterialUbo ? materialFields : meshFields).push(...f._uboFields);
	const _meshUboSpec = computeUboLayout(meshFields);
	const _materialUboSpec = hasMaterialUbo ? computeUboLayout(materialFields) : void 0;
	const meshBGL = [{
		binding: 0,
		visibility: 3,
		buffer: { type: "uniform" }
	}];
	if (hasMaterialUbo) meshBGL.push({
		binding: 1,
		visibility: STAGE_FRAGMENT$1,
		buffer: { type: "uniform" }
	});
	const shadowBGL = [];
	const vDecls = [];
	const fDecls = [];
	let mb = hasMaterialUbo ? 2 : 1, sb = 0;
	function addBinding(d) {
		const isShadow = d._group === "shadow";
		const b = isShadow ? sb++ : mb++;
		const g = isShadow ? 2 : 1;
		const entry = {
			binding: b,
			visibility: d._visibility
		};
		const bindingType = d._type;
		let qualifier = "";
		let declarationType;
		switch (bindingType._kind) {
			case "uniform-buffer":
				entry.buffer = { type: "uniform" };
				qualifier = "<uniform>";
				declarationType = `${d._name}Uniforms`;
				break;
			case "texture": {
				const defaultSampleType = bindingType._textureType === "texture_depth_2d" ? "depth" : bindingType._textureType === "texture_2d<u32>" ? "uint" : "float";
				entry.texture = {
					sampleType: bindingType._sampleType ?? defaultSampleType,
					viewDimension: bindingType._textureType.includes("array") ? "2d-array" : bindingType._textureType.includes("cube") ? "cube" : "2d"
				};
				declarationType = bindingType._textureType;
				break;
			}
			case "sampler":
				entry.sampler = { type: bindingType._samplerType === "sampler_comparison" ? "comparison" : bindingType._samplerType === "sampler_non_filtering" ? "non-filtering" : "filtering" };
				declarationType = bindingType._samplerType === "sampler_non_filtering" ? "sampler" : bindingType._samplerType;
				break;
			case "storage-texture":
				entry.storageTexture = {
					access: bindingType._gpuAccess,
					format: bindingType._format
				};
				declarationType = `texture_storage_2d<${bindingType._format},${bindingType._access}>`;
		}
		(isShadow ? shadowBGL : meshBGL).push(entry);
		const w = `@group(${g})@binding(${b})var${qualifier} ${d._name}:${declarationType};`;
		if (d._visibility & STAGE_VERTEX) vDecls.push(w);
		if (d._visibility & STAGE_FRAGMENT$1) fDecls.push(w);
	}
	for (const d of template._baseVertexBindings ?? []) addBinding(d);
	for (const f of sorted) for (const d of f._vertexBindings ?? []) addBinding(d);
	for (const d of template._baseBindings ?? []) addBinding(d);
	for (const group of MATERIAL_BINDING_GROUPS) for (const f of sorted) for (const d of f._bindings ?? []) if ((d._group ?? "mesh") === group) addBinding(d);
	const _fragmentKey = sorted.map((f) => f._id).join("|");
	const vertexInputs = inputLines.join("\n");
	const vParams = (vBuiltins.length ? vBuiltins.join("\n") + "\n" : "") + vertexInputs;
	const meshStruct = `struct MeshUniforms{${_meshUboSpec._structBody}}`;
	const materialStruct = _materialUboSpec ? `struct MaterialUniforms{${_materialUboSpec._structBody}}@group(1)@binding(1)var<uniform>material:MaterialUniforms;` : "";
	let vertexWGSL = replaceSections(template._vertexTemplate, VERTEX_SECTIONS, [
		SCENE_UBO_WGSL,
		meshStruct,
		`struct VertexInput{${vertexInputs}}`,
		`struct VertexOutput{${varyBody}}`,
		vDecls.join("\n"),
		vParams,
		vHelpers.join("\n")
	]);
	vertexWGSL = injectSlots(vertexWGSL, sorted, "_vertexSlots");
	let fragmentWGSL = replaceSections(template._fragmentTemplate, FRAGMENT_SECTIONS, [
		SCENE_UBO_WGSL,
		meshStruct + materialStruct,
		`struct FragmentInput{${varyBody}}`,
		helpers.join("\n"),
		fDecls.join("\n")
	]);
	fragmentWGSL = injectSlots(fragmentWGSL, sorted, "_fragmentSlots");
	const _meshBGLDescriptor = { entries: meshBGL };
	const _shadowBGLDescriptor = shadowBGL.length ? { entries: shadowBGL } : null;
	return {
		_vertexWGSL: `${vertexWGSL}`,
		_fragmentWGSL: `${fragmentWGSL}`,
		_meshBGLDescriptor,
		_shadowBGLDescriptor,
		_vertexBufferLayouts,
		_meshUboSpec,
		_materialUboSpec,
		_fragmentKey
	};
}

// src/render/mesh-light-layout.ts
/** @internal */
function appendMeshLightUboFields(fields) {
	fields.push({
		_name: "lc",
		_type: "u32"
	});
	fields.push({
		_name: "li",
		_type: `array<vec4<u32>, ${Math.ceil(MAX_LIGHTS / 4)}>`
	});
}
/** @internal */
function meshLightIndexWGSL(meshVar, functionName = "mli") {
	return `fn ${functionName}(i:u32)->u32{return ${meshVar}.li[i/4u][i%4u];}`;
}

// src/material/pbr/pbr-image-processing-output-wgsl.ts
/** Exposure also applies when tone mapping is disabled. */
var PBR_EXPOSURE_WGSL = `color*=scene.vImageInfos.x;`;
/** Display conversion shared by ordinary PBR and MeshLoD, after exposure/tone mapping. */
var PBR_DISPLAY_OUTPUT_WGSL = `color=pow(color,vec3<f32>(1.0/2.2));color=clamp(color,vec3<f32>(0.0),vec3<f32>(1.0));let highContrast=color*color*(3.0-2.0*color);if(scene.vImageInfos.y<1.0){color=mix(vec3<f32>(0.5),color,scene.vImageInfos.y);}else{color=mix(color,highContrast,scene.vImageInfos.y-1.0);}color=max(color,vec3<f32>(0.0));`;

// src/material/pbr/pbr-brdf-wgsl.ts
var PBR_BRDF_WGSL = `const PI:f32=3.14159265358979323846;fn distributionGGX(NdotH:f32,alphaG:f32)->f32{let a2=alphaG*alphaG;let d=NdotH*NdotH*(a2-1.0)+1.0;return a2/(PI*d*d);}fn geometrySmithGGX(NdotL:f32,NdotV:f32,alphaG:f32)->f32{let a2=alphaG*alphaG;let gl=NdotL*sqrt(NdotV*(NdotV-a2*NdotV)+a2);let gv=NdotV*sqrt(NdotL*(NdotL-a2*NdotL)+a2);return 0.5/(gl+gv);}fn fresnelSchlick(cosTheta:f32,F0:vec3<f32>,F90:vec3<f32>)->vec3<f32>{let t=1.0-cosTheta;let t2=t*t;return F0+(F90-F0)*(t2*t2*t);}`;
var PBR_ROUGHNESS_WGSL = `var alphaG=roughness*roughness+0.0005;var AA_factor_x=0.0;var AA_factor_y=0.0;`;
/** Direct lights use AA_factor_x before squaring; IBL uses the additive alpha-G bump. */
var PBR_SPECULAR_AA_WGSL = `{let nDfdx_AA=dpdx(N);let nDfdy_AA=dpdy(N);let slopeSquare_AA=max(dot(nDfdx_AA,nDfdx_AA),dot(nDfdy_AA,nDfdy_AA));AA_factor_x=pow(saturate(slopeSquare_AA),0.333);AA_factor_y=sqrt(slopeSquare_AA)*0.75;alphaG+=AA_factor_y;}`;

// src/material/pbr/pbr-template.ts
var STAGE_FRAGMENT = 2;
/**
* Create a PBR ShaderTemplate from the given configuration.
* The template contains slot markers that the composer fills with fragment code.
*/
function createPbrTemplate(config) {
	const { _hasSingleLight = false, _hasMultiLight = false, _singleLightWGSL = "", _singleLightBlock = "", _multiLightWGSL = "", _multiLightLoop = "", _tangentNormal, _cotangentNormal, _flatGeometricNormal = false, _flatNormalWgsl = "", _hasEmissiveTexture = false, _specGloss, _hasDoubleSided = false, _hasTonemap = false, _fogHelper = "", _fogBlock = "", _toneMappingHelpers = "", _toneMappingCall = "", _hasAlphaBlend = false, _hasSpecularAA = false, _hasGammaAlbedo = false, _hasBaseColorFactor = false, _hasMorph = false, _hasOcclusion = false, _hasEmissiveColor = false, _hasReflectanceExt = false, _hasIbl = false, _hasAnisotropy = false, _anisoBrdfFunctions = "", _anisoTBBlock = "", _ext, _gammaBaseColor, _noColorOutput = false, _esmShadowOutput = false, _esmShadowDepthCode = "" } = config;
	const hasNormal = !!_tangentNormal;
	const hasAnyNormal = hasNormal || !!_cotangentNormal;
	const _baseVertexAttributes = [{
		_name: "position",
		_type: "vec3<f32>",
		_gpuFormat: "float32x3",
		_arrayStride: 12
	}, {
		_name: "normal",
		_type: "vec3<f32>",
		_gpuFormat: "float32x3",
		_arrayStride: 12
	}];
	if (hasNormal) _baseVertexAttributes.push({
		_name: "tangent",
		_type: "vec4<f32>",
		_gpuFormat: "float32x4",
		_arrayStride: 16
	});
	_baseVertexAttributes.push({
		_name: "uv",
		_type: "vec2<f32>",
		_gpuFormat: "float32x2",
		_arrayStride: 8
	});
	if (_ext) _baseVertexAttributes.push(..._ext.extraVertexAttributes);
	const _baseVaryings = [{
		_name: "worldPos",
		_type: "vec3<f32>"
	}, {
		_name: "worldNormal",
		_type: "vec3<f32>"
	}];
	if (hasNormal) _baseVaryings.push({
		_name: "worldTangent",
		_type: "vec3<f32>"
	}, {
		_name: "worldBitangent",
		_type: "vec3<f32>"
	});
	_baseVaryings.push({
		_name: "uv",
		_type: "vec2<f32>"
	});
	if (_ext) _baseVaryings.push(..._ext.extraVaryings);
	const _baseMeshUboFields = [{
		_name: "world",
		_type: "mat4x4<f32>"
	}];
	appendMeshLightUboFields(_baseMeshUboFields);
	const _baseMaterialUboFields = [
		{
			_name: "environmentIntensity",
			_type: "f32"
		},
		{
			_name: "directIntensity",
			_type: "f32"
		},
		{
			_name: "reflectance",
			_type: "f32"
		},
		{
			_name: "materialAlpha",
			_type: "f32"
		},
		..._hasBaseColorFactor ? [{
			_name: "baseColorFactor",
			_type: "vec4<f32>"
		}] : [],
		{
			_name: "metallicFactor",
			_type: "f32"
		},
		{
			_name: "roughnessFactor",
			_type: "f32"
		},
		{
			_name: "normalScale",
			_type: "f32"
		},
		{
			_name: "lightFalloffMode",
			_type: "f32"
		},
		..._hasAnisotropy ? [{
			_name: "anisotropyParams",
			_type: "vec4<f32>"
		}] : [],
		..._ext ? _ext.extraMaterialUboFields : []
	];
	const tex2d = (name, sampler) => [{
		_name: name,
		_type: {
			_kind: "texture",
			_textureType: "texture_2d<f32>"
		},
		_visibility: STAGE_FRAGMENT
	}, {
		_name: sampler,
		_type: {
			_kind: "sampler",
			_samplerType: "sampler"
		},
		_visibility: STAGE_FRAGMENT
	}];
	const _baseBindings = tex2d("baseColorTexture", "baseColorSampler");
	if (hasAnyNormal) _baseBindings.push(...tex2d("normalTexture", "normalSampler_"));
	_baseBindings.push(...tex2d("ormTexture", "ormSampler"));
	if (_ext) _baseBindings.push(..._ext.extraBindings);
	if (_hasEmissiveTexture) _baseBindings.push(...tex2d("emissiveTexture", "emissiveSampler"));
	if (_specGloss) _baseBindings.push(...tex2d("specGlossTexture", "specGlossSampler"));
	if (_esmShadowOutput) _baseBindings.push({
		_name: "shadowParams",
		_type: { _kind: "uniform-buffer" },
		_visibility: STAGE_FRAGMENT
	});
	const posVar = _hasMorph ? "morphedPos" : "position";
	const normVar = _hasMorph ? "morphedNorm" : "normal";
	const _vertexTemplate = `/*SU*/ /*MU*/@group(1)@binding(0)var<uniform>mesh:MeshUniforms; /*VH*/ /*VD*/ /*VO*/@vertex fn main( /*VP*/)->VertexOutput{var out:VertexOutput; /*VR*/var finalWorld=mesh.world; /*VW*/let worldPos4=finalWorld*vec4<f32>(${posVar},1.0);out.worldPos=worldPos4.xyz;out.clipPos=scene.viewProjection*worldPos4;out.worldNormal=(finalWorld*vec4<f32>(normalize(${normVar}),0.0)).xyz;${_tangentNormal ? _tangentNormal.tangentFrameVertex(normVar) : ""} out.uv=uv;${_ext ? _ext.vertexBodyExtra : ""}/*VB*/return out;}`;
	const normalUV = _ext?.uvForNormal ?? "input.uv";
	const normalScaleMod = _ext?.normalScaleMod ?? "";
	const normalRef = _ext?.normalScaleMod ? "scaledNormal" : "normalMapRaw";
	const normalRefCt = _ext?.normalScaleMod ? "scaledNormalCT" : "normalMapSample";
	let normalBlock;
	if (_tangentNormal) normalBlock = _tangentNormal.tangentNormalFragment(normalUV, normalScaleMod, normalRef);
	else if (_cotangentNormal) normalBlock = _cotangentNormal.cotangentNormalFragment(normalUV, normalScaleMod, normalRefCt);
	else if (_flatGeometricNormal && _flatNormalWgsl) normalBlock = `${_flatNormalWgsl}`;
	else normalBlock = `var N_geom=normalize(input.worldNormal);var N=N_geom;`;
	const anisotropyTBBlock = _hasAnisotropy ? _anisoTBBlock : "";
	const vertexColorMod = _ext?.baseColorMod ?? "";
	const baseColorFactorRgb = _hasBaseColorFactor ? "*material.baseColorFactor.rgb" : "";
	const baseColorFactorAlpha = _hasBaseColorFactor ? "*material.baseColorFactor.a" : "";
	const baseColorDecode = _hasGammaAlbedo ? _gammaBaseColor(baseColorFactorRgb, baseColorFactorAlpha, vertexColorMod) : `var baseColor=baseColorSample.rgb${baseColorFactorRgb};var alpha=baseColorSample.a${baseColorFactorAlpha};${vertexColorMod}`;
	const specGlossUV = _ext?.uvForSpecGloss ?? "input.uv";
	const roughnessMetallic = _specGloss ? _specGloss.specGlossRoughness(specGlossUV) : `var roughness=clamp(orm.g*material.roughnessFactor,0.0,1.0);var metallic=orm.b*material.metallicFactor;`;
	const emissiveUV = _ext?.uvForEmissive ?? "input.uv";
	const emissiveDefault = _hasEmissiveColor || !_hasEmissiveTexture ? `var emissive:vec3f;` : `let emissive=textureSample(emissiveTexture,emissiveSampler,${emissiveUV}).rgb;`;
	const occlusionDefault = _hasReflectanceExt ? `` : _ext?.occlusionOverride ? _ext.occlusionOverride : _hasOcclusion ? `var occlusion=orm.r;` : `var occlusion=1.0;`;
	const f0Default = _hasReflectanceExt ? `` : _specGloss ? _specGloss.SPEC_GLOSS_F0 : `let dielectricF0=material.reflectance;var colorF0=mix(vec3<f32>(dielectricF0),baseColor,metallic);let colorF90=vec3<f32>(1.0);var surfaceAlbedo=baseColor*(1.0-dielectricF0)*(1.0-metallic);`;
	const specularAABlock = _hasSpecularAA ? PBR_SPECULAR_AA_WGSL : "";
	const directLightBlock = _hasMultiLight ? _multiLightLoop : _hasSingleLight ? _singleLightBlock : `var directDiffuse=vec3<f32>(0.0);var directSpecular=vec3<f32>(0.0); /*BL*/`;
	const toneMappingHelpersBlock = _hasTonemap ? _toneMappingHelpers : "";
	const tonemapBlock = _hasTonemap ? _toneMappingCall : PBR_EXPOSURE_WGSL;
	const fogHelper = _fogHelper;
	const fogBlock = _fogBlock;
	const alphaBlock = _noColorOutput ? "" : _hasAlphaBlend ? `var finalAlpha=alpha*material.materialAlpha;var luminanceOverAlpha=0.0; /*BA*/luminanceOverAlpha+=dot(${_hasIbl ? `finalSpecularScaled` : `directSpecular`},vec3<f32>(0.2126,0.7152,0.0722));finalAlpha=saturate(finalAlpha+luminanceOverAlpha*luminanceOverAlpha); /*FA*/return vec4<f32>(color,finalAlpha);` : `return vec4<f32>(color,alpha*material.materialAlpha);`;
	const doubleSidedEntry = _hasDoubleSided ? `@fragment fn main(input:FragmentInput,@builtin(front_facing)frontFacing:bool)${_noColorOutput ? "" : " -> @location(0) vec4<f32>"}{` : `@fragment fn main(input:FragmentInput)${_noColorOutput ? "" : " -> @location(0) vec4<f32>"}{`;
	const doubleSidedFlip = _hasDoubleSided ? `if(!frontFacing){N=-N;${_flatGeometricNormal ? "" : " N_geom = -N_geom;"}}` : "";
	const lightBlock = (_hasSingleLight || _hasMultiLight) && !_noColorOutput ? `${_hasMultiLight ? _multiLightWGSL : _singleLightWGSL} @group(0)@binding(1)var<uniform>lights:lightsUniforms;${meshLightIndexWGSL("mesh")}` : "";
	const anisoBrdfBlock = _hasAnisotropy ? _anisoBrdfFunctions : "";
	const fragmentHelpers = _ext?.fragmentHelpers ?? "";
	const fragmentPrelude = _ext?.fragmentPrelude ?? "";
	const baseColorUV = _ext?.uvForBaseColor ?? "input.uv";
	const ormUV = _ext?.uvForOrm ?? "input.uv";
	return {
		_vertexTemplate,
		_fragmentTemplate: `/*SU*/ ${_esmShadowOutput ? "struct shadowParamsUniforms { biasAndScale: vec4<f32>, depthValues: vec4<f32>, }" : ""} /*MU*/@group(1)@binding(0)var<uniform>mesh:MeshUniforms; /*HF*/ /*FB*/ /*FI*/ ${PBR_BRDF_WGSL} ${toneMappingHelpersBlock} ${fogHelper} ${anisoBrdfBlock} ${lightBlock} ${fragmentHelpers} ${doubleSidedEntry} ${fragmentPrelude}/*SV*/let baseColorSample=textureSample(baseColorTexture,baseColorSampler,${baseColorUV});${baseColorDecode} let orm=textureSample(ormTexture,ormSampler,${ormUV}).rgb;${occlusionDefault} ${roughnessMetallic} ${emissiveDefault} /*AT*/ ${_noColorOutput ? "return;" : _esmShadowOutput ? _esmShadowDepthCode : `${normalBlock} ${doubleSidedFlip} ${anisotropyTBBlock} /*AC*/let V=normalize(scene.vEyePosition.xyz-input.worldPos);var NdotVUnclamped=dot(N,V);var NdotV=abs(NdotVUnclamped)+0.0000001;${f0Default} /*MF*/ ${PBR_ROUGHNESS_WGSL} ${specularAABlock} ${directLightBlock} var color=directDiffuse+directSpecular+emissive; /*AI*/ /*NI*/ ${fogBlock} ${tonemapBlock} ${PBR_DISPLAY_OUTPUT_WGSL} /*BC*/ ${alphaBlock}`}}`,
		_baseMeshUboFields,
		_baseMaterialUboFields,
		_baseVertexAttributes,
		_baseVaryings,
		_baseBindings
	};
}

/** @internal The single rule mapping feature bits to the lazy WGSL modules a variant needs — shared by
*  `composePbr` (which consumes the modules) and the group build (which decides which ones to load). */
function _pbrLazyWgslNeeds(features, meshFeatures) {
	return ((features & 1) !== 0 ? (meshFeatures & 1) !== 0 ? 2 : 4 : 0) | ((features & 128) !== 0 ? 8 : 0);
}
/** @internal The key a composer caches a variant under: also how `_pbrRebuildsComposed` asks whether one was composed. */
function _pbrComposeKey(features, features2, meshFeatures, sceneFeatures, lightMode, singleLightType, vbKey, uv2Mask, pluginIndex) {
	return `${features}:${features2}:${meshFeatures}:${sceneFeatures}:${lightMode}:${singleLightType}${vbKey}:${uv2Mask}:${pluginIndex}`;
}
/** Create a memoized shader composer for a given scene's resolved PBR deps. */
function createPbrComposer(deps) {
	const cache = /* @__PURE__ */ new Map();
	const { _singleLightWGSL, _getSingleLightBlock, _multiLightWGSL, _multiLightLoop, _tm, _fogHelper, _fogBlock, _createPbrTemplateExt, _flatNormalWgsl, _tangentNormal, _cotangentNormal, _specGloss, _createPbrShadowFragment, _shadowLights, _createThinInstanceFragment } = deps;
	function composePbr(features, features2 = 0, meshFeatures = 0, sceneFeatures = 0, lightMode = 0, singleLightType = "", _esmShadowDepthCode = "", vbStrides, vbKey = "", uv2Mask = 0, pluginIndex = 0) {
		const ckey = _pbrComposeKey(features, features2, meshFeatures, sceneFeatures, lightMode, singleLightType, vbKey, uv2Mask, pluginIndex);
		const cached = cache.get(ckey);
		if (cached) return cached;
		const has = (bit) => (features & bit) !== 0;
		const hasMesh = (bit) => (meshFeatures & bit) !== 0;
		const hasScene = (bit) => (sceneFeatures & bit) !== 0;
		const lazyNeeds = _pbrLazyWgslNeeds(features, meshFeatures);
		const hasNormal = (lazyNeeds & 2) !== 0;
		const hasCotangent = (lazyNeeds & 4) !== 0;
		const _hasAnyNormal = hasNormal || hasCotangent;
		const hasSpecGloss = (lazyNeeds & 8) !== 0;
		const _hasReflectanceExt = has(3072) || (features2 & 1024) !== 0;
		const extensionIbl = false;
		const _hasIbl = hasScene(4) || extensionIbl;
		const _hasMorph = hasMesh(8);
		const hasShadow = hasMesh(256);
		const _hasAnisotropy = has(PBR_HAS_ANISOTROPY);
		const _anisoHooks = _hasAnisotropy ? _getPbrExts().get("anisotropy") : void 0;
		const _gammaHooks = has(33554432) ? _getPbrExts().get("gamma-albedo") : void 0;
		const _skyboxHooks = has(536870912) ? _getPbrExts().get("skybox") : void 0;
		const _hasEmissiveColor = has(PBR_HAS_EMISSIVE_COLOR);
		const _hasEmissiveTexture = has(2);
		const hasTI = hasMesh(16);
		const _hasUvTransform = (features2 & 512) !== 0;
		const _hasVertexColor = hasMesh(64);
		const _hasUv2 = (features2 & 2048) !== 0 && hasMesh(128);
		const needsExt = _hasUvTransform || _hasVertexColor || _hasUv2;
		const _hasSpecularAA = has(PBR_HAS_SPECULAR_AA);
		const _ext = needsExt && _createPbrTemplateExt ? _createPbrTemplateExt({
			_hasUvTransform,
			_hasVertexColor,
			_hasUv2,
			_uv2Mask: uv2Mask,
			_features2: features2,
			_hasAnyNormal,
			_hasEmissiveTexture,
			_hasSpecGloss: hasSpecGloss
		}) : void 0;
		const template = createPbrTemplate({
			_hasSingleLight: lightMode === 1,
			_hasMultiLight: lightMode === 2,
			_singleLightWGSL,
			_singleLightBlock: lightMode === 1 && _getSingleLightBlock ? _getSingleLightBlock(singleLightType) : "",
			_multiLightWGSL,
			_multiLightLoop,
			_tangentNormal: hasNormal ? _tangentNormal : void 0,
			_cotangentNormal: hasCotangent ? _cotangentNormal : void 0,
			_flatGeometricNormal: !_hasAnyNormal && hasMesh(1024),
			_flatNormalWgsl,
			_hasEmissiveTexture,
			_specGloss: hasSpecGloss ? _specGloss : void 0,
			_hasDoubleSided: has(256),
			_hasTonemap: hasScene(16),
			_fogHelper: hasScene(32) ? _fogHelper : "",
			_fogBlock: hasScene(32) ? _fogBlock : "",
			_toneMappingHelpers: _tm?.helpersWGSL,
			_toneMappingCall: _tm?.callWGSL,
			_hasAlphaBlend: has(64),
			_hasSpecularAA,
			_hasGammaAlbedo: has(PBR_HAS_GAMMA_ALBEDO),
			_hasBaseColorFactor: (features2 & PBR2_HAS_BASE_COLOR_FACTOR) !== 0,
			_hasMorph,
			_hasOcclusion: has(32768) && !_hasReflectanceExt,
			_hasEmissiveColor,
			_hasReflectanceExt,
			_hasIbl,
			_hasAnisotropy,
			_anisoBrdfFunctions: _anisoHooks?._anisoBrdf,
			_anisoTBBlock: _anisoHooks?._anisoTB(hasNormal, (features2 & _anisoHooks._anisoTexBit) !== 0),
			_ext,
			_gammaBaseColor: _gammaHooks?._gammaBaseColor,
			_noColorOutput: (features2 & PBR2_NO_COLOR_OUTPUT) !== 0,
			_esmShadowOutput: (features2 & PBR2_ESM_SHADOW_OUTPUT) !== 0,
			_esmShadowDepthCode
		});
		const frags = [];
		const fragCtx = {
			_sceneFeatures: sceneFeatures,
			_lightMode: lightMode,
			_features: features,
			_features2: features2,
			_pi: pluginIndex,
			_meshFeatures: meshFeatures,
			_uv2Mask: _hasUv2 ? uv2Mask : 0,
			_hasIbl,
			_hasAnyNormal,
			_hasSpecularAA,
			_anisoBentNormalCode: _anisoHooks?._anisoBentNormal,
			_iblSkyboxCalc: _skyboxHooks?._skyboxCalc
		};
		for (const regExt of _getPbrExts().values()) if (regExt.frag) {
			const fr = regExt.frag(fragCtx);
			if (fr) frags.push(fr);
		}
		if (hasShadow && _createPbrShadowFragment) {
			const slots = _shadowLights.map((sl) => ({
				lightIndex: sl.lightIndex,
				shadowType: sl.shadowType
			}));
			frags.push(_createPbrShadowFragment(slots));
		}
		if (hasTI && _createThinInstanceFragment) frags.push(_createThinInstanceFragment(hasMesh(32)));
		const composed = frags.reduce((shader, fragment) => fragment._pc?.(shader) ?? shader, composeShader(template, frags, vbStrides));
		cache.set(ckey, composed);
		return composed;
	}
	return Object.assign(composePbr, { _c: cache });
}

// src/material/pbr/pbr-renderable.ts
/** PBR mesh renderable — builds Renderables from glTF PBR meshes + environment.
*
*  `buildPbrRenderables` does shared per-scene setup (extension/fragment imports,
*  shader composer, scene bind group, multi-light UBO), then delegates per-mesh
*  work to `buildSinglePbrRenderable`. Both initial build and material-swap
*  rebuilds go through the same single-mesh function. */
var LAZY_CAP_GAMMA = 1;
var ALL_LAZY_CAPS = LAZY_CAP_GAMMA | 14;
/** @internal Lazy caps a mesh's current material needs (exported for the composition-parity test). */
function _lazyPbrCaps(mesh) {
	const mat = mesh.material;
	if (!mat) return 0;
	const features = (mat._renderFeatures ?? _computePbrMaterialFeatures(mat)).features;
	return (mat._gammaAlbedo ? LAZY_CAP_GAMMA : 0) | _pbrLazyWgslNeeds(features, _meshTangentFeature(mesh));
}
function _neededLightPath(scene, mesh, hasShadows) {
	const mat = mesh.material;
	if (!mat) return null;
	const features2 = (mat._renderFeatures ?? _computePbrMaterialFeatures(mat)).features2 ?? 0;
	const lr = writeMeshLightSelection(mesh, scene.lights);
	const lightCount = lr > 0 ? 1 : -lr;
	if (!lightCount) return null;
	const receiveShadows = !((features2 & 98304) !== 0) && mesh.receiveShadows && hasShadows;
	return lightCount === 1 && !receiveShadows ? getPackedSingleLightType(scene.lights, lr - 1) : true;
}
/** Widening predicate for a closure built with `caps` and `paths` loaded (null when nothing can be missing). */
function lazyCapsWidening(scene, caps, paths, hasShadows) {
	const missesLightPath = (mesh) => {
		const needed = _neededLightPath(scene, mesh, hasShadows);
		return needed === null ? false : needed === true ? !paths._m : !paths._s.includes(needed);
	};
	return Object.assign((mesh) => (caps === ALL_LAZY_CAPS ? 0 : _lazyPbrCaps(mesh) & ~caps) || missesLightPath(mesh), {
		_c: caps,
		_p: paths
	});
}
/** Build PBR Renderable(s) + a SceneUniformUpdater from PBR meshes. */
async function buildPbrRenderables(scene, meshes, envTextures) {
	const engine = scene.surface.engine;
	const device = engine._device;
	const materialScratch = /* @__PURE__ */ new Map();
	const hasEnv = !!envTextures;
	const shadowLights = [];
	for (let i = 0; i < scene.lights.length; i++) {
		const sg = scene.lights[i].shadowGenerator;
		if (sg) shadowLights.push({
			lightIndex: i,
			shadowType: sg._shadowType,
			gen: sg
		});
	}
	const hasSomeShadows = shadowLights.length > 0;
	let hasAnyAffectedLight = false;
	let needsSingleLightPath = false;
	let needsMultiLightPath = false;
	const singleLightTypes = [];
	const scanLightPaths = () => {
		for (const mesh of meshes) {
			const lr = writeMeshLightSelection(mesh, scene.lights);
			const affectedCount = lr > 0 ? 1 : -lr;
			hasAnyAffectedLight ||= affectedCount > 0;
			if (affectedCount === 1) {
				needsSingleLightPath = true;
				const type = getPackedSingleLightType(scene.lights, lr - 1);
				if (!singleLightTypes.includes(type)) singleLightTypes.push(type);
				needsMultiLightPath ||= mesh.receiveShadows && hasSomeShadows;
			} else if (affectedCount > 0) needsMultiLightPath = true;
		}
	};
	scanLightPaths();
	let hasSomeSkeletons = false;
	let hasSomeMorphs = false;
	let hasSomeThinInstances = false;
	let hasCullingTI = false;
	let hasAnyUvTransform = false;
	let hasAnyUv2 = false;
	let hasAnyVertexColor = false;
	let hasAnyFlatNormal = false;
	let lazyCaps = 0;
	for (let i = 0; i < meshes.length; i++) {
		const m = meshes[i];
		const mat = m.material;
		hasSomeSkeletons ||= !!m.skeleton;
		hasSomeMorphs ||= !!m.morphTargets;
		hasSomeThinInstances ||= !!m.thinInstances;
		hasCullingTI ||= !!m.thinInstances?._gpuCullingEnabled;
		hasAnyUvTransform ||= !!mat._hasUvTx;
		hasAnyUv2 ||= !!m._gpu.uv2Buffer && !!mat._uv2Mask;
		hasAnyVertexColor ||= !!m._gpu.colorBuffer;
		hasAnyFlatNormal ||= !!m._flatNormal;
		lazyCaps |= _lazyPbrCaps(m);
	}
	const group = scene._groups.get(meshes[0].material._buildGroup);
	const livePredicate = group.r ? group._w : void 0;
	group._w = lazyCapsWidening(scene, lazyCaps & (group.r ? livePredicate?._c ?? ALL_LAZY_CAPS : ALL_LAZY_CAPS), livePredicate?._p ?? {
		_s: singleLightTypes,
		_m: needsMultiLightPath
	}, hasSomeShadows);
	if (hasEnv) {
		const mod = await import('./ibl-fragment-B8ERPAb4.esm.js');
		_registerPbrExt(mod.pbrExt);
	}
	let _flatNormalWgsl = "";
	if (hasAnyFlatNormal) _flatNormalWgsl = (await import('./flat-normal-wgsl-sgqUDvWK.esm.js')).FLAT_NORMAL_WGSL;
	let _createPbrShadowFragment = null;
	let shadowBindings;
	let _singleLightWGSL = "";
	let _getSingleLightBlock = null;
	const singleLightBlocks = {};
	let _multiLightWGSL = "";
	let _multiLightLoop = "";
	let multiLightLoaded = false;
	const loadLightPaths = async () => {
		if (needsSingleLightPath) {
			for (const type of singleLightTypes) {
				if (singleLightBlocks[type]) continue;
				const single = scene._lighting?._single?.(type) ?? await importSingleLightWgsl(type);
				_singleLightWGSL = single.SINGLE_LIGHT_STRUCTS;
				singleLightBlocks[type] = single.getSingleLightBlock;
			}
			_getSingleLightBlock = (type) => singleLightBlocks[type]?.() ?? "";
		}
		if (needsMultiLightPath && !multiLightLoaded) {
			multiLightLoaded = true;
			const contribution = scene._lighting?._multi?.();
			if (contribution) {
				_multiLightWGSL = contribution._helpers;
				_multiLightLoop = contribution._loop;
			} else {
				const wgslMod = await import('./multilight-wgsl-UMWAixQ3.esm.js');
				_multiLightWGSL = wgslMod.MULTI_LIGHT_STRUCTS() + wgslMod.COMPUTE_PBR_LIGHT;
				_multiLightLoop = wgslMod.getMultiLightLoop();
			}
		}
		if (hasAnyAffectedLight && hasSomeShadows && !_createPbrShadowFragment) {
			const shadowMod = await import('./pbr-shadow-fragment-DiRep1jX.esm.js');
			_createPbrShadowFragment = await shadowMod.preparePbrShadowFragment(shadowLights);
			shadowBindings = shadowMod.createMaterialShadowBindings(engine, shadowLights);
		}
	};
	/** Whether a light path the current selection needs has not been loaded yet. */
	const lightPathsMissing = () => needsSingleLightPath && singleLightTypes.some((type) => !singleLightBlocks[type]) || needsMultiLightPath && !multiLightLoaded || hasAnyAffectedLight && hasSomeShadows && !_createPbrShadowFragment;
	await loadLightPaths();
	const _drainPbrExts = async (loaders) => {
		for (const [flag, load] of loaders) if (flag) _registerPbrExt((await load()).pbrExt);
	};
	for (const hook of _getPbrSceneHooks()) await hook(scene, engine, meshes);
	await _drainPbrExts([[hasSomeSkeletons, () => import('./skeleton-fragment-DZ62VvYF.esm.js')], [hasSomeMorphs, () => import('./morph-fragment-N2t9aWbc.esm.js')]]);
	let _createPbrTemplateExt = null;
	if (hasAnyUvTransform || hasAnyVertexColor || hasAnyUv2) _createPbrTemplateExt = (await import('./pbr-template-ext-KVCxTPTL.esm.js')).createPbrTemplateExt;
	let _createThinInstanceFragment = null;
	let _syncThinInstanceBuffers = null;
	let _cull;
	let _syncThinInstanceForDraw = null;
	if (hasSomeThinInstances) {
		_createThinInstanceFragment = (await import('./thin-instance-fragment-DGLx4wW1.esm.js')).createThinInstanceFragment;
		const gpuMod = await import('./thin-instance-gpu-vlk4Ju2k.esm.js').then(function (n) { return n.t; });
		_syncThinInstanceBuffers = gpuMod.syncThinInstanceBuffers;
		if (hasCullingTI) _cull = await import('./thin-instance-cull-binding-DM59medm.esm.js');
		_syncThinInstanceForDraw = gpuMod.syncThinInstanceForDraw;
	}
	const toneMapping = scene.imageProcessing.toneMappingEnabled ? scene.imageProcessing.toneMapping ?? StandardToneMapping : void 0;
	let _fogHelper = "";
	let _fogBlock = "";
	if (scene.fog) {
		const fogMod = await import('./pbr-fog-wgsl-W7rSQaYc.esm.js');
		_fogHelper = fogMod.PBR_FOG_HELPER;
		_fogBlock = fogMod.PBR_FOG_BLOCK;
	}
	let loadCaps = 0;
	for (const m of meshes) loadCaps |= _lazyPbrCaps(m);
	const _tangentNormal = loadCaps & 2 ? await import('./pbr-normal-tangent-wgsl-BkFW7Vcv.esm.js') : void 0;
	const _cotangentNormal = loadCaps & 4 ? await import('./pbr-normal-cotangent-wgsl-p_UjYJrw.esm.js') : void 0;
	const _specGloss = loadCaps & 8 ? await import('./pbr-spec-gloss-wgsl-2F9Ers3D.esm.js') : void 0;
	scanLightPaths();
	while (lightPathsMissing()) {
		await loadLightPaths();
		scanLightPaths();
	}
	const composePbr = createPbrComposer({
		_singleLightWGSL,
		_getSingleLightBlock,
		_multiLightWGSL,
		_multiLightLoop,
		_tm: toneMapping,
		_fogHelper,
		_fogBlock,
		_createPbrTemplateExt,
		_flatNormalWgsl,
		_tangentNormal,
		_cotangentNormal,
		_specGloss,
		_createPbrShadowFragment,
		_shadowLights: shadowLights,
		_createThinInstanceFragment
	});
	const sceneFeatures = (hasEnv ? 4 : 0) | (toneMapping ? 16 : 0) | (scene.fog ? 32 : 0);
	const syncThinInstanceBuffers = _syncThinInstanceBuffers;
	const syncThinInstanceForDraw = _syncThinInstanceForDraw;
	const geometryContext = {
		_composePbr: composePbr,
		_sceneFeatures: sceneFeatures,
		_envTextures: envTextures ?? null,
		_shadowLights: shadowLights,
		_syncThinInstanceBuffers,
		_syncThinInstanceForDraw
	};
	const rebuildSingle = (s, mesh, materialOverride, resources) => {
		const mat = materialOverride ?? mesh.material;
		const renderFeatures = mat._renderFeatures ??= _computePbrMaterialFeatures(mat);
		const isOverride = materialOverride != null;
		const lr = writeMeshLightSelection(mesh, s.lights);
		const sceneFeatures = geometryContext._sceneFeatures | (s._lighting?._pbrFeatures?.(mesh) ?? 0);
		const lightCount = lr > 0 ? 1 : -lr;
		const features2 = renderFeatures.features2 ?? 0;
		const receiveShadows = !((features2 & 98304) !== 0) && mesh.receiveShadows && hasSomeShadows;
		const meshFeatures = _computeMeshFeatures(mesh, receiveShadows) | (mesh._primitiveFeatures ?? 0);
		const features = renderFeatures.features | (!(features2 & 98304) ? meshFeatures >>> 16 & 64 : 0);
		const lightMode = lightCount === 0 ? 0 : lightCount === 1 && !receiveShadows ? 1 : 2;
		const singleLightType = lightMode === 1 ? getPackedSingleLightType(s.lights, lr - 1) : "";
		const esmShadowDepthCode = (features2 & 65536) !== 0 ? mat._esmShadowDepthCode : "";
		const vbLayout = mesh._gpu._vbLayout;
		const vbKey = mesh._gpu._vbKey ?? "";
		const uv2Mask = mat._uv2Mask ?? 0;
		const pluginIndex = mat._pi ?? 0;
		const composed = composePbr(features, features2, meshFeatures, sceneFeatures, lightMode, singleLightType, esmShadowDepthCode, vbLayout, vbKey, uv2Mask, pluginIndex);
		composed._prim = mesh._primitive;
		const bindings = getOrCreatePbrBindings(engine, features, features2, meshFeatures, sceneFeatures, composed, `${lightMode}:${singleLightType}${vbKey}:${uv2Mask}:${toneMapping?.id ?? 0}:${pluginIndex}`, mat.stencil ?? null);
		const meshUboData = new F32(composed._meshUboSpec._totalBytes / 4);
		const _packMeshWorld = engine._makePackMeshWorld?.(s) ?? packMat4IntoF32;
		_packMeshWorld(meshUboData, mesh.worldMatrix, 0, 0);
		writeMeshLightSelection(mesh, s.lights, meshUboData);
		const disposers = resources?._lifetimeDisposers ?? [];
		if (!resources) s._meshDisposables.set(mesh, disposers);
		const meshUBO = createUniformBuffer(engine, meshUboData);
		disposers.push(() => meshUBO.destroy());
		const materialSpec = composed._materialUboSpec;
		const matInitData = new F32(materialSpec._totalBytes / 4);
		_writeMaterialData(matInitData, mat, materialSpec);
		const materialUBO = createUniformBuffer(engine, matInitData);
		disposers.push(() => materialUBO.destroy());
		const needsTaskRefraction = !!mat._transmissive && (features2 & 16) !== 0;
		const materialBindGroupStatic = needsTaskRefraction ? null : createPbrMeshBindGroup(engine, bindings, composed, meshUBO, materialUBO, mat, envTextures ?? null, mesh, void 0);
		const shadowBindGroup = receiveShadows && bindings._shadowBGL ? shadowBindings(bindings._shadowBGL) : null;
		const boundTextures = collectPbrBoundTextures(mat);
		for (const t of boundTextures) acquireTexture(t);
		disposers.push(() => {
			for (const t of boundTextures) releaseTexture(t);
		});
		const isTransparent = (features2 & 98304) === 0 && (features & 64) !== 0;
		const order = mesh.renderOrder ?? (isTransparent || needsTaskRefraction ? 150 : 100);
		const hasNormalMap = (features & 1) !== 0;
		const hasUV2 = (features2 & 2048) !== 0 && (meshFeatures & 128) !== 0;
		const hasVertexColor = (meshFeatures & 64) !== 0;
		const hasTI = (meshFeatures & 16) !== 0;
		const hasTIColor = (meshFeatures & 32) !== 0;
		let _lastWorldVersion = mesh.worldMatrixVersion;
		let _lastLightsCount = s.lights.length;
		let thinDrawArgs = null;
		const sortCenter = isTransparent || needsTaskRefraction ? [
			mesh.worldMatrix[12],
			mesh.worldMatrix[13],
			mesh.worldMatrix[14]
		] : null;
		const _baseUpdate = () => {
			const worldVersion = mesh.worldMatrixVersion;
			if (worldVersion !== _lastWorldVersion || s.lights.length !== _lastLightsCount) {
				if (sortCenter) {
					sortCenter[0] = mesh.worldMatrix[12];
					sortCenter[1] = mesh.worldMatrix[13];
					sortCenter[2] = mesh.worldMatrix[14];
				}
				_packMeshWorld(meshUboData, mesh.worldMatrix, 0, 0);
				writeMeshLightSelection(mesh, s.lights, meshUboData);
				device.queue.writeBuffer(meshUBO, 0, meshUboData);
				_lastWorldVersion = worldVersion;
				_lastLightsCount = s.lights.length;
			}
			const uboVersion = mat._uboVersion;
			if (uboVersion !== _lastUboVersion) {
				_lastUboVersion = uboVersion;
				let data = materialScratch.get(materialSpec._totalBytes);
				if (!data) {
					data = new F32(materialSpec._totalBytes / 4);
					materialScratch.set(materialSpec._totalBytes, data);
				} else data.fill(0);
				_writeMaterialData(data, mat, materialSpec);
				device.queue.writeBuffer(materialUBO, 0, data.buffer, 0, data.byteLength);
			}
			if (hasTI) thinDrawArgs = syncThinInstanceForDraw(engine, mesh.thinInstances, hasTIColor, mesh._gpu);
		};
		const _invalidate = () => {
			_lastWorldVersion = -1;
		};
		const update = engine._wrapRenderableForFO?.(_baseUpdate, s, _invalidate) ?? _baseUpdate;
		const drawWith = (pass, materialBindGroup, cullBinding) => {
			if (!isOverride && mesh.material !== mat) return 0;
			const gpu = mesh._gpu;
			pass.setBindGroup(1, materialBindGroup);
			if (shadowBindGroup) pass.setBindGroup(2, shadowBindGroup);
			let slot = 0;
			pass.setVertexBuffer(slot++, gpu.positionBuffer);
			pass.setVertexBuffer(slot++, gpu.normalBuffer);
			if (hasNormalMap && gpu.tangentBuffer) pass.setVertexBuffer(slot++, gpu.tangentBuffer);
			pass.setVertexBuffer(slot++, gpu.uvBuffer);
			if (hasUV2 && gpu.uv2Buffer) pass.setVertexBuffer(slot++, gpu.uv2Buffer);
			if (hasVertexColor && gpu.colorBuffer) pass.setVertexBuffer(slot++, gpu.colorBuffer);
			const skin = mesh.skeleton ?? mesh.vat;
			if (skin) {
				pass.setVertexBuffer(slot++, skin.jointsBuffer);
				pass.setVertexBuffer(slot++, skin.weightsBuffer);
				if (skin.joints1Buffer && skin.weights1Buffer) {
					pass.setVertexBuffer(slot++, skin.joints1Buffer);
					pass.setVertexBuffer(slot++, skin.weights1Buffer);
				}
			}
			const ti = hasTI ? mesh.thinInstances : null;
			if (ti && syncThinInstanceBuffers) slot = syncThinInstanceBuffers(engine, ti, pass, slot, hasTIColor, cullBinding?.cullDrawBufs);
			pass.setIndexBuffer(gpu.indexBuffer, gpu.indexFormat);
			if (cullBinding) cullBinding.draw(pass, gpu, ti.count);
			else if (thinDrawArgs) pass.drawIndexedIndirect(thinDrawArgs, 0);
			else pass.drawIndexed(gpu.indexCount, ti?.count ?? 1, gpu._firstIndex ?? 0, gpu._baseVertex);
			return 1;
		};
		const r = {
			order,
			isTransparent,
			_transmissive: needsTaskRefraction,
			mesh,
			_gen: [
				geometryContext,
				meshFeatures,
				lightMode,
				singleLightType,
				renderFeatures
			],
			bind(eng, sig) {
				const pipeline = getOrCreatePbrPipeline(eng, sig, bindings, mat);
				const materialBindGroup = needsTaskRefraction ? createPbrMeshBindGroup(engine, bindings, composed, meshUBO, materialUBO, mat, envTextures ?? null, mesh, sig._transmissionTexture) : materialBindGroupStatic;
				const cb = _cull?.tryBind(r, s, mesh, engine, hasTIColor, isTransparent || needsTaskRefraction, update, sig);
				const binding = {
					renderable: r,
					pipeline,
					...cb ? { _updateBatches: [cb._updateBatch] } : {},
					update: cb ? cb.update : update,
					draw: (pass) => drawWith(pass, materialBindGroup, cb)
				};
				return binding;
			}
		};
		if (sortCenter) r._worldCenter = sortCenter;
		let _lastUboVersion = mat._uboVersion;
		return r;
	};
	const renderables = meshes.map((m) => rebuildSingle(scene, m));
	geometryContext._b = new Set(composePbr._c.keys());
	scene._pbrGeomContext = geometryContext;
	scene._disposables.push(clearPbrPipelineCache);
	return {
		renderables,
		rebuildSingle,
		_w: lazyCapsWidening(scene, loadCaps, {
			_s: singleLightTypes.slice(),
			_m: needsMultiLightPath
		}, hasSomeShadows)
	};
}
function getPackedSingleLightType(lights, packedIndex) {
	let packed = 0;
	for (const light of lights) {
		if (!light._writeLightUbo) continue;
		if (packed === packedIndex) return light.lightType;
		packed++;
	}
	return "point";
}
async function importSingleLightWgsl(type) {
	if (type === "hemispheric") return import('./singlelight-hemispheric-wgsl-BTYJ5rV8.esm.js');
	if (type === "directional") return import('./singlelight-directional-wgsl-kCvnmnuH.esm.js');
	if (type === "spot") return import('./singlelight-spot-wgsl-EXHcLRZ-.esm.js');
	return import('./singlelight-point-wgsl-CLVbNwKl.esm.js');
}
/** @internal Write material properties into a pre-allocated Float32Array.
*  Core fields only; per-extension slices are contributed by registered
*  writers. Exported for the PBR geometry-renderer path. */
function _writeMaterialData(data, material, spec) {
	data[0] = material.environmentIntensity ?? 1;
	data[1] = material.directIntensity ?? 1;
	data[2] = material.reflectance ?? .04;
	data[3] = material.alpha ?? 1;
	const baseColorFactorOffset = spec._offsets.get("baseColorFactor");
	if (baseColorFactorOffset !== void 0) {
		const off = baseColorFactorOffset / 4;
		const factor = material.baseColorFactor;
		data[off] = factor ? factor[0] : 1;
		data[off + 1] = factor ? factor[1] : 1;
		data[off + 2] = factor ? factor[2] : 1;
		data[off + 3] = factor ? factor[3] : 1;
	}
	if (spec._offsets.has("metallicFactor")) {
		const off = spec._offsets.get("metallicFactor") / 4;
		data[off] = material.metallicFactor ?? 1;
		data[off + 1] = material.roughnessFactor ?? 1;
		data[off + 2] = material.normalTextureScale ?? 1;
		data[off + 3] = material.usePhysicalLightFalloff === false ? 0 : 1;
	}
	for (const ext of _getPbrExts().values()) if (ext.writeUbo) ext.writeUbo(data, material, spec._offsets);
}

export { _lazyPbrCaps, _writeMaterialData, buildPbrRenderables };
//# sourceMappingURL=pbr-renderable-Bc1h2bAU.esm.js.map
