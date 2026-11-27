import { c as createMaterialView } from './material-view-Df2-_m3v.esm.js';

// src/material/standard/standard-flags.ts
var ESM_SHADOW_OUTPUT = 1 << 20;

// src/material/standard/esm-shadow-view.ts
/** Standard material view helper that writes ESM shadow color. */
var STANDARD_ESM_SHADOW_DEPTH_CODE = `let depthMetricSM=(input.clipPos.z+shadowParams.depthValues.x)/shadowParams.depthValues.y+shadowParams.biasAndScale.x;let depthSM=clamp(exp(-min(87.0,shadowParams.biasAndScale.z*depthMetricSM)),0.0,1.0);return vec4<f32>(depthSM,1.0,1.0,1.0);`;
function createStandardEsmShadowMaterialView(source, shadowParamsUBO) {
	const features = source._renderFeatures ?? { features: 0 };
	const view = createMaterialView(source, { features: features.features & -65537 | ESM_SHADOW_OUTPUT });
	Object.defineProperty(view, "_esmShadowParamsUBO", {
		value: shadowParamsUBO,
		enumerable: false
	});
	Object.defineProperty(view, "_esmShadowDepthCode", {
		value: STANDARD_ESM_SHADOW_DEPTH_CODE,
		enumerable: false
	});
	return view;
}

export { createStandardEsmShadowMaterialView };
//# sourceMappingURL=esm-shadow-view-D-9VwUj7.esm.js.map
