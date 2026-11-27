import { F as FgBlockType, h as getDataValue, b as activateSignal, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/control-flow/while-loop.ts
var MAX_ITERATIONS = 1e3;
var whileLoopDef = {
	type: FgBlockType.WhileLoop,
	build: () => ({
		dataIn: [sockIn("condition", FgType.Boolean, false)],
		signalIn: [sigIn("in")],
		signalOut: [sigOut("executionFlow"), sigOut("completed")]
	}),
	execute(block, ctx, env) {
		let condition = !!block.config?.doWhile || !!getDataValue(ctx, env, block, "condition");
		let i = 0;
		while (condition) {
			activateSignal(ctx, env, block, "executionFlow");
			if (++i >= MAX_ITERATIONS) break;
			condition = !!getDataValue(ctx, env, block, "condition");
		}
		activateSignal(ctx, env, block, "completed");
	}
};

export { whileLoopDef };
//# sourceMappingURL=while-loop-iPPH07fy.esm.js.map
