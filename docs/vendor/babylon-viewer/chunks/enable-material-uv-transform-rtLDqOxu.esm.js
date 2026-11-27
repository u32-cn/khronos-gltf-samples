import { am as _registerPbrExt } from './index-1Hw1A2RQ.esm.js';

// src/material/pbr/fragments/uv-transform-fragment.ts
var PBR2_OCCL_UV_SPLIT = 1 << 28;
function writeOne(data, offsets, texName, tex) {
	const mOff = offsets.get(`${texName}UVm`);
	const tOff = offsets.get(`${texName}UVt`);
	if (mOff === void 0 || tOff === void 0) return;
	const mi = mOff / 4;
	const ti = tOff / 4;
	const sx = tex?.uScale ?? 1;
	const sy = tex?.vScale ?? 1;
	const ang = tex?.uAng ?? 0;
	const ox = tex?.uOffset ?? 0;
	const oy = tex?.vOffset ?? 0;
	if (ang === 0) {
		data[mi] = sx;
		data[mi + 1] = 0;
		data[mi + 2] = 0;
		data[mi + 3] = sy;
	} else {
		const c = Math.cos(ang);
		const s = Math.sin(ang);
		data[mi] = c * sx;
		data[mi + 1] = s * sy;
		data[mi + 2] = -s * sx;
		data[mi + 3] = c * sy;
	}
	data[ti] = ox;
	data[ti + 1] = oy;
	data[ti + 2] = 0;
	data[ti + 3] = 0;
}
var pbrExt = {
	id: "uv-transform",
	phase: "fragment",
	detect(mat) {
		const m = mat;
		const split = !!m.occlusionTexture && !m.occlusionTexCoord;
		return {
			f: 0,
			f2: (m._hasUvTx ? 512 : 0) | (split ? PBR2_OCCL_UV_SPLIT : 0)
		};
	},
	writeUbo(data, material, offsets) {
		const m = material;
		writeOne(data, offsets, "baseColor", m.baseColorTexture);
		writeOne(data, offsets, "normal", m.normalTexture);
		writeOne(data, offsets, "orm", m.ormTexture);
		writeOne(data, offsets, "emissive", m.emissiveTexture);
		writeOne(data, offsets, "specGloss", m.specGlossTexture);
		writeOne(data, offsets, "occl", m.occlusionTexture);
	}
};

// src/material/pbr/enable-material-uv-transform.ts
/** Opt a PBR material into the per-texture UV transform machinery ahead of need.
*
*  Call this before the first build for hand-created materials that use or animate
*  `uScale`/`vScale`/`uAng`/`uOffset`/`vOffset`. The values are read from each texture's
*  own fields at UBO-write time, so this only has to be called once per material —
*  animating those texture fields afterwards needs no further calls, just pair later
*  mutations with `markMaterialUboDirty`. glTF materials are enabled automatically by the
*  loader. Registers the uv-transform extension globally (idempotent).
*
*  Returns `true` when the material has not been built yet, so the flag simply rides the first
*  build. Returns `false` when the material's feature set was already compiled: the flag is set,
*  but applying it needs `rebuildMaterial(scene, material)` — the designed path for post-build
*  feature changes — or nothing visible happens. */
function enableMaterialUvTransform(material) {
	material._hasUvTx = true;
	_registerPbrExt(pbrExt);
	return material._renderFeatures === void 0;
}

export { enableMaterialUvTransform };
//# sourceMappingURL=enable-material-uv-transform-rtLDqOxu.esm.js.map
