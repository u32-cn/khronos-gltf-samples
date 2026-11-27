import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { ap as fgExtractMatrix3D } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/extract-matrix3d.ts
var extractMatrix3DDef = {
	type: FgBlockType.ExtractMatrix3D,
	build: () => ({
		dataIn: [sockIn("input", FgType.Matrix3D)],
		dataOut: Array.from({ length: 9 }, (_, i) => sockOut(`output_${i}`, FgType.Number))
	}),
	updateOutputs(block, ctx, env) {
		const elems = fgExtractMatrix3D(getDataValue(ctx, env, block, "input"));
		for (let i = 0; i < 9; i++) setDataValue(ctx, block, `output_${i}`, elems[i]);
	}
};

export { extractMatrix3DDef };
//# sourceMappingURL=extract-matrix3d-9xso_IA3.esm.js.map
