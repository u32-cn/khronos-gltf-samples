import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { a8 as fgRotate3D } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/rotate3d.ts
var rotate3DDef = {
	type: FgBlockType.Rotate3D,
	build: () => ({
		dataIn: [sockIn("a", FgType.Vector3), sockIn("b", FgType.Quaternion)],
		dataOut: [sockOut("value", FgType.Vector3)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		const b = getDataValue(ctx, env, block, "b");
		setDataValue(ctx, block, "value", fgRotate3D(a, b));
	}
};

export { rotate3DDef };
//# sourceMappingURL=rotate3d-crG7DD36.esm.js.map
