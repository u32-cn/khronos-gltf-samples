import { F as FgBlockType, s as setDataValue, h as getDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/conversion/boolean-to-float.ts
var booleanToFloatDef = {
	type: FgBlockType.BooleanToFloat,
	build: () => ({
		dataIn: [sockIn("a", FgType.Boolean, false)],
		dataOut: [sockOut("value", FgType.Number)]
	}),
	updateOutputs(block, ctx, env) {
		setDataValue(ctx, block, "value", getDataValue(ctx, env, block, "a") ? 1 : 0);
	}
};

export { booleanToFloatDef };
//# sourceMappingURL=boolean-to-float-CQQiRxN9.esm.js.map
