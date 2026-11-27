import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { az as fgQuaternionFromAxisAngle } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/quaternion-from-axis-angle.ts
var quaternionFromAxisAngleDef = {
	type: FgBlockType.QuaternionFromAxisAngle,
	build: () => ({
		dataIn: [sockIn("a", FgType.Vector3), sockIn("b", FgType.Number)],
		dataOut: [sockOut("value", FgType.Quaternion)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		const b = getDataValue(ctx, env, block, "b");
		setDataValue(ctx, block, "value", fgQuaternionFromAxisAngle(a, b));
	}
};

export { quaternionFromAxisAngleDef };
//# sourceMappingURL=quaternion-from-axis-angle-ACa2LHvX.esm.js.map
