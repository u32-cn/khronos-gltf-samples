import { F as FgBlockType, e as setExecVar, g as getExecVar, l as cancelPendingForBlock, s as setDataValue, h as getDataValue, b as activateSignal, m as addPending, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn, a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/control-flow/throttle.ts
var throttleDef = {
	type: FgBlockType.Throttle,
	build: () => ({
		dataIn: [sockIn("duration", FgType.Number, 0)],
		dataOut: [sockOut("lastRemainingTime", FgType.Number)],
		signalIn: [sigIn("in"), sigIn("reset")],
		signalOut: [sigOut("out"), sigOut("error")]
	}),
	updateOutputs(block, ctx) {
		setDataValue(ctx, block, "lastRemainingTime", getExecVar(ctx, block, "lastRemainingTime", NaN));
	},
	execute(block, ctx, env, incomingSignal) {
		if (incomingSignal === "reset") {
			cancelPendingForBlock(ctx, block);
			setExecVar(ctx, block, "cooldownMs", 0);
			setExecVar(ctx, block, "lastRemainingTime", NaN);
			setDataValue(ctx, block, "lastRemainingTime", NaN);
			return;
		}
		const duration = getDataValue(ctx, env, block, "duration");
		if (!isFinite(duration) || isNaN(duration) || duration <= 0) {
			activateSignal(ctx, env, block, "error");
			return;
		}
		const cooldown = getExecVar(ctx, block, "cooldownMs", 0);
		if (cooldown <= 0) {
			setExecVar(ctx, block, "cooldownMs", duration * 1e3);
			setExecVar(ctx, block, "lastRemainingTime", 0);
			setDataValue(ctx, block, "lastRemainingTime", 0);
			addPending(ctx, block);
			activateSignal(ctx, env, block, "out");
		} else {
			setExecVar(ctx, block, "lastRemainingTime", cooldown / 1e3);
			setDataValue(ctx, block, "lastRemainingTime", cooldown / 1e3);
		}
	},
	onTick(block, ctx, _env, deltaMs, task) {
		const remaining = getExecVar(ctx, block, "cooldownMs", 0) - deltaMs;
		if (remaining <= 0) {
			setExecVar(ctx, block, "cooldownMs", 0);
			task.done = true;
		} else setExecVar(ctx, block, "cooldownMs", remaining);
	},
	cancelPending(block, ctx) {
		setExecVar(ctx, block, "cooldownMs", 0);
	}
};

export { throttleDef };
//# sourceMappingURL=throttle-B4Is2Qfa.esm.js.map
