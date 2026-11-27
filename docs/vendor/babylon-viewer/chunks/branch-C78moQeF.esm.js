import { F as FgBlockType, h as getDataValue, b as activateSignal, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/control-flow/branch.ts
var branchDef = {
	type: FgBlockType.Branch,
	build: () => ({
		dataIn: [sockIn("condition", FgType.Boolean, false)],
		signalIn: [sigIn("in")],
		signalOut: [sigOut("onTrue"), sigOut("onFalse")]
	}),
	execute(block, ctx, env) {
		if (getDataValue(ctx, env, block, "condition")) activateSignal(ctx, env, block, "onTrue");
		else activateSignal(ctx, env, block, "onFalse");
	}
};

export { branchDef };
//# sourceMappingURL=branch-C78moQeF.esm.js.map
