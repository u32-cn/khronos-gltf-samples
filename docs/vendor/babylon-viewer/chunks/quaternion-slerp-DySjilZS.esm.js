import { F as FgBlockType, s as setDataValue, h as getDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { aa as fgQuatSlerp } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/quaternion-slerp.ts
var mathSlerpDef = {
	type: FgBlockType.MathSlerp,
	build: () => ({
		dataIn: [
			sockIn("a", FgType.Quaternion),
			sockIn("b", FgType.Quaternion),
			sockIn("c", FgType.Number)
		],
		dataOut: [sockOut("value", FgType.Quaternion)]
	}),
	updateOutputs(block, ctx, env) {
		setDataValue(ctx, block, "value", fgQuatSlerp(getDataValue(ctx, env, block, "a"), getDataValue(ctx, env, block, "b"), getDataValue(ctx, env, block, "c")));
	}
};

export { mathSlerpDef };
//# sourceMappingURL=quaternion-slerp-DySjilZS.esm.js.map
