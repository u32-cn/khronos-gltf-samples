import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { k as fgExtract2 } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/extract2.ts
var extract2Def = {
	type: FgBlockType.ExtractVector2,
	build: () => ({
		dataIn: [sockIn("a", FgType.Vector2)],
		dataOut: [sockOut("x", FgType.Number), sockOut("y", FgType.Number)]
	}),
	updateOutputs(block, ctx, env) {
		const [x, y] = fgExtract2(getDataValue(ctx, env, block, "a"));
		setDataValue(ctx, block, "x", x);
		setDataValue(ctx, block, "y", y);
	}
};

export { extract2Def };
//# sourceMappingURL=extract2-R795N2Lg.esm.js.map
