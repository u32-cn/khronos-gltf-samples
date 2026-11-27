import { F as FgBlockType, s as setDataValue, h as getDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { aC as fgQuaternionFromUpForward } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/quaternion-from-up-forward.ts
var quaternionFromUpForwardDef = {
	type: FgBlockType.QuaternionFromUpForward,
	build: () => ({
		dataIn: [sockIn("a", FgType.Vector3), sockIn("b", FgType.Vector3)],
		dataOut: [sockOut("value", FgType.Quaternion)]
	}),
	updateOutputs(block, ctx, env) {
		setDataValue(ctx, block, "value", fgQuaternionFromUpForward(getDataValue(ctx, env, block, "a"), getDataValue(ctx, env, block, "b")));
	}
};

export { quaternionFromUpForwardDef };
//# sourceMappingURL=quaternion-from-up-forward-COQweMc1.esm.js.map
