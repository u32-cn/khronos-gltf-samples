import { al as PBR_HAS_EMISSIVE_COLOR, am as _registerPbrExt } from './index-1Hw1A2RQ.esm.js';

// src/material/pbr/fragments/emissive-fragment.ts
/**
* Create an emissive-color fragment.
* @param hasEmissiveTexture - Whether the material also has an emissive texture.
* @param emissiveUV - UV expression for emissiveTexture. This slot replaces the
* template's own emissive line, so it must sample where the template would have.
*/
function createEmissiveColorFragment(hasEmissiveTexture, emissiveUV = "input.uv") {
	return {
		_id: "emissive-color",
		_uboFields: [{
			_name: "emissiveColor",
			_type: "vec3<f32>"
		}, {
			_name: "_emissiveColorPad",
			_type: "f32"
		}],
		_fragmentSlots: { AT: hasEmissiveTexture ? `emissive=material.emissiveColor*textureSample(emissiveTexture,emissiveSampler,${emissiveUV}).rgb;` : `emissive=material.emissiveColor;` }
	};
}
/** Write the emissive-color material-UBO slice. */
function writeEmissiveUBO(data, material, offsets) {
	if (!material._emissiveColor || !offsets.has("emissiveColor")) return;
	const off = offsets.get("emissiveColor") / 4;
	data[off] = material._emissiveColor[0];
	data[off + 1] = material._emissiveColor[1];
	data[off + 2] = material._emissiveColor[2];
}
var pbrExt = {
	id: "emissive-color",
	phase: "fragment",
	detect(mat) {
		return {
			f: mat._emissiveColor ? PBR_HAS_EMISSIVE_COLOR : 0,
			f2: 0
		};
	},
	frag(ctx) {
		if (!(ctx._features & 2097152)) return null;
		const emissiveUV = ctx._features2 & 512 ? "emissiveUV" : (ctx._uv2Mask ?? 0) & 8 ? "input.uv2" : "input.uv";
		return createEmissiveColorFragment((ctx._features & 2) !== 0, emissiveUV);
	},
	writeUbo: writeEmissiveUBO
};

// src/material/pbr/set-emissive.ts
/** Set the linear-RGB emissive color on `mat` (values may exceed 1.0 for HDR emissive,
*  e.g. `KHR_materials_emissive_strength`). If the material also has an
*  `emissiveTexture`, this color multiplies the sampled texel. The array is stored by
*  reference and re-read on every UBO write, so animating it in place (index writes)
*  needs no further calls. Registers the emissive extension globally (idempotent).
*  Call before the scene is first built. */
function setPbrEmissive(mat, color) {
	mat._emissiveColor = color;
	_registerPbrExt(pbrExt);
}

export { setPbrEmissive };
//# sourceMappingURL=set-emissive-BE2GTbqR.esm.js.map
