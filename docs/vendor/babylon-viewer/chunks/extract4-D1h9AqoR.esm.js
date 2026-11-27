import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { ai as fgExtract4 } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/extract4.ts
var extract4Def = {
	type: FgBlockType.ExtractVector4,
	build: () => ({
		dataIn: [sockIn("a", FgType.Vector4)],
		dataOut: [
			sockOut("x", FgType.Number),
			sockOut("y", FgType.Number),
			sockOut("z", FgType.Number),
			sockOut("w", FgType.Number)
		]
	}),
	updateOutputs(block, ctx, env) {
		const [x, y, z, w] = fgExtract4(getDataValue(ctx, env, block, "a"));
		setDataValue(ctx, block, "x", x);
		setDataValue(ctx, block, "y", y);
		setDataValue(ctx, block, "z", z);
		setDataValue(ctx, block, "w", w);
	}
};

export { extract4Def };
//# sourceMappingURL=extract4-D1h9AqoR.esm.js.map
