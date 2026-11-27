import { F as FgBlockType, g as getExecVar, e as setExecVar, s as setDataValue, b as activateSignal, f as fgInt, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { s as sigIn, c as sigOut, a as sockOut } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/control-flow/wait-all.ts
function inputSignalCount(config) {
	const configured = config?.inputSignalCount;
	return typeof configured === "number" && Number.isFinite(configured) ? Math.max(1, Math.trunc(configured)) : 1;
}
var waitAllDef = {
	type: FgBlockType.WaitAll,
	build: (config) => {
		const n = inputSignalCount(config);
		const signalIn = [sigIn("reset")];
		for (let i = 0; i < n; i++) signalIn.push(sigIn(`in_${i}`));
		return {
			dataOut: [sockOut("remainingInputs", FgType.Integer)],
			signalIn,
			signalOut: [sigOut("out"), sigOut("completed")]
		};
	},
	updateOutputs(block, ctx) {
		const n = inputSignalCount(block.config);
		const state = getExecVar(ctx, block, "activationState", []);
		const remaining = state.length ? state.filter((v) => !v).length : n;
		setDataValue(ctx, block, "remainingInputs", fgInt(remaining));
	},
	execute(block, ctx, env, incomingSignal) {
		const n = inputSignalCount(block.config);
		let state = getExecVar(ctx, block, "activationState", []);
		if (!state.length) state = new Array(n).fill(false);
		if (incomingSignal === "reset") {
			state.fill(false);
			setExecVar(ctx, block, "activationState", state.slice());
			setDataValue(ctx, block, "remainingInputs", fgInt(n));
			return;
		}
		const idxStr = incomingSignal.replace(/^in_/, "");
		const idx = parseInt(idxStr, 10);
		if (!isNaN(idx) && idx >= 0 && idx < n) state[idx] = true;
		const remaining = state.filter((v) => !v).length;
		setDataValue(ctx, block, "remainingInputs", fgInt(remaining));
		setExecVar(ctx, block, "activationState", state.slice());
		if (remaining === 0) {
			state.fill(false);
			setExecVar(ctx, block, "activationState", state.slice());
			activateSignal(ctx, env, block, "completed");
		} else activateSignal(ctx, env, block, "out");
	}
};

export { waitAllDef };
//# sourceMappingURL=wait-all-BDipAPrR.esm.js.map
