import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { j as fgCombine2 } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/combine2.ts
var combine2Def = {
	type: FgBlockType.CombineVector2,
	build: () => ({
		dataIn: [sockIn("a", FgType.Number), sockIn("b", FgType.Number)],
		dataOut: [sockOut("value", FgType.Vector2)]
	}),
	updateOutputs(block, ctx, env) {
		const a = getDataValue(ctx, env, block, "a");
		const b = getDataValue(ctx, env, block, "b");
		setDataValue(ctx, block, "value", fgCombine2(a, b));
	}
};

export { combine2Def };
//# sourceMappingURL=combine2-BWHN0U4w.esm.js.map
