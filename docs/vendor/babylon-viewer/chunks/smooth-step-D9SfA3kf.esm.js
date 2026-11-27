import { F as FgBlockType, s as setDataValue, h as getDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { ab as fgSmoothStep } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/smooth-step.ts
var smoothStepDef = {
	type: FgBlockType.SmoothStep,
	build: () => ({
		dataIn: [
			sockIn("a", FgType.Any),
			sockIn("b", FgType.Any),
			sockIn("c", FgType.Any)
		],
		dataOut: [sockOut("value", FgType.Any)]
	}),
	updateOutputs(block, ctx, env) {
		setDataValue(ctx, block, "value", fgSmoothStep(getDataValue(ctx, env, block, "a"), getDataValue(ctx, env, block, "b"), getDataValue(ctx, env, block, "c")));
	}
};

export { smoothStepDef };
//# sourceMappingURL=smooth-step-D9SfA3kf.esm.js.map
