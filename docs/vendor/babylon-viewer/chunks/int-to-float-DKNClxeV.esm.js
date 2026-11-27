import { F as FgBlockType, h as getDataValue, s as setDataValue, k as isFgInt, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/conversion/int-to-float.ts
var intToFloatDef = {
	type: FgBlockType.IntToFloat,
	build: () => ({
		dataIn: [sockIn("a", FgType.Integer)],
		dataOut: [sockOut("value", FgType.Number)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		setDataValue(ctx, block, "value", isFgInt(a) ? a.value : a);
	}
};

export { intToFloatDef };
//# sourceMappingURL=int-to-float-DKNClxeV.esm.js.map
