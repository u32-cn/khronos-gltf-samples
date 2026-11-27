import { am as _registerPbrExt } from './index-1Hw1A2RQ.esm.js';

// src/material/pbr/fragments/alpha-test-fragment.ts
var pbrExt = {
	id: "alpha-test",
	phase: "fragment",
	detect(mat) {
		return (mat._alphaCutOff ?? 0) > 0 ? {
			f: 8,
			f2: 0
		} : {
			f: 0,
			f2: 0
		};
	},
	frag(ctx) {
		return ctx._features & 8 ? {
			_id: "alpha-test",
			_dependencies: ctx._pi ? [`plugin-${ctx._pi}`] : void 0,
			_uboFields: [{
				_name: "alphaCutOff",
				_type: "f32"
			}],
			_fragmentSlots: { AT: `if(alpha*material.materialAlpha<material.alphaCutOff){discard;}` }
		} : null;
	},
	writeUbo(data, mat, offsets) {
		const off = offsets.get("alphaCutOff");
		if (off !== void 0) data[off / 4] = mat._alphaCutOff ?? 0;
	}
};

// src/material/pbr/set-alpha-cutoff.ts
/** Enable alpha testing on `mat`: fragments whose base-color alpha (× material alpha) is
*  below `alphaCutOff` are discarded. Registers the alpha-test extension globally
*  (idempotent). Call before the scene is first built. */
function setPbrAlphaCutoff(mat, alphaCutOff) {
	mat._alphaCutOff = alphaCutOff;
	_registerPbrExt(pbrExt);
}

export { setPbrAlphaCutoff };
//# sourceMappingURL=set-alpha-cutoff-DUg6OZBa.esm.js.map
