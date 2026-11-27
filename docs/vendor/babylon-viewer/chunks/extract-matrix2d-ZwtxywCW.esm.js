import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { ao as fgExtractMatrix2D } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/extract-matrix2d.ts
var extractMatrix2DDef = {
	type: FgBlockType.ExtractMatrix2D,
	build: () => ({
		dataIn: [sockIn("input", FgType.Matrix2D)],
		dataOut: Array.from({ length: 4 }, (_, i) => sockOut(`output_${i}`, FgType.Number))
	}),
	updateOutputs(block, ctx, env) {
		const elems = fgExtractMatrix2D(getDataValue(ctx, env, block, "input"));
		for (let i = 0; i < 4; i++) setDataValue(ctx, block, `output_${i}`, elems[i]);
	}
};

export { extractMatrix2DDef };
//# sourceMappingURL=extract-matrix2d-ZwtxywCW.esm.js.map
