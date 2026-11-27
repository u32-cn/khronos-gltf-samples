import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { aj as fgRandom } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/random.ts
var randomDef = {
	type: FgBlockType.Random,
	build: () => ({
		dataIn: [sockIn("min", FgType.Number, 0), sockIn("max", FgType.Number, 1)],
		dataOut: [sockOut("value", FgType.Number)]
	}),
	updateOutputs(block, ctx, env) {
		const min = getDataValue(ctx, env, block, "min");
		const max = getDataValue(ctx, env, block, "max");
		setDataValue(ctx, block, "value", fgRandom(min, max));
	}
};

export { randomDef };
//# sourceMappingURL=random-D7InH0Pm.esm.js.map
