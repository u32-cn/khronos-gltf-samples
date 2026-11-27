import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { ag as fgCombine4 } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/combine4.ts
var combine4Def = {
	type: FgBlockType.CombineVector4,
	build: () => ({
		dataIn: [
			sockIn("a", FgType.Number),
			sockIn("b", FgType.Number),
			sockIn("c", FgType.Number),
			sockIn("d", FgType.Number)
		],
		dataOut: [sockOut("value", FgType.Vector4)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		const b = getDataValue(ctx, env, block, "b");
		const c = getDataValue(ctx, env, block, "c");
		const d = getDataValue(ctx, env, block, "d");
		setDataValue(ctx, block, "value", fgCombine4(a, b, c, d));
	}
};

export { combine4Def };
//# sourceMappingURL=combine4-BsRkfYyM.esm.js.map
