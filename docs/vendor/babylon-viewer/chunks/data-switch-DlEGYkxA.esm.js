import { F as FgBlockType, h as getDataValue, k as isFgInt, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { b as sockIn, a as sockOut } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/data-switch.ts
var dataSwitchDef = {
	type: FgBlockType.DataSwitch,
	build: (config) => {
		const cases = config?.cases ?? [];
		const dataIn = [sockIn("case", FgType.Any), sockIn("default", FgType.Any)];
		for (const c of cases) dataIn.push(sockIn(`in_${c | 0}`, FgType.Any));
		return {
			dataIn,
			dataOut: [sockOut("value", FgType.Any)]
		};
	},
	updateOutputs(block, ctx, env) {
		const cases = block.config?.cases ?? [];
		const selector = getDataValue(ctx, env, block, "case");
		const key = isFgInt(selector) ? selector.value : selector;
		const socket = typeof key === "number" && cases.some((c) => (c | 0) === (key | 0)) ? `in_${key | 0}` : "default";
		setDataValue(ctx, block, "value", getDataValue(ctx, env, block, socket));
	}
};

export { dataSwitchDef };
//# sourceMappingURL=data-switch-DlEGYkxA.esm.js.map
