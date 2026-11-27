import { F as FgBlockType, h as getDataValue, q as queueFgEvent, p as pumpFgEvent, b as activateSignal, c as FgType, a as FgEventType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/events/send-custom-event.ts
var sendCustomEventDef = {
	type: FgBlockType.SendCustomEvent,
	build(config) {
		const valueNames = config?.valueNames ?? [];
		const valueTypes = config?.valueTypes ?? [];
		const valueDefaults = config?.valueDefaults ?? {};
		return {
			dataIn: valueNames.map((name, index) => sockIn(name, valueTypes[index] ?? FgType.Any, valueDefaults[name])),
			signalIn: [sigIn("in")],
			signalOut: [sigOut("out")]
		};
	},
	execute(block, ctx, env) {
		const eventId = block.config?.eventId ?? "";
		const valueNames = block.config?.valueNames ?? [];
		const values = {};
		for (const name of valueNames) values[name] = getDataValue(ctx, env, block, name);
		(block.config?.dispatchEventsSynchronously === false ? queueFgEvent : pumpFgEvent)(env.events, FgEventType.CustomEvent, {
			eventName: eventId,
			values
		});
		activateSignal(ctx, env, block, "out");
	}
};

export { sendCustomEventDef };
//# sourceMappingURL=send-custom-event-fMaly-t6.esm.js.map
