import { F as FgBlockType, h as getDataValue, k as isFgInt, b as activateSignal, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/control-flow/switch.ts
var switchDef = {
	type: FgBlockType.Switch,
	build: (config) => {
		const cases = config?.cases ?? [];
		const signalOut = [sigOut("default")];
		for (const c of cases) signalOut.push(sigOut(`out_${c | 0}`));
		return {
			dataIn: [sockIn("case", FgType.Any)],
			signalIn: [sigIn("in")],
			signalOut
		};
	},
	execute(block, ctx, env) {
		const cases = block.config?.cases ?? [];
		const raw = getDataValue(ctx, env, block, "case");
		const key = isFgInt(raw) ? raw.value : typeof raw === "number" && Number.isInteger(raw) ? raw : void 0;
		const matched = key !== void 0 && cases.some((c) => (c | 0) === key);
		activateSignal(ctx, env, block, matched ? `out_${key}` : "default");
	}
};

export { switchDef };
//# sourceMappingURL=switch-trqGxFBA.esm.js.map
