import { F as FgBlockType, g as getExecVar, s as setDataValue, b as activateSignal, a as FgEventType, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, a as sockOut } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/events/receive-custom-event.ts
var receiveCustomEventDef = {
	type: FgBlockType.ReceiveCustomEvent,
	build(config) {
		const valueNames = config?.valueNames ?? [];
		const valueTypes = config?.valueTypes ?? [];
		return {
			dataOut: [sockOut("event", FgType.Reference), ...valueNames.map((name, index) => sockOut(name, valueTypes[index] ?? FgType.Any))],
			signalOut: [sigOut("out"), sigOut("done")],
			event: FgEventType.CustomEvent
		};
	},
	execute(block, ctx, env) {
		const eventId = block.config?.eventId ?? "";
		const valueNames = block.config?.valueNames ?? [];
		const payload = getExecVar(ctx, block, "lastEvent", void 0);
		if (!payload || payload.eventName !== eventId) return;
		setDataValue(ctx, block, "event", payload.event ?? "");
		for (const name of valueNames) {
			const v = payload.values?.[name];
			if (v !== void 0) setDataValue(ctx, block, name, v);
		}
		activateSignal(ctx, env, block, "done");
		activateSignal(ctx, env, block, "out");
	}
};

export { receiveCustomEventDef };
//# sourceMappingURL=receive-custom-event-Dy-GwBOC.esm.js.map
