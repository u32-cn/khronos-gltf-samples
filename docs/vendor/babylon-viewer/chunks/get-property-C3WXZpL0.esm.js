import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType, d as defaultForType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { r as resolveBlockAccessor, p as pointerTypesCompatible } from './pointer-template-BWOU9_Fu.esm.js';
import { g as getEditorProperty } from './editor-property-p8AiPRT4.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/data/get-property.ts
var getPropertyDef = {
	type: FgBlockType.GetProperty,
	build: (config) => ({
		dataIn: config?.editorPropertyAccess === true ? [sockIn("object", FgType.Any), sockIn("propertyName", FgType.String)] : (config?.pointerSegments ?? []).map((name) => sockIn(name, FgType.Any)),
		dataOut: [sockOut("value", config?.type ?? FgType.Any), sockOut("isValid", FgType.Boolean)]
	}),
	updateOutputs(block, ctx, env) {
		if (block.config?.editorPropertyAccess === true) {
			const result = getEditorProperty(getDataValue(ctx, env, block, "object"), getDataValue(ctx, env, block, "propertyName"));
			setDataValue(ctx, block, "value", result.value);
			setDataValue(ctx, block, "isValid", result.valid);
			return;
		}
		const accessor = resolveBlockAccessor(block, ctx, env);
		const valid = !!accessor && pointerTypesCompatible(block.config?.type, accessor.type);
		const type = block.config?.type ?? FgType.Any;
		const value = valid ? accessor.get() : defaultForType(type);
		setDataValue(ctx, block, "value", value);
		setDataValue(ctx, block, "isValid", valid);
	}
};

export { getPropertyDef };
//# sourceMappingURL=get-property-C3WXZpL0.esm.js.map
