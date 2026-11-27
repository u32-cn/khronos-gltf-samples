import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { ay as fgAngleBetween } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/angle-between.ts
var angleBetweenDef = {
	type: FgBlockType.AngleBetween,
	build: () => ({
		dataIn: [sockIn("a", FgType.Quaternion), sockIn("b", FgType.Quaternion)],
		dataOut: [sockOut("value", FgType.Number)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		const b = getDataValue(ctx, env, block, "b");
		setDataValue(ctx, block, "value", fgAngleBetween(a, b));
	}
};

export { angleBetweenDef };
//# sourceMappingURL=angle-between-a29WadOI.esm.js.map
