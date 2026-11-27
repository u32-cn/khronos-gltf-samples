import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { aA as fgAxisAngleFromQuaternion } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/axis-angle-from-quaternion.ts
var axisAngleFromQuaternionDef = {
	type: FgBlockType.AxisAngleFromQuaternion,
	build: () => ({
		dataIn: [sockIn("a", FgType.Quaternion)],
		dataOut: [
			sockOut("axis", FgType.Vector3),
			sockOut("angle", FgType.Number),
			sockOut("isValid", FgType.Boolean)
		]
	}),
	updateOutputs(block, ctx, env) {
		const { axis, angle, isValid } = fgAxisAngleFromQuaternion(getDataValue(ctx, env, block, "a"));
		setDataValue(ctx, block, "axis", axis);
		setDataValue(ctx, block, "angle", angle);
		setDataValue(ctx, block, "isValid", isValid);
	}
};

export { axisAngleFromQuaternionDef };
//# sourceMappingURL=axis-angle-from-quaternion-BfS2LKti.esm.js.map
