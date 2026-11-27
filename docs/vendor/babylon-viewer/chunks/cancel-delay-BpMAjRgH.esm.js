import { F as FgBlockType, h as getDataValue, k as isFgInt, b as activateSignal, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/control-flow/cancel-delay.ts
var cancelDelayDef = {
	type: FgBlockType.CancelDelay,
	build: () => ({
		dataIn: [sockIn("delayIndex", FgType.Integer)],
		signalIn: [sigIn("in")],
		signalOut: [sigOut("out")]
	}),
	execute(block, ctx, env) {
		const raw = getDataValue(ctx, env, block, "delayIndex");
		const idx = isFgInt(raw) ? raw.value : raw;
		if (typeof idx !== "number" || !Number.isInteger(idx) || idx < 0) {
			activateSignal(ctx, env, block, "out");
			return;
		}
		const key = `__delay_${idx}`;
		const task = ctx.executionVariables[key];
		if (task) {
			task.canceled = true;
			delete ctx.executionVariables[key];
		}
		activateSignal(ctx, env, block, "out");
	}
};

export { cancelDelayDef };
//# sourceMappingURL=cancel-delay-BpMAjRgH.esm.js.map
