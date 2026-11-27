import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { am as fgCombineMatrix3D } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/combine-matrix3d.ts
var combineMatrix3DDef = {
	type: FgBlockType.CombineMatrix3D,
	build: () => ({
		dataIn: Array.from({ length: 9 }, (_, i) => sockIn(`input_${i}`, FgType.Number)),
		dataOut: [sockOut("value", FgType.Matrix3D)]
	}),
	updateOutputs(block, ctx, env) {
		const inputs = Array.from({ length: 9 }, (_, i) => {
			const v = getDataValue(ctx, env, block, `input_${i}`);
			return typeof v === "number" ? v : 0;
		});
		setDataValue(ctx, block, "value", fgCombineMatrix3D(inputs));
	}
};

export { combineMatrix3DDef };
//# sourceMappingURL=combine-matrix3d-BHftxur9.esm.js.map
