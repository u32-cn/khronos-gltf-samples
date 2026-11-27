import { a as FgEventType, F as FgBlockType, b as activateSignal, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, a as sockOut } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/events/scene-start.ts
var sceneStartDef = {
	type: FgBlockType.SceneStart,
	build: () => ({
		dataOut: [sockOut("event", FgType.Reference)],
		signalOut: [sigOut("out"), sigOut("done")],
		event: FgEventType.Start
	}),
	updateOutputs(block, ctx) {
		setDataValue(ctx, block, "event", "/extensions/KHR_interactivity/events/sceneReady");
	},
	execute(block, ctx, env) {
		this.updateOutputs(block, ctx, env);
		activateSignal(ctx, env, block, "done");
		activateSignal(ctx, env, block, "out");
	}
};

export { sceneStartDef };
//# sourceMappingURL=scene-start-MkvvGlLf.esm.js.map
