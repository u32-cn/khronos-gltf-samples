import { F as FgBlockType, b as activateSignal } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/control-flow/sequence.ts
var sequenceDef = {
	type: FgBlockType.Sequence,
	build: (config) => {
		const count = Math.max(1, config?.outputSignalCount ?? 1);
		const signalOut = [];
		for (let i = 0; i < count; i++) signalOut.push(sigOut(`out_${i}`));
		return {
			signalIn: [sigIn("in")],
			signalOut
		};
	},
	execute(block, ctx, env) {
		for (const sig of block.signalOut) activateSignal(ctx, env, block, sig.name);
	}
};

export { sequenceDef };
//# sourceMappingURL=sequence-B-hl8FV2.esm.js.map
