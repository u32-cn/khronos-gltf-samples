import { F as FgBlockType, s as setDataValue, f as fgInt, h as getDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/conversion/boolean-to-int.ts
var booleanToIntDef = {
	type: FgBlockType.BooleanToInt,
	build: () => ({
		dataIn: [sockIn("a", FgType.Boolean, false)],
		dataOut: [sockOut("value", FgType.Integer)]
	}),
	updateOutputs(block, ctx, env) {
		setDataValue(ctx, block, "value", fgInt(getDataValue(ctx, env, block, "a") ? 1 : 0));
	}
};

export { booleanToIntDef };
//# sourceMappingURL=boolean-to-int-BiqOIDia.esm.js.map
