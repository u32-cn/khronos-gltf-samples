import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { ac as fgRgbToOkLCh } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/rgb-to-oklch.ts
var rgbToOkLChDef = {
	type: FgBlockType.RGBToOkLCh,
	build: () => ({
		dataIn: [
			sockIn("r", FgType.Number),
			sockIn("g", FgType.Number),
			sockIn("b", FgType.Number)
		],
		dataOut: [
			sockOut("l", FgType.Number),
			sockOut("c", FgType.Number),
			sockOut("h", FgType.Number)
		]
	}),
	updateOutputs(block, ctx, env) {
		const result = fgRgbToOkLCh(getDataValue(ctx, env, block, "r"), getDataValue(ctx, env, block, "g"), getDataValue(ctx, env, block, "b"));
		setDataValue(ctx, block, "l", result.l);
		setDataValue(ctx, block, "c", result.c);
		setDataValue(ctx, block, "h", result.h);
	}
};

export { rgbToOkLChDef };
//# sourceMappingURL=rgb-to-oklch-CEuJPw6D.esm.js.map
