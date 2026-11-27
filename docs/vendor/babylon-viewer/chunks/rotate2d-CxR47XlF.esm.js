import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { a7 as fgRotate2D } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/rotate2d.ts
var rotate2DDef = {
	type: FgBlockType.Rotate2D,
	build: () => ({
		dataIn: [sockIn("a", FgType.Vector2), sockIn("b", FgType.Number)],
		dataOut: [sockOut("value", FgType.Vector2)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		const b = getDataValue(ctx, env, block, "b");
		setDataValue(ctx, block, "value", fgRotate2D(a, b));
	}
};

export { rotate2DDef };
//# sourceMappingURL=rotate2d-CxR47XlF.esm.js.map
