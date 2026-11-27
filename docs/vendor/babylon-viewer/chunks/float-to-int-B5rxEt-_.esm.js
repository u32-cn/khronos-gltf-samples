import { F as FgBlockType, h as getDataValue, s as setDataValue, f as fgInt, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/conversion/float-to-int.ts
var floatToIntDef = {
	type: FgBlockType.FloatToInt,
	build: () => ({
		dataIn: [sockIn("a", FgType.Number, 0)],
		dataOut: [sockOut("value", FgType.Integer)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		const mode = block.config?.roundingMode;
		setDataValue(ctx, block, "value", fgInt(mode === "floor" ? Math.floor(a) : mode === "ceil" ? Math.ceil(a) : mode === "round" ? Math.round(a) : Math.trunc(a)));
	}
};

export { floatToIntDef };
//# sourceMappingURL=float-to-int-B5rxEt-_.esm.js.map
