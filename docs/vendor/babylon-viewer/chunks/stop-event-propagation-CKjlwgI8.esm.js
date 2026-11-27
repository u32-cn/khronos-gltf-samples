import { F as FgBlockType, h as getDataValue, i as stopFgEventPropagation, j as allowFgEventPropagation, b as activateSignal, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/events/stop-event-propagation.ts
var stopEventPropagationDef = {
	type: FgBlockType.StopEventPropagation,
	build: () => ({
		dataIn: [sockIn("event", FgType.Reference), sockIn("stopImmediate", FgType.Boolean, false)],
		signalIn: [sigIn("in")],
		signalOut: [sigOut("out")]
	}),
	execute(block, ctx, env) {
		const event = getDataValue(ctx, env, block, "event");
		if (typeof event === "string") stopFgEventPropagation(env.events, event, getDataValue(ctx, env, block, "stopImmediate") === true);
		allowFgEventPropagation(env.events, () => activateSignal(ctx, env, block, "out"));
	}
};

export { stopEventPropagationDef };
//# sourceMappingURL=stop-event-propagation-CKjlwgI8.esm.js.map
