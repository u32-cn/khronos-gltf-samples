import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { an as fgCombineMatrix } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/combine-matrix.ts
var combineMatrixDef = {
	type: FgBlockType.CombineMatrix,
	build: () => ({
		dataIn: Array.from({ length: 16 }, (_, i) => sockIn(`input_${i}`, FgType.Number)),
		dataOut: [sockOut("value", FgType.Matrix)]
	}),
	updateOutputs(block, ctx, env) {
		const inputs = Array.from({ length: 16 }, (_, i) => {
			const v = getDataValue(ctx, env, block, `input_${i}`);
			return typeof v === "number" ? v : 0;
		});
		setDataValue(ctx, block, "value", fgCombineMatrix(inputs));
	}
};

export { combineMatrixDef };
//# sourceMappingURL=combine-matrix-BsWgfweK.esm.js.map
