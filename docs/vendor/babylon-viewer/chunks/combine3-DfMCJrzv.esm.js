import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { af as fgCombine3 } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/combine3.ts
var combine3Def = {
	type: FgBlockType.CombineVector3,
	build: () => ({
		dataIn: [
			sockIn("a", FgType.Number),
			sockIn("b", FgType.Number),
			sockIn("c", FgType.Number)
		],
		dataOut: [sockOut("value", FgType.Vector3)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		const b = getDataValue(ctx, env, block, "b");
		const c = getDataValue(ctx, env, block, "c");
		setDataValue(ctx, block, "value", fgCombine3(a, b, c));
	}
};

export { combine3Def };
//# sourceMappingURL=combine3-DfMCJrzv.esm.js.map
