import { a as FgEventType, F as FgBlockType, g as getExecVar, s as setDataValue, f as fgInt, b as activateSignal, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, a as sockOut } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/events/on-select.ts
var onSelectDef = {
	type: FgBlockType.OnSelect,
	build: () => ({
		dataOut: [
			sockOut("selectedNodeIndex", FgType.Integer),
			sockOut("controllerIndex", FgType.Integer),
			sockOut("event", FgType.Reference)
		],
		signalOut: [sigOut("out"), sigOut("done")],
		event: FgEventType.Pointer
	}),
	execute(block, ctx, env) {
		const payload = getExecVar(ctx, block, "lastEvent", void 0);
		const target = block.config?.nodeIndex;
		if (!payload || payload.nodeIndex !== target) return;
		setDataValue(ctx, block, "selectedNodeIndex", fgInt(payload.nodeIndex ?? -1));
		setDataValue(ctx, block, "controllerIndex", fgInt(payload.controllerIndex ?? 0));
		setDataValue(ctx, block, "event", payload.event ?? "/extensions/KHR_interactivity/events/pointer");
		activateSignal(ctx, env, block, "done");
		activateSignal(ctx, env, block, "out");
	}
};

export { onSelectDef };
//# sourceMappingURL=on-select-CnGhjIOE.esm.js.map
