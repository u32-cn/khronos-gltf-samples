import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { ad as fgRgbFromOkLCh } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/rgb-from-oklch.ts
var rgbFromOkLChDef = {
	type: FgBlockType.RGBFromOkLCh,
	build: () => ({
		dataIn: [
			sockIn("l", FgType.Number),
			sockIn("c", FgType.Number),
			sockIn("h", FgType.Number)
		],
		dataOut: [
			sockOut("r", FgType.Number),
			sockOut("g", FgType.Number),
			sockOut("b", FgType.Number)
		]
	}),
	updateOutputs(block, ctx, env) {
		const result = fgRgbFromOkLCh(getDataValue(ctx, env, block, "l"), getDataValue(ctx, env, block, "c"), getDataValue(ctx, env, block, "h"));
		setDataValue(ctx, block, "r", result.r);
		setDataValue(ctx, block, "g", result.g);
		setDataValue(ctx, block, "b", result.b);
	}
};

export { rgbFromOkLChDef };
//# sourceMappingURL=rgb-from-oklch-Bg1vtJxO.esm.js.map
