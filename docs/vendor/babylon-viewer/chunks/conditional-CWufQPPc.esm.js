import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/conditional.ts
var conditionalDef = {
	type: FgBlockType.Conditional,
	build: () => ({
		dataIn: [
			sockIn("condition", FgType.Boolean, false),
			sockIn("onTrue", FgType.Any),
			sockIn("onFalse", FgType.Any)
		],
		dataOut: [sockOut("value", FgType.Any)]
	}),
	updateOutputs(block, ctx, env) {
		const chosen = getDataValue(ctx, env, block, "condition") ? getDataValue(ctx, env, block, "onTrue") : getDataValue(ctx, env, block, "onFalse");
		setDataValue(ctx, block, "value", chosen);
	}
};

export { conditionalDef };
//# sourceMappingURL=conditional-CWufQPPc.esm.js.map
