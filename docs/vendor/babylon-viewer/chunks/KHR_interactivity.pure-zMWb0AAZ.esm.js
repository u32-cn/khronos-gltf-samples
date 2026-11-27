import { L as Logger, u as Matrix, V as Vector2, h as Vector3, b8 as Vector4, Q as Quaternion, j as Color3, aO as Color4, _ as __runInitializers, br as RandomGUID, O as Observable, d as __esDecorate, s as serialize, cK as IsNavigatorAvailable, ba as PointerEventTypes, cn as KeyboardEventTypes, aD as Tools, A as AbstractEngine, c6 as registeredGLTFExtensions, i as TmpVectors, C as Constants } from './index-YUUNvd9r.esm.js';
import { F as FlowGraphInteger, G as GetPathToObjectConverter, A as AddObjectAccessorToKey } from './objectModelMapping-Cebpxk0j.esm.js';
import { b as FlowGraphMatrix2D, F as FlowGraphMatrix3D, g as getRichTypeByFlowGraphType, q as getMappingForDeclaration, r as getNoOpMappingForDeclaration, P as ParseDebugLogTemplate, H as HasDefaultInteractivityFlowInput, N as NormalizeInteractivityEventDataConfiguration } from './declarationMapper-CAhxt6ij.esm.js';

const _DefaultEventDataParseCounts = new WeakMap();
/** @internal */
function _GetDefaultEventDataParseCount(value) {
    return value !== null && typeof value === "object" ? (_DefaultEventDataParseCounts.get(value) ?? 0) : 0;
}
function IsVectorClassName(className) {
    return (className === "Vector2" /* FlowGraphTypes.Vector2 */ ||
        className === "Vector3" /* FlowGraphTypes.Vector3 */ ||
        className === "Vector4" /* FlowGraphTypes.Vector4 */ ||
        className === "Quaternion" /* FlowGraphTypes.Quaternion */ ||
        className === "Color3" /* FlowGraphTypes.Color3 */ ||
        className === "Color4" /* FlowGraphTypes.Color4 */);
}
function IsMatrixClassName(className) {
    return className === "Matrix" /* FlowGraphTypes.Matrix */ || className === "Matrix2D" /* FlowGraphTypes.Matrix2D */ || className === "Matrix3D" /* FlowGraphTypes.Matrix3D */;
}
function IsAnimationGroupClassName(className) {
    return className === "AnimationGroup";
}
function IsSerializableObjectReference(value) {
    return !!value && typeof value.getClassName === "function" && !!(value.id || value.name);
}
function SerializeObjectReference(value) {
    return {
        id: value.id,
        name: value.name,
        className: value.getClassName(),
        uniqueId: value.uniqueId,
    };
}
/**
 * Checks whether a value is a serialized scene node reference (`{ id, name, className, uniqueId }`)
 * that was not resolved yet.
 * @param value the value to check
 * @returns true if the value is a serialized node reference
 * @internal
 */
function _IsSerializedNodeReference(value) {
    return !!value && typeof value === "object" && typeof value.className === "string" && !!(value.id || value.name) && value.value === undefined;
}
/**
 * Resolves a serialized node reference (`{ id, name, className, uniqueId }`) to an actual scene node.
 * Matching prefers `id` (falling back to `name`), then narrows by class name, then by `uniqueId`.
 * Because `uniqueId` is reassigned every time a scene is built, it is only used as a tie-breaker so
 * that references still resolve after a scene is reloaded (e.g. an editor preview).
 * @param serializedReference the serialized reference to resolve
 * @param scene the scene to resolve the reference against
 * @returns the matching node, or undefined when none is found
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function GetSceneNodeFromSerializedReference(serializedReference, scene) {
    if (!serializedReference || (!serializedReference.id && !serializedReference.name)) {
        return undefined;
    }
    const nodes = scene.getNodes().filter((node) => (serializedReference.id ? node.id === serializedReference.id : node.name === serializedReference.name));
    if (nodes.length === 0) {
        return undefined;
    }
    const className = serializedReference.type ?? serializedReference.className;
    const classMatches = className ? nodes.filter((node) => node.getClassName() === className) : [];
    const candidates = classMatches.length > 0 ? classMatches : nodes;
    return (serializedReference.uniqueId ? candidates.find((node) => node.uniqueId === serializedReference.uniqueId) : undefined) ?? candidates[0];
}
function ParseVector(className, value, flipHandedness = false) {
    if (className === "Vector2" /* FlowGraphTypes.Vector2 */) {
        return Vector2.FromArray(value);
    }
    else if (className === "Vector3" /* FlowGraphTypes.Vector3 */) {
        if (flipHandedness) {
            value[2] *= -1;
        }
        return Vector3.FromArray(value);
    }
    else if (className === "Vector4" /* FlowGraphTypes.Vector4 */) {
        return Vector4.FromArray(value);
    }
    else if (className === "Quaternion" /* FlowGraphTypes.Quaternion */) {
        if (flipHandedness) {
            value[2] *= -1;
            value[3] *= -1;
        }
        return Quaternion.FromArray(value);
    }
    else if (className === "Color3" /* FlowGraphTypes.Color3 */) {
        return new Color3(value[0], value[1], value[2]);
    }
    else if (className === "Color4" /* FlowGraphTypes.Color4 */) {
        return new Color4(value[0], value[1], value[2], value[3]);
    }
    else {
        throw new Error(`Unknown vector class name ${className}`);
    }
}
/**
 * The default function that serializes values in a context object to a serialization object
 * @param key the key where the value should be stored in the serialization object
 * @param value the value to store
 * @param serializationObject the object where the value will be stored
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function defaultValueSerializationFunction(key, value, serializationObject) {
    const className = value?.getClassName?.() ?? "";
    if (IsVectorClassName(className) || IsMatrixClassName(className)) {
        serializationObject[key] = {
            value: value.asArray(),
            className,
        };
    }
    else if (className === "FlowGraphInteger" /* FlowGraphTypes.Integer */) {
        serializationObject[key] = {
            value: value.value,
            className,
        };
    }
    else {
        if (className && (value.id || value.name)) {
            serializationObject[key] = SerializeObjectReference(value);
        }
        else if (Array.isArray(value) && value.length > 0 && value.every((entry) => IsSerializableObjectReference(entry) || _IsSerializedNodeReference(entry))) {
            // Live nodes are converted to references; entries that are still unresolved references are kept as they are.
            serializationObject[key] = value.map((entry) => (IsSerializableObjectReference(entry) ? SerializeObjectReference(entry) : { ...entry }));
        }
        else {
            if (typeof value !== "object" || value === null) {
                serializationObject[key] = value;
            }
            else {
                // Skip known non-serializable keys immediately to avoid
                // expensive JSON.stringify attempts on large object trees
                // (e.g. pathConverter holds the entire glTF parse tree).
                if (key === "pathConverter") {
                    return;
                }
                // Quick check: if any own property is a function, the object
                // is not JSON-safe and stringify would be wasteful.
                const hasFunction = Object.values(value).some((v) => typeof v === "function");
                if (hasFunction) {
                    return;
                }
                // Plain object (e.g. parsed event config) — store it if JSON-safe.
                try {
                    serializationObject[key] = JSON.parse(JSON.stringify(value));
                }
                catch {
                    Logger.Warn(`FlowGraph serialization: value for key "${key}" is not JSON-serializable and was skipped.`);
                }
            }
        }
    }
}
/**
 * The default function that parses values stored in a serialization object
 * @param key the key to the value that will be parsed
 * @param serializationObject the object that will be parsed
 * @param assetsContainer the assets container that will be used to find the objects
 * @param scene the scene used to resolve node and animation group references
 * @returns the parsed value, with serialized Babylon types and scene references restored
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function defaultValueParseFunction(key, serializationObject, assetsContainer, scene) {
    const intermediateValue = serializationObject[key];
    let finalValue;
    const className = intermediateValue?.type ?? intermediateValue?.className;
    const sceneNode = GetSceneNodeFromSerializedReference(intermediateValue, scene);
    if (sceneNode) {
        finalValue = sceneNode;
    }
    else if (IsVectorClassName(className)) {
        finalValue = ParseVector(className, intermediateValue.value);
    }
    else if (IsAnimationGroupClassName(className)) {
        // do not use the scene.getAnimationGroupByName because it is possible that two AGs will have the same name
        const ags = scene.animationGroups.filter((ag) => ag.name === intermediateValue.name);
        // uniqueId changes on each load. this is used for the glTF loader, that uses serialization after the scene was loaded.
        finalValue = ags.length === 1 ? ags[0] : ags.find((ag) => ag.uniqueId === intermediateValue.uniqueId);
    }
    else if (className === "Matrix" /* FlowGraphTypes.Matrix */) {
        finalValue = Matrix.FromArray(intermediateValue.value);
    }
    else if (className === "Matrix2D" /* FlowGraphTypes.Matrix2D */) {
        finalValue = new FlowGraphMatrix2D(intermediateValue.value);
    }
    else if (className === "Matrix3D" /* FlowGraphTypes.Matrix3D */) {
        finalValue = new FlowGraphMatrix3D(intermediateValue.value);
    }
    else if (className === "FlowGraphInteger" /* FlowGraphTypes.Integer */) {
        finalValue = FlowGraphInteger.FromValue(intermediateValue.value);
    }
    else if (className === "number" /* FlowGraphTypes.Number */ || className === "string" /* FlowGraphTypes.String */ || className === "boolean" /* FlowGraphTypes.Boolean */) {
        finalValue = intermediateValue.value[0];
    }
    else if (key === "eventData" && intermediateValue !== null && typeof intermediateValue === "object") {
        _DefaultEventDataParseCounts.set(intermediateValue, _GetDefaultEventDataParseCount(intermediateValue) + 1);
        finalValue = intermediateValue;
    }
    else if (intermediateValue && intermediateValue.value !== undefined) {
        finalValue = intermediateValue.value;
    }
    else if (Array.isArray(intermediateValue) && intermediateValue.length > 0 && intermediateValue.every(_IsSerializedNodeReference)) {
        // An array of node references. Unresolved entries are kept so they can be re-resolved when the scene changes.
        finalValue = intermediateValue.map((reference) => GetSceneNodeFromSerializedReference(reference, scene) ?? reference);
    }
    else {
        finalValue = intermediateValue;
    }
    return finalValue;
}
/**
 * Given a name of a flow graph block class, return if this
 * class needs to be created with a path converter. Used in
 * parsing.
 * @param className the name of the flow graph block class
 * @returns a boolean indicating if the class needs a path converter
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function needsPathConverter(className) {
    // I am not using the ClassName property here because it was causing a circular dependency
    return className === "FlowGraphJsonPointerParserBlock" /* FlowGraphBlockNames.JsonPointerParser */;
}

/**
 * The type of the assets that flow graph supports
 */
var FlowGraphAssetType;
(function (FlowGraphAssetType) {
    FlowGraphAssetType["Animation"] = "Animation";
    FlowGraphAssetType["AnimationGroup"] = "AnimationGroup";
    FlowGraphAssetType["Mesh"] = "Mesh";
    FlowGraphAssetType["Material"] = "Material";
    FlowGraphAssetType["Camera"] = "Camera";
    FlowGraphAssetType["Light"] = "Light";
    // Further asset types will be added here when needed.
})(FlowGraphAssetType || (FlowGraphAssetType = {}));
/**
 * Returns the asset with the given index and type from the assets context.
 * @param assetsContext The assets context to get the asset from
 * @param type The type of the asset
 * @param index The index of the asset
 * @param useIndexAsUniqueId If set to true, instead of the index in the array it will search for the unique id of the asset.
 * @returns The asset or null if not found
 */
function GetFlowGraphAssetWithType(assetsContext, type, index, useIndexAsUniqueId) {
    switch (type) {
        case "Animation" /* FlowGraphAssetType.Animation */:
            return useIndexAsUniqueId
                ? (assetsContext.animations.find((a) => a.uniqueId === index) ?? null)
                : (assetsContext.animations[index] ?? null);
        case "AnimationGroup" /* FlowGraphAssetType.AnimationGroup */:
            return useIndexAsUniqueId
                ? (assetsContext.animationGroups.find((a) => a.uniqueId === index) ?? null)
                : (assetsContext.animationGroups[index] ?? null);
        case "Mesh" /* FlowGraphAssetType.Mesh */:
            return useIndexAsUniqueId
                ? (assetsContext.meshes.find((a) => a.uniqueId === index) ?? null)
                : (assetsContext.meshes[index] ?? null);
        case "Material" /* FlowGraphAssetType.Material */:
            return useIndexAsUniqueId
                ? (assetsContext.materials.find((a) => a.uniqueId === index) ?? null)
                : (assetsContext.materials[index] ?? null);
        case "Camera" /* FlowGraphAssetType.Camera */:
            return useIndexAsUniqueId
                ? (assetsContext.cameras.find((a) => a.uniqueId === index) ?? null)
                : (assetsContext.cameras[index] ?? null);
        case "Light" /* FlowGraphAssetType.Light */:
            return useIndexAsUniqueId
                ? (assetsContext.lights.find((a) => a.uniqueId === index) ?? null)
                : (assetsContext.lights[index] ?? null);
        default:
            return null;
    }
}

var FlowGraphAction;
(function (FlowGraphAction) {
    FlowGraphAction["ExecuteBlock"] = "ExecuteBlock";
    FlowGraphAction["ExecuteEvent"] = "ExecuteEvent";
    FlowGraphAction["TriggerConnection"] = "TriggerConnection";
    FlowGraphAction["ContextVariableSet"] = "ContextVariableSet";
    FlowGraphAction["GlobalVariableSet"] = "GlobalVariableSet";
    FlowGraphAction["GlobalVariableDelete"] = "GlobalVariableDelete";
    FlowGraphAction["GlobalVariableGet"] = "GlobalVariableGet";
    FlowGraphAction["AddConnection"] = "AddConnection";
    FlowGraphAction["GetConnectionValue"] = "GetConnectionValue";
    FlowGraphAction["SetConnectionValue"] = "SetConnectionValue";
    FlowGraphAction["ActivateSignal"] = "ActivateSignal";
    FlowGraphAction["ContextVariableGet"] = "ContextVariableGet";
})(FlowGraphAction || (FlowGraphAction = {}));
/**
 * This class will be responsible of logging the flow graph activity.
 * Note that using this class might reduce performance, as it will log every action, according to the configuration.
 * It attaches to a flow graph and uses meta-programming to replace the methods of the flow graph to add logging abilities.
 */
class FlowGraphLogger {
    constructor() {
        /**
         * Whether to log to the console.
         */
        this.logToConsole = false;
        /**
         * The log cache of the flow graph.
         * Each item is a logged item, in order of execution.
         */
        this.log = [];
    }
    addLogItem(item) {
        if (!item.time) {
            item.time = Date.now();
        }
        this.log.push(item);
        if (this.logToConsole) {
            const value = item.payload?.value;
            if (typeof value === "object" && value.getClassName) {
                Logger.Log(`[FGLog] ${item.className}:${item.uniqueId.split("-")[0]} ${item.action} - ${JSON.stringify(value.getClassName())}: ${value.toString()}`);
            }
            else {
                Logger.Log(`[FGLog] ${item.className}:${item.uniqueId.split("-")[0]} ${item.action} - ${JSON.stringify(item.payload)}`);
            }
        }
    }
    getItemsOfType(action) {
        return this.log.filter((i) => i.action === action);
    }
}

/**
 * The context represents the current state and execution of the flow graph.
 * It contains both user-defined variables, which are derived from
 * a more general variable definition, and execution variables that
 * are set by the blocks.
 */
let FlowGraphContext = (() => {
    var _a;
    let _uniqueId_decorators;
    let _uniqueId_initializers = [];
    let _uniqueId_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    return _a = class FlowGraphContext {
            /**
             * Enable logging on this context
             */
            get enableLogging() {
                return this._enableLogging;
            }
            set enableLogging(value) {
                if (this._enableLogging === value) {
                    return;
                }
                this._enableLogging = value;
                if (this._enableLogging) {
                    this.logger = new FlowGraphLogger();
                    this.logger.logToConsole = true;
                }
                else {
                    this.logger = null;
                }
            }
            constructor(params) {
                /**
                 * A randomly generated GUID for each context.
                 */
                this.uniqueId = __runInitializers(this, _uniqueId_initializers, RandomGUID());
                /**
                 * An optional user-facing name for the context.
                 * Defaults to an empty string; the editor may assign a label like "Context 0".
                 */
                this.name = (__runInitializers(this, _uniqueId_extraInitializers), __runInitializers(this, _name_initializers, ""));
                /**
                 * These are the variables defined by a user.
                 */
                this._userVariables = (__runInitializers(this, _name_extraInitializers), {});
                /**
                 * Optional type annotations for user variables.
                 * Keys are variable names; values are type name strings (e.g. "number", "Vector3", "Mesh").
                 * This map is maintained by the editor and persisted through serialization so
                 * that a variable's declared type survives even when its value is undefined.
                 */
                this._variableTypes = {};
                /**
                 * These are the variables set by the blocks.
                 */
                this._executionVariables = {};
                /**
                 * A context-specific global variables, available to all blocks in the context.
                 */
                this._globalContextVariables = {};
                /**
                 * These are the values for the data connection points
                 */
                this._connectionValues = {};
                /**
                 * These are blocks that have currently pending tasks/listeners that need to be cleaned up.
                 */
                this._pendingBlocks = [];
                /**
                 * A monotonically increasing ID for each execution.
                 * Incremented for every block executed.
                 */
                this._executionId = 0;
                /**
                 * Observable that is triggered when a node is executed.
                 */
                this.onNodeExecutedObservable = new Observable();
                /**
                 * Observable triggered when a breakpoint is hit.
                 * Observers receive the pending activation (block, context, signal) that was paused.
                 */
                this.onBreakpointHitObservable = new Observable();
                /**
                 * A predicate called before each execution block runs.
                 * If it returns true, execution is paused before the block and a
                 * pending activation is stored, which can be resumed via
                 * {@link continueExecution} or {@link stepExecution}.
                 *
                 * Set to `null` to disable breakpoint checking.
                 */
                this.breakpointPredicate = null;
                /**
                 * The activation that is currently paused due to a breakpoint hit.
                 * `null` when execution is not paused on a breakpoint.
                 */
                this._pendingActivation = null;
                /**
                 * When true, the next activation will pause regardless of the breakpoint predicate.
                 * Set by {@link stepExecution}.
                 */
                this._stepMode = false;
                /**
                 * When set, the breakpoint check is skipped for this specific block uniqueId
                 * on the very next call to {@link _shouldBreak}. Used by continue/step to avoid
                 * immediately re-hitting the breakpoint on the block being resumed.
                 */
                this._skipBreakpointForBlockId = null;
                /**
                 * Whether to treat data as right-handed.
                 * This is used when serializing data from a right-handed system, while running the context in a left-handed system, for example in glTF parsing.
                 * Default is false.
                 */
                this.treatDataAsRightHanded = false;
                this._enableLogging = false;
                this._configuration = params;
                this.assetsContext = params.assetsContext ?? params.scene;
            }
            /**
             * Check if a user-defined variable is defined.
             * @param name the name of the variable
             * @returns true if the variable is defined
             */
            hasVariable(name) {
                return name in this._userVariables;
            }
            /**
             * Set a user-defined variable.
             * @param name the name of the variable
             * @param value the value of the variable
             */
            setVariable(name, value) {
                this._userVariables[name] = value;
                this.logger?.addLogItem({
                    time: Date.now(),
                    className: this.getClassName(),
                    uniqueId: this.uniqueId,
                    action: "ContextVariableSet" /* FlowGraphAction.ContextVariableSet */,
                    payload: {
                        name,
                        value,
                    },
                });
            }
            /**
             * Get an assets from the assets context based on its type and index in the array
             * @param type The type of the asset
             * @param index The index of the asset
             * @returns The asset or null if not found
             */
            getAsset(type, index) {
                return GetFlowGraphAssetWithType(this.assetsContext, type, index);
            }
            /**
             * Get a user-defined variable.
             * @param name the name of the variable
             * @returns the value of the variable
             */
            getVariable(name) {
                this.logger?.addLogItem({
                    time: Date.now(),
                    className: this.getClassName(),
                    uniqueId: this.uniqueId,
                    action: "ContextVariableGet" /* FlowGraphAction.ContextVariableGet */,
                    payload: {
                        name,
                        value: this._userVariables[name],
                    },
                });
                return this._userVariables[name];
            }
            /**
             * Gets all user variables map
             */
            get userVariables() {
                return this._userVariables;
            }
            /**
             * Set the declared type annotation for a user variable.
             * @param name - the variable name
             * @param typeName - the type name string (e.g. "number", "Vector3", "Mesh")
             */
            setVariableType(name, typeName) {
                this._variableTypes[name] = typeName;
            }
            /**
             * Get the declared type annotation for a user variable.
             * @param name - the variable name
             * @returns the type name string, or undefined if no type was declared
             */
            getVariableType(name) {
                return this._variableTypes[name];
            }
            /**
             * Gets all variable type annotations.
             */
            get variableTypes() {
                return this._variableTypes;
            }
            /**
             * Get the scene that the context belongs to.
             * @returns the scene
             */
            getScene() {
                return this._configuration.scene;
            }
            /**
             * Encodes an event source key as the opaque reference exposed by event blocks on their `event`
             * output. Delegates to the {@link IFlowGraphHostResolver} configured on the coordinator, so the
             * reference format is owned by the environment hosting the graph.
             * @param key the event source key (e.g. `"sceneReady"`, `"sceneTick"`, or a custom event id)
             * @returns the event reference
             */
            getEventReference(key) {
                return this._configuration.coordinator._getEventReference(key);
            }
            /**
             * Decodes the array index denoted by a reference. Returns `undefined` when no host resolver is
             * configured or the host does not recognise the value as an indexed reference.
             * @param reference the reference to decode
             * @param collection optional host collection the reference must address
             * @returns the index the reference denotes, or `undefined` when it does not denote one
             */
            decodeIndexReference(reference, collection) {
                return this._configuration.coordinator.config.hostResolver?.decodeIndexReference?.(reference, collection);
            }
            /**
             * Maps a runtime object to the reference the host addresses it by. Returns `undefined` when no
             * host resolver is configured or the host cannot address the object.
             * @param object the runtime object to address
             * @param hint optional disambiguation hint telling the host which kind of reference is wanted
             * @returns the reference for the object, or `undefined` when it cannot be addressed
             */
            getObjectReference(object, hint) {
                return this._configuration.coordinator.config.hostResolver?.getObjectReference?.(object, hint);
            }
            _getUniqueIdPrefixedName(obj, name) {
                return `${obj.uniqueId}_${name}`;
            }
            /**
             * @internal
             * @param name name of the variable
             * @param defaultValue default value to return if the variable is not defined
             * @returns the variable value or the default value if the variable is not defined
             */
            _getGlobalContextVariable(name, defaultValue) {
                this.logger?.addLogItem({
                    time: Date.now(),
                    className: this.getClassName(),
                    uniqueId: this.uniqueId,
                    action: "GlobalVariableGet" /* FlowGraphAction.GlobalVariableGet */,
                    payload: {
                        name,
                        defaultValue,
                        possibleValue: this._globalContextVariables[name],
                    },
                });
                if (this._hasGlobalContextVariable(name)) {
                    return this._globalContextVariables[name];
                }
                else {
                    return defaultValue;
                }
            }
            /**
             * Set a global context variable
             * @internal
             * @param name the name of the variable
             * @param value the value of the variable
             */
            _setGlobalContextVariable(name, value) {
                this.logger?.addLogItem({
                    time: Date.now(),
                    className: this.getClassName(),
                    uniqueId: this.uniqueId,
                    action: "GlobalVariableSet" /* FlowGraphAction.GlobalVariableSet */,
                    payload: { name, value },
                });
                this._globalContextVariables[name] = value;
            }
            /**
             * Delete a global context variable
             * @internal
             * @param name the name of the variable
             */
            _deleteGlobalContextVariable(name) {
                this.logger?.addLogItem({
                    time: Date.now(),
                    className: this.getClassName(),
                    uniqueId: this.uniqueId,
                    action: "GlobalVariableDelete" /* FlowGraphAction.GlobalVariableDelete */,
                    payload: { name },
                });
                delete this._globalContextVariables[name];
            }
            /**
             * Check if a global context variable is defined
             * @internal
             * @param name the name of the variable
             * @returns true if the variable is defined
             */
            _hasGlobalContextVariable(name) {
                return name in this._globalContextVariables;
            }
            /**
             * Set an internal execution variable
             * @internal
             * @param name
             * @param value
             */
            _setExecutionVariable(block, name, value) {
                this._executionVariables[this._getUniqueIdPrefixedName(block, name)] = value;
            }
            /**
             * Get an internal execution variable
             * @internal
             * @param name
             * @returns
             */
            _getExecutionVariable(block, name, defaultValue) {
                if (this._hasExecutionVariable(block, name)) {
                    return this._executionVariables[this._getUniqueIdPrefixedName(block, name)];
                }
                else {
                    return defaultValue;
                }
            }
            /**
             * Delete an internal execution variable
             * @internal
             * @param block
             * @param name
             */
            _deleteExecutionVariable(block, name) {
                delete this._executionVariables[this._getUniqueIdPrefixedName(block, name)];
            }
            /**
             * Check if an internal execution variable is defined
             * @internal
             * @param block
             * @param name
             * @returns
             */
            _hasExecutionVariable(block, name) {
                return this._getUniqueIdPrefixedName(block, name) in this._executionVariables;
            }
            /**
             * Check if a connection value is defined
             * @internal
             * @param connectionPoint
             * @returns
             */
            _hasConnectionValue(connectionPoint) {
                return connectionPoint.uniqueId in this._connectionValues;
            }
            /**
             * Set a connection value
             * @internal
             * @param connectionPoint
             * @param value
             */
            _setConnectionValue(connectionPoint, value) {
                this._connectionValues[connectionPoint.uniqueId] = value;
                this.logger?.addLogItem({
                    time: Date.now(),
                    className: this.getClassName(),
                    uniqueId: this.uniqueId,
                    action: "SetConnectionValue" /* FlowGraphAction.SetConnectionValue */,
                    payload: {
                        connectionPointId: connectionPoint.uniqueId,
                        value,
                    },
                });
            }
            /**
             * Set a connection value by key
             * @internal
             * @param key the key of the connection value
             * @param value the value of the connection
             */
            _setConnectionValueByKey(key, value) {
                this._connectionValues[key] = value;
            }
            /**
             * Get a connection value
             * @internal
             * @param connectionPoint
             * @returns
             */
            _getConnectionValue(connectionPoint) {
                this.logger?.addLogItem({
                    time: Date.now(),
                    className: this.getClassName(),
                    uniqueId: this.uniqueId,
                    action: "GetConnectionValue" /* FlowGraphAction.GetConnectionValue */,
                    payload: {
                        connectionPointId: connectionPoint.uniqueId,
                        value: this._connectionValues[connectionPoint.uniqueId],
                    },
                });
                return this._connectionValues[connectionPoint.uniqueId];
            }
            /**
             * Get the configuration
             * @internal
             * @param name
             * @param value
             */
            get configuration() {
                return this._configuration;
            }
            /**
             * Check if there are any pending blocks in this context
             * @returns true if there are pending blocks
             */
            get hasPendingBlocks() {
                return this._pendingBlocks.length > 0;
            }
            /**
             * Add a block to the list of blocks that have pending tasks.
             * @internal
             * @param block
             */
            _addPendingBlock(block) {
                // check if block is already in the array
                if (this._pendingBlocks.includes(block)) {
                    return;
                }
                this._pendingBlocks.push(block);
                // sort pending blocks by priority
                this._pendingBlocks.sort((a, b) => a.priority - b.priority);
            }
            /**
             * Remove a block from the list of blocks that have pending tasks.
             * @internal
             * @param block
             */
            _removePendingBlock(block) {
                const index = this._pendingBlocks.indexOf(block);
                if (index !== -1) {
                    this._pendingBlocks.splice(index, 1);
                }
            }
            /**
             * Clear all pending blocks.
             * @internal
             */
            _clearPendingBlocks() {
                for (const block of this._pendingBlocks.slice()) {
                    block._cancelPendingTasks(this);
                }
                this._pendingBlocks.length = 0;
            }
            /**
             * @internal
             * Function that notifies the node executed observable
             * @param node
             */
            _notifyExecuteNode(node) {
                this.onNodeExecutedObservable.notifyObservers(node);
                this.logger?.addLogItem({
                    time: Date.now(),
                    className: node.getClassName(),
                    uniqueId: node.uniqueId,
                    action: "ExecuteBlock" /* FlowGraphAction.ExecuteBlock */,
                });
            }
            _notifyOnTick(framePayload) {
                // set the values as global variables
                this._setGlobalContextVariable("firstTickPayload", this._getGlobalContextVariable("firstTickPayload", framePayload));
                this._setGlobalContextVariable("timeSinceStart", framePayload.timeSinceStart);
                this._setGlobalContextVariable("deltaTime", framePayload.deltaTime);
                // iterate the pending blocks and run each one's onFrame function
                for (const block of this._pendingBlocks) {
                    block._executeOnTick?.(this);
                }
            }
            /**
             * @internal
             */
            _increaseExecutionId() {
                this._executionId++;
            }
            /**
             * A monotonically increasing ID for each execution.
             * Incremented for every block executed.
             */
            get executionId() {
                return this._executionId;
            }
            // ── Breakpoint API ─────────────────────────────────────────────────
            /**
             * Check whether the given block should break before executing.
             * Called by the signal connection infrastructure.
             * @internal
             * @param block the block about to execute
             * @param signal the signal that is triggering the execution
             * @returns true if execution should be paused (breakpoint hit)
             */
            _shouldBreak(block, signal) {
                // If continue/step just resumed this specific block, let it through
                if (this._skipBreakpointForBlockId === block.uniqueId) {
                    this._skipBreakpointForBlockId = null;
                    return false;
                }
                // If already paused on a breakpoint, silently block further execution
                // without overwriting the pending activation or re-notifying observers.
                if (this._pendingActivation) {
                    return true;
                }
                if (this._stepMode) {
                    this._stepMode = false;
                    this._pendingActivation = { block, context: this, signal };
                    this.onBreakpointHitObservable.notifyObservers(this._pendingActivation);
                    return true;
                }
                if (this.breakpointPredicate && this.breakpointPredicate(block)) {
                    this._pendingActivation = { block, context: this, signal };
                    this.onBreakpointHitObservable.notifyObservers(this._pendingActivation);
                    return true;
                }
                return false;
            }
            /**
             * Returns the currently paused activation, or null if not paused.
             */
            get pendingActivation() {
                return this._pendingActivation;
            }
            /**
             * Resume execution from a breakpoint hit.
             * The paused block and all downstream blocks will execute normally until
             * the next breakpoint (if any) is hit.
             */
            continueExecution() {
                const pending = this._pendingActivation;
                if (!pending) {
                    return;
                }
                this._pendingActivation = null;
                // Tell _shouldBreak to skip the breakpoint for this block on re-entry
                this._skipBreakpointForBlockId = pending.block.uniqueId;
                pending.signal._activateSignal(this);
                // Clear in case no re-entry happened (shouldn't linger)
                this._skipBreakpointForBlockId = null;
            }
            /**
             * Execute exactly the paused block and then pause again before the next
             * execution block fires. If no activation is pending, this is a no-op.
             */
            stepExecution() {
                const pending = this._pendingActivation;
                if (!pending) {
                    return;
                }
                this._pendingActivation = null;
                // Enable step mode so the very next input-signal activation will pause
                this._stepMode = true;
                // Tell _shouldBreak to skip the breakpoint for this block on re-entry
                this._skipBreakpointForBlockId = pending.block.uniqueId;
                pending.signal._activateSignal(this);
                // If nothing further executed (end of chain), clear step mode
                this._stepMode = false;
                this._skipBreakpointForBlockId = null;
            }
            /**
             * Discard any pending breakpoint activation without resuming.
             * Used when stopping or resetting the graph.
             * @internal
             */
            _clearPendingActivation() {
                this._pendingActivation = null;
                this._stepMode = false;
                this._skipBreakpointForBlockId = null;
            }
            /**
             * Serializes a context
             * @param serializationObject the object to write the values in
             * @param valueSerializationFunction a function to serialize complex values
             */
            serialize(serializationObject = {}, valueSerializationFunction = defaultValueSerializationFunction) {
                serializationObject.uniqueId = this.uniqueId;
                serializationObject.name = this.name;
                serializationObject._userVariables = {};
                for (const key in this._userVariables) {
                    valueSerializationFunction(key, this._userVariables[key], serializationObject._userVariables);
                }
                // Persist variable type annotations (editor metadata)
                if (Object.keys(this._variableTypes).length > 0) {
                    serializationObject._variableTypes = { ...this._variableTypes };
                }
                serializationObject._connectionValues = {};
                for (const key in this._connectionValues) {
                    valueSerializationFunction(key, this._connectionValues[key], serializationObject._connectionValues);
                }
                // serialize assets context, if not scene
                if (this.assetsContext !== this.getScene()) {
                    serializationObject._assetsContext = {
                        meshes: this.assetsContext.meshes.map((m) => m.id),
                        materials: this.assetsContext.materials.map((m) => m.id),
                        textures: this.assetsContext.textures.map((m) => m.name),
                        animations: this.assetsContext.animations.map((m) => m.name),
                        lights: this.assetsContext.lights.map((m) => m.id),
                        cameras: this.assetsContext.cameras.map((m) => m.id),
                        sounds: this.assetsContext.sounds?.map((m) => m.name),
                        skeletons: this.assetsContext.skeletons.map((m) => m.id),
                        particleSystems: this.assetsContext.particleSystems.map((m) => m.name),
                        geometries: this.assetsContext.geometries.map((m) => m.id),
                        multiMaterials: this.assetsContext.multiMaterials.map((m) => m.id),
                        transformNodes: this.assetsContext.transformNodes.map((m) => m.id),
                    };
                }
            }
            /**
             * @returns the class name of the object.
             */
            getClassName() {
                return "FlowGraphContext";
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _uniqueId_decorators = [serialize()];
            _name_decorators = [serialize()];
            __esDecorate(null, null, _uniqueId_decorators, { kind: "field", name: "uniqueId", static: false, private: false, access: { has: obj => "uniqueId" in obj, get: obj => obj.uniqueId, set: (obj, value) => { obj.uniqueId = value; } }, metadata: _metadata }, _uniqueId_initializers, _uniqueId_extraInitializers);
            __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();

/**
 * The type of a connection point - input or output.
 */
var FlowGraphConnectionType;
(function (FlowGraphConnectionType) {
    FlowGraphConnectionType[FlowGraphConnectionType["Input"] = 0] = "Input";
    FlowGraphConnectionType[FlowGraphConnectionType["Output"] = 1] = "Output";
})(FlowGraphConnectionType || (FlowGraphConnectionType = {}));
/**
 * The base connection class.
 */
class FlowGraphConnection {
    constructor(name, _connectionType, 
    /* @internal */ _ownerBlock) {
        this._ownerBlock = _ownerBlock;
        /** @internal */
        this._connectedPoint = [];
        /**
         * A uniquely identifying string for the connection.
         */
        this.uniqueId = RandomGUID();
        /**
         * Used for parsing connections.
         * @internal
         */
        // disable warning as this is used for parsing
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        this.connectedPointIds = [];
        this.name = name;
        this._connectionType = _connectionType;
    }
    /**
     * The type of the connection
     */
    get connectionType() {
        return this._connectionType;
    }
    /**
     * @internal
     * Override this to indicate if a point can connect to more than one point.
     */
    _isSingularConnection() {
        return true;
    }
    /**
     * Returns if a point is connected to any other point.
     * @returns boolean indicating if the point is connected.
     */
    isConnected() {
        return this._connectedPoint.length > 0;
    }
    /**
     * Connects two connections together.
     * @param point the connection to connect to.
     */
    connectTo(point) {
        if (this._connectionType === point._connectionType) {
            throw new Error(`Cannot connect two points of type ${this.connectionType}`);
        }
        if ((this._isSingularConnection() && this._connectedPoint.length > 0) || (point._isSingularConnection() && point._connectedPoint.length > 0)) {
            throw new Error("Max number of connections for point reached");
        }
        this._connectedPoint.push(point);
        point._connectedPoint.push(this);
    }
    /**
     * Disconnects two connections.
     * @param point the connection to disconnect from.
     * @param removeFromLocal if true, the connection will be removed from the local connection list.
     */
    disconnectFrom(point, removeFromLocal = true) {
        const indexLocal = this._connectedPoint.indexOf(point);
        const indexConnected = point._connectedPoint.indexOf(this);
        if (indexLocal === -1 || indexConnected === -1) {
            return;
        }
        if (removeFromLocal) {
            this._connectedPoint.splice(indexLocal, 1);
        }
        point._connectedPoint.splice(indexConnected, 1);
    }
    /**
     * Disconnects all connected points.
     */
    disconnectFromAll() {
        for (const point of this._connectedPoint) {
            this.disconnectFrom(point, false);
        }
        this._connectedPoint.length = 0;
    }
    /**
     * Disconnects this point from every connected point.
     */
    dispose() {
        for (const point of this._connectedPoint) {
            this.disconnectFrom(point);
        }
    }
    /**
     * Saves the connection to a JSON object.
     * @param serializationObject the object to serialize to.
     */
    serialize(serializationObject = {}) {
        serializationObject.uniqueId = this.uniqueId;
        serializationObject.name = this.name;
        serializationObject._connectionType = this._connectionType;
        serializationObject.connectedPointIds = [];
        serializationObject.className = this.getClassName();
        if (this.metadata !== undefined) {
            serializationObject.metadata = this.metadata;
        }
        for (const point of this._connectedPoint) {
            serializationObject.connectedPointIds.push(point.uniqueId);
        }
    }
    /**
     * @returns class name of the connection.
     */
    getClassName() {
        return "FGConnection";
    }
    /**
     * Deserialize from a object into this
     * @param serializationObject the object to deserialize from.
     */
    deserialize(serializationObject) {
        this.uniqueId = serializationObject.uniqueId;
        this.name = serializationObject.name;
        this._connectionType = serializationObject._connectionType;
        this.connectedPointIds = serializationObject.connectedPointIds;
        this.metadata = serializationObject.metadata;
    }
}

/** This file must only contain pure code and pure imports */
/**
 * Resolves a node or a serialized node reference against a scene.
 * @param value a scene node, or a serialized node reference left by the parser
 * @param scene the scene to resolve the reference against
 * @returns the matching node in the scene, or undefined when the value does not need to (or cannot) be rebound
 */
function _ReresolveNodeReference(value, scene) {
    if (!value || typeof value !== "object") {
        return undefined;
    }
    let reference;
    if (typeof value.getClassName === "function" && typeof value.getScene === "function") {
        // A scene node — only rebind when it belongs to a different scene.
        if (value.getScene() === scene) {
            return undefined;
        }
        reference = { id: value.id, name: value.name, className: value.getClassName(), uniqueId: value.uniqueId };
    }
    else if (_IsSerializedNodeReference(value)) {
        // An unresolved serialized node reference left by the parser.
        reference = value;
    }
    else {
        return undefined;
    }
    return GetSceneNodeFromSerializedReference(reference, scene);
}
/**
 * Represents a connection point for data.
 * An unconnected input point can have a default value.
 * An output point will only have a value if it is connected to an input point. Furthermore,
 * if the point belongs to a "function" node, the node will run its function to update the value.
 */
class FlowGraphDataConnection extends FlowGraphConnection {
    /**
     * Create a new data connection point.
     * @param name the name of the connection
     * @param connectionType the type of the connection
     * @param ownerBlock the block that owns this connection
     * @param richType the type of the data in this block
     * @param _defaultValue the default value of the connection
     * @param _optional if the connection is optional
     */
    constructor(name, connectionType, ownerBlock, 
    /**
     * the type of the data in this block
     */
    richType, 
    /**
     * [any] the default value of the connection
     */
    _defaultValue = richType.defaultValue, 
    /**
     * [false] if the connection is optional
     */
    _optional = false) {
        super(name, connectionType, ownerBlock);
        this.richType = richType;
        this._defaultValue = _defaultValue;
        this._optional = _optional;
        this._isDisabled = false;
        /**
         * This is used for debugging purposes! It is the last value that was set to this connection with ANY context.
         * Do not use this value for anything else, as it might be wrong if used in a different context.
         */
        this._lastValue = null;
        /**
         * a data transformer function, if needed.
         * This can be used, for example, to force seconds into milliseconds output, if it makes sense in your case.
         */
        this.dataTransformer = null;
        /**
         * An observable that is triggered when the value of the connection changes.
         */
        this.onValueChangedObservable = new Observable();
    }
    /**
     * Whether or not the connection is optional.
     * Currently only used for UI control.
     */
    get optional() {
        return this._optional;
    }
    /**
     * is this connection disabled
     * If the connection is disabled you will not be able to connect anything to it.
     */
    get isDisabled() {
        return this._isDisabled;
    }
    set isDisabled(value) {
        if (this._isDisabled === value) {
            return;
        }
        this._isDisabled = value;
        if (this._isDisabled) {
            this.disconnectFromAll();
        }
    }
    /**
     * An output data block can connect to multiple input data blocks,
     * but an input data block can only connect to one output data block.
     * @returns true if the connection is singular
     */
    _isSingularConnection() {
        return this.connectionType === 0 /* FlowGraphConnectionType.Input */;
    }
    /**
     * Set the value of the connection in a specific context.
     * @param value the value to set
     * @param context the context to which the value is set
     */
    setValue(value, context) {
        // check if the value is different
        if (context._getConnectionValue(this) === value) {
            return;
        }
        context._setConnectionValue(this, value);
        this.onValueChangedObservable.notifyObservers(value);
    }
    /**
     * Reset the value of the connection to the default value.
     * @param context the context in which the value is reset
     */
    resetToDefaultValue(context) {
        context._setConnectionValue(this, this._defaultValue);
    }
    /**
     * Re-resolves this input's default value against a (new) scene when the value is a node reference.
     * This handles two cases that occur when a graph is moved to a different scene (see
     * {@link FlowGraph.setScene}):
     * - the value is still an unresolved serialized reference (`{ id, name, className, uniqueId }`)
     *   because the node did not yet exist in the scene at parse time, or
     * - the value is a node that belongs to a different (e.g. disposed) scene.
     * Values that are not node references (numbers, vectors, matrices, etc.) are left untouched, and
     * the default value is only replaced when a matching node is found in the new scene.
     * @param scene the scene to resolve the reference against
     * @internal
     */
    _reresolveDefaultValueForScene(scene) {
        const value = this._defaultValue;
        if (!value || typeof value !== "object") {
            return;
        }
        if (Array.isArray(value)) {
            let changed = false;
            const resolved = value.map((entry) => {
                const node = _ReresolveNodeReference(entry, scene);
                if (node) {
                    changed = true;
                    return node;
                }
                return entry;
            });
            if (changed) {
                this._defaultValue = resolved;
            }
            return;
        }
        const node = _ReresolveNodeReference(value, scene);
        if (node) {
            this._defaultValue = node;
        }
    }
    /**
     * Connect this point to another point.
     * @param point the point to connect to.
     */
    connectTo(point) {
        if (this._isDisabled) {
            return;
        }
        super.connectTo(point);
    }
    _getValueOrDefault(context) {
        const val = context._getConnectionValue(this) ?? this._defaultValue;
        return this.dataTransformer ? this.dataTransformer(val) : val;
    }
    /**
     * Gets the value of the connection in a specific context.
     * @param context the context from which the value is retrieved
     * @returns the value of the connection
     */
    getValue(context) {
        if (this.connectionType === 1 /* FlowGraphConnectionType.Output */) {
            context._notifyExecuteNode(this._ownerBlock);
            this._ownerBlock._updateOutputs(context);
            const value = this._getValueOrDefault(context);
            this._lastValue = value;
            return this.richType.typeTransformer ? this.richType.typeTransformer(value) : value;
        }
        const value = !this.isConnected() ? this._getValueOrDefault(context) : this._connectedPoint[0].getValue(context);
        this._lastValue = value;
        return this.richType.typeTransformer ? this.richType.typeTransformer(value) : value;
    }
    /**
     * @internal
     */
    _getLastValue() {
        return this._lastValue;
    }
    /**
     * @returns class name of the object.
     */
    getClassName() {
        return "FlowGraphDataConnection";
    }
    /**
     * Serializes this object.
     * @param serializationObject the object to serialize to
     */
    serialize(serializationObject = {}) {
        super.serialize(serializationObject);
        serializationObject.richType = {};
        this.richType.serialize(serializationObject.richType);
        serializationObject.optional = this._optional;
        defaultValueSerializationFunction("defaultValue", this._defaultValue, serializationObject);
    }
}

/**
 * A block in a flow graph. The most basic form
 * of a block has inputs and outputs that contain
 * data.
 */
class FlowGraphBlock {
    /** Constructor is protected so only subclasses can be instantiated
     * @param config optional configuration for this block
     * @internal - do not use directly. Extend this class instead.
     */
    constructor(
    /**
     * the configuration of the block
     */
    config) {
        this.config = config;
        /**
         * A randomly generated GUID for each block.
         */
        this.uniqueId = RandomGUID();
        this.name = this.config?.name ?? this.getClassName();
        this.dataInputs = [];
        this.dataOutputs = [];
    }
    /**
     * @internal
     * This function is called when the block needs to update its output flows.
     * @param _context the context in which it is running
     */
    _updateOutputs(_context) {
        // empty by default, overridden in data blocks
    }
    /**
     * Registers a data input on the block.
     * @param name the name of the input
     * @param richType the type of the input
     * @param defaultValue optional default value of the input. If not set, the rich type's default value will be used.
     * @returns the created connection
     */
    registerDataInput(name, richType, defaultValue) {
        const input = new FlowGraphDataConnection(name, 0 /* FlowGraphConnectionType.Input */, this, richType, defaultValue);
        this.dataInputs.push(input);
        return input;
    }
    /**
     * Registers a data output on the block.
     * @param name the name of the input
     * @param richType the type of the input
     * @param defaultValue optional default value of the input. If not set, the rich type's default value will be used.
     * @returns the created connection
     */
    registerDataOutput(name, richType, defaultValue) {
        const output = new FlowGraphDataConnection(name, 1 /* FlowGraphConnectionType.Output */, this, richType, defaultValue);
        this.dataOutputs.push(output);
        return output;
    }
    /**
     * Given the name of a data input, returns the connection if it exists
     * @param name the name of the input
     * @returns the connection if it exists, undefined otherwise
     */
    getDataInput(name) {
        return this.dataInputs.find((i) => i.name === name);
    }
    /**
     * Given the name of a data output, returns the connection if it exists
     * @param name the name of the output
     * @returns the connection if it exists, undefined otherwise
     */
    getDataOutput(name) {
        return this.dataOutputs.find((i) => i.name === name);
    }
    /**
     * Serializes this block
     * @param serializationObject the object to serialize to
     * @param _valueSerializeFunction a function that serializes a specific value
     */
    serialize(serializationObject = {}, _valueSerializeFunction = defaultValueSerializationFunction) {
        serializationObject.uniqueId = this.uniqueId;
        if (this.metadata !== undefined) {
            serializationObject.metadata = this.metadata;
        }
        serializationObject.config = {};
        if (this.config) {
            const config = this.config;
            const keys = Object.keys(config);
            for (const key of keys) {
                _valueSerializeFunction(key, config[key], serializationObject.config);
            }
        }
        serializationObject.dataInputs = [];
        serializationObject.dataOutputs = [];
        serializationObject.className = this.getClassName();
        for (const input of this.dataInputs) {
            const serializedInput = {};
            input.serialize(serializedInput);
            serializationObject.dataInputs.push(serializedInput);
        }
        for (const output of this.dataOutputs) {
            const serializedOutput = {};
            output.serialize(serializedOutput);
            serializationObject.dataOutputs.push(serializedOutput);
        }
    }
    /**
     * Deserializes this block
     * @param _serializationObject the object to deserialize from
     */
    deserialize(_serializationObject) {
        // no-op by default
    }
    _log(context, action, payload) {
        context.logger?.addLogItem({
            action,
            payload,
            className: this.getClassName(),
            uniqueId: this.uniqueId,
        });
    }
    /**
     * Gets the class name of this block
     * @returns the class name
     */
    getClassName() {
        return "FlowGraphBlock";
    }
}

/** This file must only contain pure code and pure imports */
/**
 * Represents a connection point for a signal.
 * When an output point is activated, it will activate the connected input point.
 * When an input point is activated, it will execute the block it belongs to.
 */
class FlowGraphSignalConnection extends FlowGraphConnection {
    constructor() {
        super(...arguments);
        /**
         * The priority of the signal. Signals with higher priority will be executed first.
         * Set priority before adding the connection as sorting happens only when the connection is added.
         */
        this.priority = 0;
        /**
         * Timestamp of the last activation (set on output signals when they fire).
         * @internal
         */
        this._lastActivationTime = -1;
    }
    _isSingularConnection() {
        return false;
    }
    connectTo(point) {
        super.connectTo(point);
        // sort according to priority to handle execution order
        this._connectedPoint.sort((a, b) => b.priority - a.priority);
    }
    /**
     * @internal
     */
    _activateSignal(context) {
        this._lastActivationTime = performance.now();
        context.logger?.addLogItem({
            action: "ActivateSignal" /* FlowGraphAction.ActivateSignal */,
            className: this._ownerBlock.getClassName(),
            uniqueId: this._ownerBlock.uniqueId,
            payload: {
                connectionType: this.connectionType,
                name: this.name,
            },
        });
        if (this.connectionType === 0 /* FlowGraphConnectionType.Input */) {
            // Check breakpoint before executing
            if (context._shouldBreak(this._ownerBlock, this)) {
                return; // Execution paused — stored as pending activation
            }
            // Start a new execution frame BEFORE executing the node: an output value socket (a random
            // value, for instance) retains its value until a node with one or more flow sockets is
            // executed, after which it is recomputed on the next access. Because flow execution is
            // synchronous and nested, the id must be increased before the block runs so each flow
            // socket activation (including loop self-activations) observes a fresh frame, while
            // staying constant within a single block execution so per-frame value caching still works.
            context._increaseExecutionId();
            context._notifyExecuteNode(this._ownerBlock);
            const startTime = performance.now();
            this._ownerBlock._execute(context, this);
            this._ownerBlock._lastExecutionTime = performance.now() - startTime;
        }
        else {
            for (const connectedPoint of this._connectedPoint) {
                connectedPoint._activateSignal(context);
            }
        }
    }
}

/**
 * A block that executes some action. Always has an input signal (which is not used by event blocks).
 * Can have one or more output signals.
 */
class FlowGraphExecutionBlock extends FlowGraphBlock {
    constructor(config) {
        super(config);
        /**
         * The priority of the block. Higher priority blocks will be executed first.
         * Note that priority cannot be change AFTER the block was added as sorting happens when the block is added to the execution queue.
         */
        this.priority = 0;
        /**
         * The last measured execution time in milliseconds.
         * Updated by the signal connection when the block is executed.
         * A value of -1 means no measurement has been taken yet.
         * @internal
         */
        this._lastExecutionTime = -1;
        this.signalInputs = [];
        this.signalOutputs = [];
        this.in = this._registerSignalInput("in");
        this.error = this._registerSignalOutput("error");
    }
    _registerSignalInput(name) {
        const input = new FlowGraphSignalConnection(name, 0 /* FlowGraphConnectionType.Input */, this);
        this.signalInputs.push(input);
        return input;
    }
    _registerSignalOutput(name) {
        const output = new FlowGraphSignalConnection(name, 1 /* FlowGraphConnectionType.Output */, this);
        this.signalOutputs.push(output);
        return output;
    }
    _unregisterSignalInput(name) {
        const index = this.signalInputs.findIndex((input) => input.name === name);
        if (index !== -1) {
            this.signalInputs[index].dispose();
            this.signalInputs.splice(index, 1);
        }
    }
    _unregisterSignalOutput(name) {
        const index = this.signalOutputs.findIndex((output) => output.name === name);
        if (index !== -1) {
            this.signalOutputs[index].dispose();
            this.signalOutputs.splice(index, 1);
        }
    }
    _reportError(context, error) {
        this.error.payload = typeof error === "string" ? new Error(error) : error;
        this.error._activateSignal(context);
    }
    /**
     * Given a name of a signal input, return that input if it exists
     * @param name the name of the input
     * @returns if the input exists, the input. Otherwise, undefined.
     */
    getSignalInput(name) {
        return this.signalInputs.find((input) => input.name === name);
    }
    /**
     * Given a name of a signal output, return that input if it exists
     * @param name the name of the input
     * @returns if the input exists, the input. Otherwise, undefined.
     */
    getSignalOutput(name) {
        return this.signalOutputs.find((output) => output.name === name);
    }
    /**
     * Serializes this block
     * @param serializationObject the object to serialize in
     */
    serialize(serializationObject = {}) {
        super.serialize(serializationObject);
        serializationObject.signalInputs = [];
        serializationObject.signalOutputs = [];
        for (const input of this.signalInputs) {
            const serializedInput = {};
            input.serialize(serializedInput);
            serializationObject.signalInputs.push(serializedInput);
        }
        for (const output of this.signalOutputs) {
            const serializedOutput = {};
            output.serialize(serializedOutput);
            serializationObject.signalOutputs.push(serializedOutput);
        }
    }
    /**
     * Deserializes from an object
     * @param serializationObject the object to deserialize from
     */
    deserialize(serializationObject) {
        for (let i = 0; i < serializationObject.signalInputs.length; i++) {
            const signalInput = this.getSignalInput(serializationObject.signalInputs[i].name);
            if (signalInput) {
                signalInput.deserialize(serializationObject.signalInputs[i]);
            }
            else {
                throw new Error("Could not find signal input with name " + serializationObject.signalInputs[i].name + " in block " + serializationObject.className);
            }
        }
        for (let i = 0; i < serializationObject.signalOutputs.length; i++) {
            const signalOutput = this.getSignalOutput(serializationObject.signalOutputs[i].name);
            if (signalOutput) {
                signalOutput.deserialize(serializationObject.signalOutputs[i]);
            }
            else {
                throw new Error("Could not find signal output with name " + serializationObject.signalOutputs[i].name + " in block " + serializationObject.className);
            }
        }
    }
    /**
     * @returns the class name
     */
    getClassName() {
        return "FlowGraphExecutionBlock";
    }
}

/**
 * An execution block that has an out signal. This signal is triggered when the synchronous execution of this block is done.
 * Most execution blocks will inherit from this, except for the ones that have multiple signals to be triggered.
 * (such as if blocks)
 */
class FlowGraphExecutionBlockWithOutSignal extends FlowGraphExecutionBlock {
    constructor(config) {
        super(config);
        this.out = this._registerSignalOutput("out");
    }
}

/**
 * An async execution block can start tasks that will be executed asynchronously.
 * It should also be responsible for clearing it in _cancelPendingTasks.
 */
class FlowGraphAsyncExecutionBlock extends FlowGraphExecutionBlockWithOutSignal {
    constructor(config, events) {
        super(config);
        this._eventsSignalOutputs = {};
        this.done = this._registerSignalOutput("done");
        if (events) {
            for (const eventName of events) {
                this._eventsSignalOutputs[eventName] = this._registerSignalOutput(eventName + "Event");
            }
        }
    }
    /**
     * @internal
     * This function can be overridden to execute any
     * logic that should be executed on every frame
     * while the async task is pending.
     * @param context the context in which it is running
     */
    _executeOnTick(_context) { }
    /**
     * @internal
     * @param context
     */
    _startPendingTasks(context) {
        if (context._getExecutionVariable(this, "_initialized", false)) {
            this._cancelPendingTasks(context);
            this._resetAfterCanceled(context);
        }
        this._preparePendingTasks(context);
        context._addPendingBlock(this);
        this.out._activateSignal(context);
        context._setExecutionVariable(this, "_initialized", true);
    }
    _resetAfterCanceled(context) {
        context._deleteExecutionVariable(this, "_initialized");
        context._removePendingBlock(this);
    }
}

/**
 * Whether the current platform is macOS / iOS.
 * Used by keyboard blocks to resolve the platform-appropriate
 * "command or control" modifier (Cmd on Mac, Ctrl elsewhere).
 * @internal
 */
const _IsMacPlatform = IsNavigatorAvailable() && /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform);
/**
 * @internal
 * Returns if mesh1 is a descendant of mesh2
 * @param mesh1
 * @param mesh2
 * @returns
 */
function _IsDescendantOf(mesh1, mesh2) {
    return !!(mesh1.parent && (mesh1.parent === mesh2 || _IsDescendantOf(mesh1.parent, mesh2)));
}
/**
 * @internal
 */
function _GetClassNameOf(v) {
    if (v.getClassName) {
        return v.getClassName();
    }
    return;
}
/**
 * @internal
 * Check if two classname are the same and are vector or quaternion classes.
 * @param className the first class name
 * @param className2 the second class name
 * @returns whether the two class names are the same and are vector or quaternion classes.
 */
function _AreSameVectorOrQuaternionClass(className, className2) {
    return (className === className2 &&
        (className === "Vector2" /* FlowGraphTypes.Vector2 */ || className === "Vector3" /* FlowGraphTypes.Vector3 */ || className === "Vector4" /* FlowGraphTypes.Vector4 */ || className === "Quaternion" /* FlowGraphTypes.Quaternion */));
}
/**
 * @internal
 * Check if two classname are the same and are matrix classes.
 * @param className the first class name
 * @param className2 the second class name
 * @returns whether the two class names are the same and are matrix classes.
 */
function _AreSameMatrixClass(className, className2) {
    return className === className2 && (className === "Matrix" /* FlowGraphTypes.Matrix */ || className === "Matrix2D" /* FlowGraphTypes.Matrix2D */ || className === "Matrix3D" /* FlowGraphTypes.Matrix3D */);
}
/**
 * @internal
 * Check if two classname are the same and are integer classes.
 * @param className the first class name
 * @param className2 the second class name
 * @returns whether the two class names are the same and are integer classes.
 */
function _AreSameIntegerClass(className, className2) {
    return className === "FlowGraphInteger" && className2 === "FlowGraphInteger";
}
/**
 * Check if an object has a numeric value.
 * @param a the object to check if it is a number.
 * @param validIfNaN whether to consider NaN as a valid number.
 * @returns whether a is a FlowGraphNumber (Integer or number).
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function isNumeric(a, validIfNaN) {
    const isNumeric = typeof a === "number" || typeof a?.value === "number";
    if (isNumeric && !validIfNaN) {
        return !isNaN(getNumericValue(a));
    }
    return isNumeric;
}
/**
 * Get the numeric value of a FlowGraphNumber.
 * @param a the object to get the numeric value from.
 * @returns the numeric value.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function getNumericValue(a) {
    return typeof a === "number" ? a : a.value;
}

/**
 * This class is responsible for coordinating the events that are triggered in the scene.
 * It registers all observers needed to track certain events and triggers the blocks that are listening to them.
 * Abstracting the events from the class will allow us to easily change the events that are being listened to, and trigger them in any order.
 */
class FlowGraphSceneEventCoordinator {
    constructor(scene) {
        /**
         * register to this observable to get flow graph event notifications.
         */
        this.onEventTriggeredObservable = new Observable();
        /**
         * Was scene-ready already triggered?
         */
        this.sceneReadyTriggered = false;
        this._pointerUnderMeshState = {};
        this._onBlurHandler = null;
        /**
         * The set of keys currently pressed, keyed by `event.code`.
         * Keyboard event blocks use this to determine whether a key is held.
         *
         * In addition to physical key codes, a virtual `"CommandOrControl"` entry
         * is maintained: it tracks Meta (Cmd) on macOS and Ctrl on Windows/Linux,
         * enabling platform-agnostic shortcut checks via the IsKeyPressed block.
         */
        this.pressedKeys = new Set();
        this._startingTime = 0;
        this._scene = scene;
        this._initialize();
    }
    _initialize() {
        this._sceneReadyObserver = this._scene.onReadyObservable.addOnce(() => {
            if (!this.sceneReadyTriggered) {
                this.onEventTriggeredObservable.notifyObservers({ type: "SceneReady" /* FlowGraphEventType.SceneReady */ });
                this.sceneReadyTriggered = true;
            }
        });
        this._sceneDisposeObserver = this._scene.onDisposeObservable.add(() => {
            this.onEventTriggeredObservable.notifyObservers({ type: "SceneDispose" /* FlowGraphEventType.SceneDispose */ });
        });
        this._sceneOnBeforeRenderObserver = this._scene.onBeforeRenderObservable.add(() => {
            const deltaTime = this._scene.getEngine().getDeltaTime() / 1000; // set in seconds
            this.onEventTriggeredObservable.notifyObservers({
                type: "SceneBeforeRender" /* FlowGraphEventType.SceneBeforeRender */,
                payload: {
                    timeSinceStart: this._startingTime,
                    deltaTime,
                },
            });
            this._startingTime += deltaTime;
        });
        this._meshPickedObserver = this._scene.onPointerObservable.add((pointerInfo) => {
            this.onEventTriggeredObservable.notifyObservers({ type: "MeshPick" /* FlowGraphEventType.MeshPick */, payload: pointerInfo });
        }, PointerEventTypes.POINTERPICK); // should it be pointerdown?
        this._pointerDownObserver = this._scene.onPointerObservable.add((pointerInfo) => {
            this.onEventTriggeredObservable.notifyObservers({ type: "PointerDown" /* FlowGraphEventType.PointerDown */, payload: pointerInfo });
        }, PointerEventTypes.POINTERDOWN);
        this._pointerUpObserver = this._scene.onPointerObservable.add((pointerInfo) => {
            this.onEventTriggeredObservable.notifyObservers({ type: "PointerUp" /* FlowGraphEventType.PointerUp */, payload: pointerInfo });
        }, PointerEventTypes.POINTERUP);
        this._pointerMoveObserver = this._scene.onPointerObservable.add((pointerInfo) => {
            this.onEventTriggeredObservable.notifyObservers({ type: "PointerMove" /* FlowGraphEventType.PointerMove */, payload: pointerInfo });
        }, PointerEventTypes.POINTERMOVE);
        this._meshUnderPointerObserver = this._scene.onMeshUnderPointerUpdatedObservable.add((data) => {
            // check if the data has changed. Check the state of the last change and see if it is a mesh or null.
            // if it is a mesh and the previous state was null, trigger over event. If it is null and the previous state was a mesh, trigger out event.
            // if it is a mesh and the previous state was a mesh, trigger out from the old mesh and over the new mesh
            // if it is null and the previous state was null, do nothing.
            const pointerId = data.pointerId;
            const mesh = data.mesh;
            const previousState = this._pointerUnderMeshState[pointerId];
            if (!previousState && mesh) {
                this.onEventTriggeredObservable.notifyObservers({ type: "PointerOver" /* FlowGraphEventType.PointerOver */, payload: { pointerId, mesh } });
            }
            else if (previousState && !mesh) {
                this.onEventTriggeredObservable.notifyObservers({ type: "PointerOut" /* FlowGraphEventType.PointerOut */, payload: { pointerId, mesh: previousState } });
            }
            else if (previousState && mesh && previousState !== mesh) {
                this.onEventTriggeredObservable.notifyObservers({ type: "PointerOut" /* FlowGraphEventType.PointerOut */, payload: { pointerId, mesh: previousState, over: mesh } });
                this.onEventTriggeredObservable.notifyObservers({ type: "PointerOver" /* FlowGraphEventType.PointerOver */, payload: { pointerId, mesh, out: previousState } });
            }
            this._pointerUnderMeshState[pointerId] = mesh;
        }, PointerEventTypes.POINTERMOVE);
        this._keyDownObserver = this._scene.onKeyboardObservable.add((keyboardInfo) => {
            const code = keyboardInfo.event.code;
            this.pressedKeys.add(code);
            if (FlowGraphSceneEventCoordinator._COMMAND_OR_CTRL_CODES.has(code)) {
                this.pressedKeys.add("CommandOrControl");
            }
            this.onEventTriggeredObservable.notifyObservers({ type: "KeyDown" /* FlowGraphEventType.KeyDown */, payload: keyboardInfo });
        }, KeyboardEventTypes.KEYDOWN);
        this._keyUpObserver = this._scene.onKeyboardObservable.add((keyboardInfo) => {
            const code = keyboardInfo.event.code;
            this.pressedKeys.delete(code);
            if (FlowGraphSceneEventCoordinator._COMMAND_OR_CTRL_CODES.has(code)) {
                // Only remove CommandOrControl if neither left nor right is still held
                let stillHeld = false;
                for (const c of Array.from(FlowGraphSceneEventCoordinator._COMMAND_OR_CTRL_CODES)) {
                    if (c !== code && this.pressedKeys.has(c)) {
                        stillHeld = true;
                        break;
                    }
                }
                if (!stillHeld) {
                    this.pressedKeys.delete("CommandOrControl");
                }
            }
            this.onEventTriggeredObservable.notifyObservers({ type: "KeyUp" /* FlowGraphEventType.KeyUp */, payload: keyboardInfo });
        }, KeyboardEventTypes.KEYUP);
        // Clear all tracked keys when the window/tab loses focus.
        // Without this, held keys would appear "stuck" after an Alt-Tab
        // because the keyup event fires in the other window.
        const canvas = this._scene.getEngine().getRenderingCanvas();
        if (canvas) {
            this._onBlurHandler = () => this.pressedKeys.clear();
            canvas.addEventListener("blur", this._onBlurHandler);
        }
    }
    dispose() {
        this._sceneDisposeObserver?.remove();
        this._sceneReadyObserver?.remove();
        this._sceneOnBeforeRenderObserver?.remove();
        this._meshPickedObserver?.remove();
        this._meshUnderPointerObserver?.remove();
        this._pointerDownObserver?.remove();
        this._pointerUpObserver?.remove();
        this._pointerMoveObserver?.remove();
        this._keyDownObserver?.remove();
        this._keyUpObserver?.remove();
        if (this._onBlurHandler) {
            const canvas = this._scene.getEngine().getRenderingCanvas();
            canvas?.removeEventListener("blur", this._onBlurHandler);
            this._onBlurHandler = null;
        }
        this.pressedKeys.clear();
        this.onEventTriggeredObservable.clear();
    }
}
/** The physical key codes that map to the virtual CommandOrControl key on this platform. */
FlowGraphSceneEventCoordinator._COMMAND_OR_CTRL_CODES = _IsMacPlatform ? new Set(["MetaLeft", "MetaRight"]) : new Set(["ControlLeft", "ControlRight"]);

/**
 * A type of block that listens to an event observable and activates
 * its output signal when the event is triggered.
 */
class FlowGraphEventBlock extends FlowGraphAsyncExecutionBlock {
    /**
     * Creates a new event block.
     * @param config optional configuration
     */
    constructor(config) {
        super(config);
        /**
         * the priority of initialization of this block.
         * For example, scene start should have a negative priority because it should be initialized last.
         */
        this.initPriority = 0;
        /**
         * The type of the event
         */
        this.type = "NoTrigger" /* FlowGraphEventType.NoTrigger */;
        // Event blocks are driven by scene events, not by an incoming signal.
        // Remove the inherited `in` port so it is not shown in the editor UI
        // and cannot be accidentally wired.
        this._unregisterSignalInput("in");
    }
    /**
     * Deserializes from an object.
     * Filters out the legacy "in" signal input that existed before event blocks
     * stopped exposing it, so old serialized graphs load without error.
     * @param serializationObject the object to deserialize from
     */
    deserialize(serializationObject) {
        const filtered = { ...serializationObject };
        filtered.signalInputs = (serializationObject.signalInputs ?? []).filter((s) => s.name !== "in");
        super.deserialize(filtered);
    }
    /**
     * Stable key used to represent this event during propagation.
     * Event blocks with equivalent event sources should return the same key.
     */
    get eventKey() {
        return this.config?.eventKey ?? this.type;
    }
    /**
     * @internal
     */
    _execute(context) {
        context._notifyExecuteNode(this);
        // Fire both signals: KHR_interactivity graphs connect to `done`,
        // while editor-authored graphs typically connect to `out`.
        // Both must fire so that either wiring style works correctly.
        this.done._activateSignal(context);
        this.out._activateSignal(context);
    }
    /**
     * @internal
     * Override _startPendingTasks so that event blocks do NOT fire the
     * `out` signal at graph-start time.  The base FlowGraphAsyncExecutionBlock
     * fires `out` immediately in _startPendingTasks (useful for async blocks
     * like PlayAnimation that start a task and let sync flow continue).
     * Event blocks should only fire their output signals when the actual
     * event occurs, which is handled by _execute.
     */
    _startPendingTasks(context) {
        if (context._getExecutionVariable(this, "_initialized", false)) {
            this._cancelPendingTasks(context);
            this._resetAfterCanceled(context);
        }
        this._preparePendingTasks(context);
        context._addPendingBlock(this);
        // Do NOT fire out._activateSignal — event blocks fire both out and
        // done in _execute when the actual event triggers.
        context._setExecutionVariable(this, "_initialized", true);
    }
}

/**
 * Severity level for a validation issue.
 */
var FlowGraphValidationSeverity;
(function (FlowGraphValidationSeverity) {
    /** A critical issue that will cause runtime failure. */
    FlowGraphValidationSeverity[FlowGraphValidationSeverity["Error"] = 0] = "Error";
    /** A potential issue that may indicate a mistake. */
    FlowGraphValidationSeverity[FlowGraphValidationSeverity["Warning"] = 1] = "Warning";
})(FlowGraphValidationSeverity || (FlowGraphValidationSeverity = {}));
// Types that are mutually coercible and should not produce type-mismatch warnings
const NumericLikeTypes = new Set(["number" /* FlowGraphTypes.Number */, "FlowGraphInteger" /* FlowGraphTypes.Integer */, "boolean" /* FlowGraphTypes.Boolean */]);
const VectorLikeTypes = new Set(["Vector4" /* FlowGraphTypes.Vector4 */, "Quaternion" /* FlowGraphTypes.Quaternion */]);
const ColorLikeTypes = new Set(["Color3" /* FlowGraphTypes.Color3 */, "Color4" /* FlowGraphTypes.Color4 */]);
/**
 * @internal
 */
function _AreTypesCompatible(sourceType, targetType) {
    if (sourceType === targetType) {
        return true;
    }
    // "any" is compatible with everything
    if (sourceType === "any" /* FlowGraphTypes.Any */ || targetType === "any" /* FlowGraphTypes.Any */) {
        return true;
    }
    // Numeric coercion group
    if (NumericLikeTypes.has(sourceType) && NumericLikeTypes.has(targetType)) {
        return true;
    }
    // Vector4 / Quaternion are interchangeable
    if (VectorLikeTypes.has(sourceType) && VectorLikeTypes.has(targetType)) {
        return true;
    }
    // Color3 → Color4 widening is safe
    if (ColorLikeTypes.has(sourceType) && ColorLikeTypes.has(targetType)) {
        return true;
    }
    return false;
}
/**
 * Validates a flow graph and returns all issues found.
 *
 * The following checks are performed:
 * 1. **No event blocks** — the graph has no entry points.
 * 2. **Unconnected required data inputs** — a non-optional data input with no connection.
 * 3. **Unconnected signal inputs** — an execution block whose `in` signal has no connection and
 *    that is not an event block (entry point).
 * 4. **Data type mismatches** — a data connection whose source richType is incompatible with the
 *    target richType.
 * 5. **Unreachable blocks** — blocks not reachable from any event block via signal/data traversal.
 * 6. **Data dependency cycles** — circular data-only connections that would cause infinite recursion.
 *
 * @param flowGraph - The flow graph to validate.
 * @returns The validation result.
 */
function ValidateFlowGraph(flowGraph) {
    const issues = [];
    const issuesByBlock = new Map();
    const addIssue = (issue) => {
        issues.push(issue);
        if (issue.block) {
            let arr = issuesByBlock.get(issue.block.uniqueId);
            if (!arr) {
                arr = [];
                issuesByBlock.set(issue.block.uniqueId, arr);
            }
            arr.push(issue);
        }
    };
    // Collect ALL blocks via visitAllBlocks
    const allBlocks = [];
    flowGraph.visitAllBlocks((block) => {
        allBlocks.push(block);
    });
    // ── Check 1: No event blocks ───────────────────────────────────────
    const eventBlocks = _GetEventBlocks(flowGraph);
    if (eventBlocks.length === 0) {
        addIssue({
            severity: 0 /* FlowGraphValidationSeverity.Error */,
            message: "Graph has no event blocks — nothing will trigger execution.",
        });
    }
    // ── Check 2: Unconnected required data inputs ──────────────────────
    for (const block of allBlocks) {
        for (const input of block.dataInputs) {
            if (!input.optional && !input.isDisabled && !input.isConnected()) {
                addIssue({
                    severity: 1 /* FlowGraphValidationSeverity.Warning */,
                    message: `"${input.name}" is not connected and will use its default value.`,
                    block,
                    connectionName: input.name,
                });
            }
        }
    }
    // ── Check 3: Unconnected signal inputs on non-event execution blocks
    for (const block of allBlocks) {
        if (block instanceof FlowGraphExecutionBlock) {
            // Skip event blocks — they are entry points and don't need an incoming signal.
            if (_IsEventBlock(block)) {
                continue;
            }
            const inSignal = block.signalInputs.find((s) => s.name === "in");
            if (inSignal && !inSignal.isConnected()) {
                addIssue({
                    severity: 0 /* FlowGraphValidationSeverity.Error */,
                    message: `Execution block has no incoming signal — it will never execute.`,
                    block,
                    connectionName: "in",
                });
            }
        }
    }
    // ── Check 4: Data type mismatches ──────────────────────────────────
    for (const block of allBlocks) {
        for (const input of block.dataInputs) {
            if (!input.isConnected()) {
                continue;
            }
            const source = input._connectedPoint[0];
            const srcType = source.richType?.typeName;
            const tgtType = input.richType?.typeName;
            if (srcType && tgtType && !_AreTypesCompatible(srcType, tgtType)) {
                // If either side has a typeTransformer, it's intentionally converted
                if (source.richType.typeTransformer !== undefined || input.richType.typeTransformer !== undefined) {
                    continue;
                }
                addIssue({
                    severity: 1 /* FlowGraphValidationSeverity.Warning */,
                    message: `Type mismatch: "${source._ownerBlock.name}.${source.name}" (${srcType}) → "${block.name}.${input.name}" (${tgtType}).`,
                    block,
                    connectionName: input.name,
                });
            }
        }
    }
    // ── Check 5: Unreachable blocks ────────────────────────────────────
    const reachableIds = new Set();
    flowGraph.visitAllBlocks((block) => {
        reachableIds.add(block.uniqueId);
    });
    // We need to also check standalone data blocks not visited by visitAllBlocks.
    // visitAllBlocks starts from event blocks; any block not found is unreachable.
    // Since we can only iterate blocks we know about, the allBlocks list IS
    // from visitAllBlocks, so everything in it IS reachable.
    // There's no separate registry of "all added blocks" in the FlowGraph.
    // So: unreachable blocks are blocks that exist but aren't visited.
    // Currently visitAllBlocks IS our source, so this check is a no-op for
    // blocks added via the graph. However, the editor creates nodes and adds
    // execution blocks, so we should compare against the editor's full list.
    // For the core validator, we expose a variant that accepts an external block list.
    // ── Check 6: Data dependency cycles ────────────────────────────────
    _DetectDataCycles(allBlocks, addIssue);
    // Sort: errors first, then warnings
    issues.sort((a, b) => a.severity - b.severity);
    return {
        isValid: issues.every((i) => i.severity !== 0 /* FlowGraphValidationSeverity.Error */),
        issues,
        errorCount: issues.filter((i) => i.severity === 0 /* FlowGraphValidationSeverity.Error */).length,
        warningCount: issues.filter((i) => i.severity === 1 /* FlowGraphValidationSeverity.Warning */).length,
        issuesByBlock,
    };
}
/**
 * Extended validation that also checks for unreachable blocks.
 * Requires a full list of all blocks in the graph (including those not reachable
 * from event blocks via the normal traversal).
 *
 * @param flowGraph - The flow graph to validate.
 * @param allKnownBlocks - Complete list of all blocks (e.g., from the editor's node set).
 * @returns The validation result.
 */
function ValidateFlowGraphWithBlockList(flowGraph, allKnownBlocks) {
    const result = ValidateFlowGraph(flowGraph);
    // Check for unreachable blocks
    const reachableIds = new Set();
    flowGraph.visitAllBlocks((block) => {
        reachableIds.add(block.uniqueId);
    });
    for (const block of allKnownBlocks) {
        if (!reachableIds.has(block.uniqueId)) {
            const issue = {
                severity: 1 /* FlowGraphValidationSeverity.Warning */,
                message: `Block is unreachable from any event block.`,
                block,
            };
            result.issues.push(issue);
            result.warningCount++;
            let arr = result.issuesByBlock.get(block.uniqueId);
            if (!arr) {
                arr = [];
                result.issuesByBlock.set(block.uniqueId, arr);
            }
            arr.push(issue);
            // Also run Check 2 and Check 3 on unreachable blocks so the editor
            // can display all issues, not just reachability ones.
            for (const input of block.dataInputs) {
                if (!input.optional && !input.isDisabled && !input.isConnected()) {
                    const dataIssue = {
                        severity: 1 /* FlowGraphValidationSeverity.Warning */,
                        message: `"${input.name}" is not connected and will use its default value.`,
                        block,
                        connectionName: input.name,
                    };
                    result.issues.push(dataIssue);
                    result.warningCount++;
                    arr.push(dataIssue);
                }
            }
            if (block instanceof FlowGraphExecutionBlock && !_IsEventBlock(block)) {
                const inSignal = block.signalInputs.find((s) => s.name === "in");
                if (inSignal && !inSignal.isConnected()) {
                    const signalIssue = {
                        severity: 0 /* FlowGraphValidationSeverity.Error */,
                        message: `Execution block has no incoming signal — it will never execute.`,
                        block,
                        connectionName: "in",
                    };
                    result.issues.push(signalIssue);
                    result.errorCount++;
                    arr.push(signalIssue);
                }
            }
        }
    }
    result.isValid = result.issues.every((i) => i.severity !== 0 /* FlowGraphValidationSeverity.Error */);
    result.issues.sort((a, b) => a.severity - b.severity);
    return result;
}
/**
 * Get all event blocks from a flow graph.
 * @param flowGraph - the flow graph
 * @returns the event blocks
 */
function _GetEventBlocks(flowGraph) {
    const eventBlocks = [];
    for (const type in flowGraph._eventBlocks) {
        for (const block of flowGraph._eventBlocks[type]) {
            eventBlocks.push(block);
        }
    }
    return eventBlocks;
}
/**
 * Detect whether a block is an event block (entry point).
 * @param block - the block to check
 * @returns true if it is an event block
 */
function _IsEventBlock(block) {
    return block instanceof FlowGraphEventBlock;
}
/**
 * Detects cycles among data-only blocks.
 * A data cycle means that block A's output feeds into block B's input, and
 * block B's output feeds back into block A (directly or indirectly).
 * This would cause infinite recursion during getValue().
 * @param allBlocks - all blocks to check
 * @param addIssue - callback to report issues
 */
function _DetectDataCycles(allBlocks, addIssue) {
    // Build adjacency: for each block, which blocks do its data inputs depend on?
    // (Data inputs pull values from connected output blocks.)
    const white = 0; // unvisited
    const gray = 1; // in current DFS path
    const black = 2; // fully explored
    const color = new Map();
    for (const block of allBlocks) {
        color.set(block.uniqueId, white);
    }
    const reportedCycleBlocks = new Set();
    function dfs(block) {
        color.set(block.uniqueId, gray);
        for (const input of block.dataInputs) {
            if (!input.isConnected()) {
                continue;
            }
            for (const connected of input._connectedPoint) {
                const dep = connected._ownerBlock;
                // Only consider data-only blocks (not execution blocks which are driven by signals)
                if (dep instanceof FlowGraphExecutionBlock) {
                    continue;
                }
                const depColor = color.get(dep.uniqueId);
                if (depColor === gray) {
                    // Cycle found
                    if (!reportedCycleBlocks.has(block.uniqueId)) {
                        reportedCycleBlocks.add(block.uniqueId);
                        addIssue({
                            severity: 0 /* FlowGraphValidationSeverity.Error */,
                            message: `Data dependency cycle detected — getValue() will recurse infinitely.`,
                            block,
                        });
                    }
                    if (!reportedCycleBlocks.has(dep.uniqueId)) {
                        reportedCycleBlocks.add(dep.uniqueId);
                        addIssue({
                            severity: 0 /* FlowGraphValidationSeverity.Error */,
                            message: `Data dependency cycle detected — getValue() will recurse infinitely.`,
                            block: dep,
                        });
                    }
                    return true;
                }
                if (depColor === white) {
                    dfs(dep);
                }
            }
        }
        color.set(block.uniqueId, black);
        return false;
    }
    for (const block of allBlocks) {
        if (color.get(block.uniqueId) === white) {
            dfs(block);
        }
    }
}

var FlowGraphState;
(function (FlowGraphState) {
    /**
     * The graph is stopped
     */
    FlowGraphState[FlowGraphState["Stopped"] = 0] = "Stopped";
    /**
     * The graph is running
     */
    FlowGraphState[FlowGraphState["Started"] = 1] = "Started";
    /**
     * The graph is paused (contexts kept, pending tasks cancelled)
     */
    FlowGraphState[FlowGraphState["Paused"] = 2] = "Paused";
})(FlowGraphState || (FlowGraphState = {}));
/**
 * Class used to represent a flow graph.
 * A flow graph is a graph of blocks that can be used to create complex logic.
 * Blocks can be added to the graph and connected to each other.
 * The graph can then be started, which will init and start all of its event blocks.
 *
 * @experimental FlowGraph is still in development and is subject to change.
 */
class FlowGraph {
    /** @returns the flow graph editor from a UMD bundle or the BABYLON global, or undefined if not loaded */
    _getGlobalFlowGraphEditor() {
        // UMD global name detection from bundle metadata. rollup-built UMD bundles may expose the
        // editor class on `.default.FlowGraphEditor`, so unwrap that case before falling back to
        // the BABYLON global emitted from the editor entry point.
        if (typeof FLOWGRAPHEDITOR !== "undefined") {
            if (FLOWGRAPHEDITOR.FlowGraphEditor) {
                return FLOWGRAPHEDITOR;
            }
            if (FLOWGRAPHEDITOR.default?.FlowGraphEditor) {
                return FLOWGRAPHEDITOR.default;
            }
        }
        if (typeof BABYLON !== "undefined" && typeof BABYLON.FlowGraphEditor !== "undefined") {
            return BABYLON;
        }
        return undefined;
    }
    /**
     * The scene associated with this flow graph.
     */
    get scene() {
        return this._scene;
    }
    /**
     * The coordinator that owns this flow graph.
     */
    get coordinator() {
        return this._coordinator;
    }
    /**
     * The scene event coordinator for this graph.
     * Provides access to runtime event state such as currently pressed keys.
     */
    get sceneEventCoordinator() {
        return this._sceneEventCoordinator;
    }
    /**
     * The state of the graph
     */
    get state() {
        return this._state;
    }
    /**
     * The state of the graph
     */
    set state(value) {
        this._state = value;
        this.onStateChangedObservable.notifyObservers(value);
    }
    /**
     * Construct a Flow Graph
     * @param params construction parameters. currently only the scene
     */
    constructor(params) {
        this._BJSFLOWGRAPHEDITOR = this._getGlobalFlowGraphEditor();
        /**
         * An observable that is triggered when the state of the graph changes.
         */
        this.onStateChangedObservable = new Observable();
        /** @internal */
        this._eventBlocks = {
            ["SceneReady" /* FlowGraphEventType.SceneReady */]: [],
            ["SceneDispose" /* FlowGraphEventType.SceneDispose */]: [],
            ["SceneBeforeRender" /* FlowGraphEventType.SceneBeforeRender */]: [],
            ["MeshPick" /* FlowGraphEventType.MeshPick */]: [],
            ["PointerDown" /* FlowGraphEventType.PointerDown */]: [],
            ["PointerUp" /* FlowGraphEventType.PointerUp */]: [],
            ["PointerMove" /* FlowGraphEventType.PointerMove */]: [],
            ["PointerOver" /* FlowGraphEventType.PointerOver */]: [],
            ["PointerOut" /* FlowGraphEventType.PointerOut */]: [],
            ["KeyDown" /* FlowGraphEventType.KeyDown */]: [],
            ["KeyUp" /* FlowGraphEventType.KeyUp */]: [],
            ["SceneAfterRender" /* FlowGraphEventType.SceneAfterRender */]: [],
            ["NoTrigger" /* FlowGraphEventType.NoTrigger */]: [],
        };
        /**
         * All blocks that belong to this graph, including unreachable ones.
         * @internal
         */
        this._allBlocks = [];
        this._executionContexts = [];
        /**
         * The state of the graph
         */
        this._state = 0 /* FlowGraphState.Stopped */;
        this._scene = params.scene;
        this._sceneEventCoordinator = new FlowGraphSceneEventCoordinator(this._scene);
        this._coordinator = params.coordinator;
        this.name = params.name ?? "Graph";
        this.uniqueId = params.uniqueId ?? RandomGUID();
    }
    _attachEventObserver() {
        if (this._eventObserver) {
            return;
        }
        this._eventObserver = this._sceneEventCoordinator.onEventTriggeredObservable.add((event, eventState) => {
            if (event.type === "SceneDispose" /* FlowGraphEventType.SceneDispose */) {
                this.dispose();
                return;
            }
            if (this.state !== 1 /* FlowGraphState.Started */) {
                return;
            }
            const propagationStops = event.type === "MeshPick" /* FlowGraphEventType.MeshPick */ || event.type === "PointerOver" /* FlowGraphEventType.PointerOver */ || event.type === "PointerOut" /* FlowGraphEventType.PointerOut */
                ? []
                : undefined;
            const payload = event.payload;
            const source = payload?.pickInfo?.pickedMesh ?? payload?.mesh;
            for (const context of this._executionContexts) {
                const order = this._getContextualOrder(event.type, context);
                for (const block of order) {
                    const eventBlock = block;
                    const target = eventBlock._getReferencedMesh?.(context);
                    if (source && target && propagationStops?.some((stoppedTarget) => stoppedTarget !== target && _IsDescendantOf(source, target))) {
                        continue;
                    }
                    const eventKey = eventBlock.eventKey;
                    this._coordinator._beginEventDispatch(eventKey, eventState);
                    let shouldContinue;
                    let dispatch;
                    try {
                        shouldContinue = block._executeEvent(context, event.payload);
                    }
                    finally {
                        dispatch = this._coordinator._endEventDispatch();
                    }
                    if (dispatch?.propagationStopped && target) {
                        propagationStops?.push(target);
                    }
                    if (eventState.skipNextObservers || !shouldContinue) {
                        break;
                    }
                }
                if (eventState.skipNextObservers) {
                    break;
                }
            }
            // custom behavior(s) of specific events
            switch (event.type) {
                case "SceneReady" /* FlowGraphEventType.SceneReady */:
                    this._sceneEventCoordinator.sceneReadyTriggered = true;
                    break;
                case "SceneBeforeRender" /* FlowGraphEventType.SceneBeforeRender */:
                    for (const context of this._executionContexts) {
                        context._notifyOnTick(event.payload);
                    }
                    break;
            }
        });
    }
    _detachEventObserver() {
        this._eventObserver?.remove();
        this._eventObserver = null;
    }
    /**
     * Sets a new scene for this flow graph, re-wiring all event listeners.
     * This is useful when the scene the flow graph should listen to changes
     * (e.g. when a new scene is loaded in an editor preview).
     * If the graph is currently running, it will be stopped first and must be
     * restarted manually after calling this method.
     * @param scene the new scene to attach to
     */
    setScene(scene) {
        if (scene === this._scene) {
            return;
        }
        if (this.state === 1 /* FlowGraphState.Started */) {
            this.stop();
        }
        // Tear down old event coordinator
        this._detachEventObserver();
        this._sceneEventCoordinator.dispose();
        // Clear execution contexts so start() creates fresh ones with the new scene.
        // NOTE: This intentionally discards user variables and connection values.
        // Callers that need to preserve them (e.g. the Flow Graph Editor) should
        // snapshot context state BEFORE calling setScene() and restore it in a
        // wrapped createContext() callback after start() re-creates contexts.
        this._executionContexts.length = 0;
        // Rebuild with the new scene
        this._scene = scene;
        this._scene.constantlyUpdateMeshUnderPointer = true; // ensure pointer info is always up to date for event blocks that need it
        // Re-resolve node references (e.g. meshes targeted by Get/Set property blocks) against the
        // new scene. This is required when the graph was parsed before its scene was populated (for
        // example an editor that loads a graph from a snippet first and the referenced scene second):
        // the references would otherwise stay bound to nodes from the old/disposed scene.
        for (const block of this._allBlocks) {
            for (const input of block.dataInputs) {
                input._reresolveDefaultValueForScene(scene);
            }
        }
        this._sceneEventCoordinator = new FlowGraphSceneEventCoordinator(this._scene);
        // Pre-attach the event observer so that events from the new
        // coordinator are routed to the graph immediately.  The handler
        // guards against processing events while the graph is stopped,
        // but having the observer in place ensures no events are lost
        // when start() is called shortly after.
        this._attachEventObserver();
    }
    /**
     * Create a context. A context represents one self contained execution for the graph, with its own variables.
     * @returns the context, where you can get and set variables
     */
    createContext() {
        const context = new FlowGraphContext({ scene: this._scene, coordinator: this._coordinator, sceneEventCoordinator: this._sceneEventCoordinator });
        this._executionContexts.push(context);
        return context;
    }
    /**
     * Returns the execution context at a given index
     * @param index the index of the context
     * @returns the execution context at that index
     */
    getContext(index) {
        return this._executionContexts[index];
    }
    /**
     * Returns the number of execution contexts currently attached to this graph.
     */
    get contextCount() {
        return this._executionContexts.length;
    }
    /**
     * Remove an execution context by index. Any pending async blocks on
     * the context are cleared before removal.
     * @param index the index of the context to remove
     * @returns the removed context, or undefined if the index was out of range
     */
    removeContext(index) {
        if (index < 0 || index >= this._executionContexts.length) {
            return undefined;
        }
        const [removed] = this._executionContexts.splice(index, 1);
        removed._clearPendingBlocks();
        return removed;
    }
    /**
     * Returns all blocks registered in this graph, including disconnected ones.
     * @returns a read-only array of all blocks
     */
    getAllBlocks() {
        return this._allBlocks;
    }
    /**
     * Register a block with the graph. This does not wire any connections;
     * it simply ensures the block is tracked so that serialization, editor
     * display, and validation see it even when it is not reachable from an
     * event block.
     * @param block the block to register
     */
    addBlock(block) {
        if (this._allBlocks.indexOf(block) === -1) {
            this._allBlocks.push(block);
        }
    }
    /**
     * Remove a block from the graph. Disconnects all of its ports and, if it
     * is an event block, unregisters it from the event-block lists.
     * @param block the block to remove
     */
    removeBlock(block) {
        const idx = this._allBlocks.indexOf(block);
        if (idx !== -1) {
            this._allBlocks.splice(idx, 1);
        }
        // If it is an event block, remove from the event-block registry
        if (block instanceof FlowGraphExecutionBlock && "type" in block) {
            const eventBlock = block;
            const list = this._eventBlocks[eventBlock.type];
            if (list) {
                const eIdx = list.indexOf(eventBlock);
                if (eIdx !== -1) {
                    list.splice(eIdx, 1);
                }
            }
        }
        // If the block has pending async tasks (e.g. event subscriptions),
        // cancel them in all active execution contexts so deletion takes
        // effect immediately even while the graph is running.
        if (block instanceof FlowGraphAsyncExecutionBlock) {
            for (const context of this._executionContexts) {
                block._cancelPendingTasks(context);
                block._resetAfterCanceled(context);
            }
        }
        // Disconnect all ports
        for (const input of block.dataInputs) {
            input.disconnectFromAll();
        }
        for (const output of block.dataOutputs) {
            output.disconnectFromAll();
        }
        if (block instanceof FlowGraphExecutionBlock) {
            for (const signalIn of block.signalInputs) {
                signalIn.disconnectFromAll();
            }
            for (const signalOut of block.signalOutputs) {
                signalOut.disconnectFromAll();
            }
        }
    }
    /**
     * Add an event block. When the graph is started, it will start listening to events
     * from the block and execute the graph when they are triggered.
     * @param block the event block to be added
     */
    addEventBlock(block) {
        this.addBlock(block);
        if (block.type === "PointerOver" /* FlowGraphEventType.PointerOver */ || block.type === "PointerOut" /* FlowGraphEventType.PointerOut */) {
            this._scene.constantlyUpdateMeshUnderPointer = true;
        }
        this._eventBlocks[block.type].push(block);
        // if already started, sort and add to the pending
        if (this.state === 1 /* FlowGraphState.Started */) {
            for (const context of this._executionContexts) {
                block._startPendingTasks(context);
            }
        }
        else {
            this.onStateChangedObservable.addOnce((state) => {
                if (state === 1 /* FlowGraphState.Started */) {
                    for (const context of this._executionContexts) {
                        block._startPendingTasks(context);
                    }
                }
            });
        }
    }
    /**
     * Stops the flow graph. Cancels all pending tasks and clears execution contexts,
     * but keeps event blocks so the graph can be restarted.
     */
    stop() {
        if (this.state === 0 /* FlowGraphState.Stopped */) {
            return;
        }
        this._detachEventObserver();
        this.state = 0 /* FlowGraphState.Stopped */;
        for (const context of this._executionContexts) {
            context._clearPendingBlocks();
            context._clearPendingActivation();
        }
        this._executionContexts.length = 0;
    }
    /**
     * Pauses the flow graph. Cancels pending tasks but keeps execution contexts and event blocks.
     * Call start() to resume.
     */
    pause() {
        if (this.state !== 1 /* FlowGraphState.Started */) {
            return;
        }
        this._detachEventObserver();
        this.state = 2 /* FlowGraphState.Paused */;
        for (const context of this._executionContexts) {
            context._clearPendingBlocks();
        }
    }
    /**
     * Starts the flow graph. Initializes the event blocks and starts listening to events.
     * Can also be called to resume from a paused state.
     * @param skipSceneReadyCheck whether to activate the startup event immediately even when the scene is not yet ready
     */
    start(skipSceneReadyCheck = false) {
        if (this.state === 1 /* FlowGraphState.Started */) {
            return;
        }
        const resumingFromPause = this.state === 2 /* FlowGraphState.Paused */;
        if (this._executionContexts.length === 0) {
            this.createContext();
        }
        this._attachEventObserver();
        this.state = 1 /* FlowGraphState.Started */;
        this._startPendingEvents();
        // On a fresh start (not resume), fire the SceneReady event.
        // The coordinator's own scene-ready observer may have already
        // fired (and been lost) while the graph was stopped, so reset
        // the flag and handle the ready state ourselves.
        if (!resumingFromPause) {
            this._sceneEventCoordinator.sceneReadyTriggered = false;
            if (skipSceneReadyCheck || this._scene.isReady(true)) {
                this._sceneEventCoordinator.sceneReadyTriggered = true;
                this._sceneEventCoordinator.onEventTriggeredObservable.notifyObservers({ type: "SceneReady" /* FlowGraphEventType.SceneReady */ });
            }
            else {
                // Scene isn't ready yet (e.g. pending shader compilations after
                // a scene swap).  Use executeWhenReady(true) which restarts the
                // readiness check loop — a plain addOnce on onReadyObservable
                // may never fire if the check loop already completed.
                this._scene.executeWhenReady(() => {
                    if (this.state === 1 /* FlowGraphState.Started */ && !this._sceneEventCoordinator.sceneReadyTriggered) {
                        this._sceneEventCoordinator.sceneReadyTriggered = true;
                        this._sceneEventCoordinator.onEventTriggeredObservable.notifyObservers({ type: "SceneReady" /* FlowGraphEventType.SceneReady */ });
                    }
                }, true);
            }
        }
    }
    _startPendingEvents() {
        for (const context of this._executionContexts) {
            for (const type in this._eventBlocks) {
                const order = this._getContextualOrder(type, context);
                for (const block of order) {
                    block._startPendingTasks(context);
                }
            }
        }
    }
    _getContextualOrder(type, context) {
        const order = this._eventBlocks[type].sort((a, b) => b.initPriority - a.initPriority);
        if (type === "MeshPick" /* FlowGraphEventType.MeshPick */ || type === "PointerOver" /* FlowGraphEventType.PointerOver */ || type === "PointerOut" /* FlowGraphEventType.PointerOut */) {
            const meshPickOrder = [];
            for (const block1 of order) {
                const mesh1 = type === "MeshPick" /* FlowGraphEventType.MeshPick */
                    ? block1.asset.getValue(context)
                    : block1._getReferencedMesh(context);
                let i = 0;
                for (; i < order.length; i++) {
                    const block2 = order[i];
                    const mesh2 = type === "MeshPick" /* FlowGraphEventType.MeshPick */
                        ? block2.asset.getValue(context)
                        : block2._getReferencedMesh(context);
                    if (mesh1 && mesh2 && _IsDescendantOf(mesh1, mesh2)) {
                        break;
                    }
                }
                meshPickOrder.splice(i, 0, block1);
            }
            return meshPickOrder;
        }
        return order;
    }
    /**
     * Disposes of the flow graph. Cancels any pending tasks and removes all event listeners.
     */
    dispose() {
        // Always release the scene-event wiring, even for a stopped or never-started graph.
        // The scene event coordinator attaches per-frame, pointer and keyboard observers to the
        // scene in its constructor, so a graph that is removed from its coordinator (or disposed)
        // while stopped would otherwise leak those observers and keep incurring per-frame overhead.
        this._detachEventObserver();
        this._sceneEventCoordinator.dispose();
        if (this.state === 0 /* FlowGraphState.Stopped */) {
            // Nothing is executing, so there is no run state to clear. Authored blocks are left
            // intact on purpose: the editor re-points a stopped graph across preview scenes via
            // setScene(), and each preview scene disposal raises a SceneDispose event that calls
            // dispose() here. Wiping the blocks would destroy the user's graph on every reset.
            return;
        }
        this.state = 0 /* FlowGraphState.Stopped */;
        for (const context of this._executionContexts) {
            context._clearPendingBlocks();
            context._clearPendingActivation();
        }
        this._executionContexts.length = 0;
        for (const type in this._eventBlocks) {
            this._eventBlocks[type].length = 0;
        }
        this._allBlocks.length = 0;
    }
    /**
     * Executes a function in all blocks of a flow graph, starting with the event blocks.
     * @param visitor the function to execute.
     */
    visitAllBlocks(visitor) {
        const visitList = [];
        const idsAddedToVisitList = new Set();
        for (const type in this._eventBlocks) {
            for (const block of this._eventBlocks[type]) {
                visitList.push(block);
                idsAddedToVisitList.add(block.uniqueId);
            }
        }
        while (visitList.length > 0) {
            const block = visitList.pop();
            visitor(block);
            for (const dataIn of block.dataInputs) {
                for (const connection of dataIn._connectedPoint) {
                    if (!idsAddedToVisitList.has(connection._ownerBlock.uniqueId)) {
                        visitList.push(connection._ownerBlock);
                        idsAddedToVisitList.add(connection._ownerBlock.uniqueId);
                    }
                }
            }
            if (block instanceof FlowGraphExecutionBlock) {
                for (const signalOut of block.signalOutputs) {
                    for (const connection of signalOut._connectedPoint) {
                        if (!idsAddedToVisitList.has(connection._ownerBlock.uniqueId)) {
                            visitList.push(connection._ownerBlock);
                            idsAddedToVisitList.add(connection._ownerBlock.uniqueId);
                        }
                    }
                }
            }
        }
    }
    /**
     * Validates the flow graph and returns all issues found.
     * Uses the tracked block list for complete validation including unreachable block detection.
     * @returns The validation result containing errors and warnings.
     */
    validate() {
        return ValidateFlowGraphWithBlockList(this, this._allBlocks);
    }
    /**
     * Serializes a graph
     * @param serializationObject the object to write the values in
     * @param valueSerializeFunction a function to serialize complex values
     */
    serialize(serializationObject = {}, valueSerializeFunction) {
        serializationObject.name = this.name;
        serializationObject.uniqueId = this.uniqueId;
        if (this.metadata !== undefined) {
            serializationObject.metadata = this.metadata;
        }
        serializationObject.allBlocks = [];
        // Collect all blocks: traversal-reachable ones plus any registered
        // orphans in _allBlocks (e.g. disconnected blocks in the editor).
        const seen = new Set();
        const serializeBlock = (block) => {
            if (seen.has(block.uniqueId)) {
                return;
            }
            seen.add(block.uniqueId);
            const serializedBlock = {};
            block.serialize(serializedBlock);
            serializationObject.allBlocks.push(serializedBlock);
        };
        this.visitAllBlocks(serializeBlock);
        for (const block of this._allBlocks) {
            serializeBlock(block);
        }
        serializationObject.executionContexts = [];
        for (const context of this._executionContexts) {
            const serializedContext = {};
            context.serialize(serializedContext, valueSerializeFunction);
            serializationObject.executionContexts.push(serializedContext);
        }
        if (this._referenceProvenance) {
            const nodes = this._scene.getNodes();
            for (let index = 0; index < this._referenceProvenance.length; index++) {
                const [uniqueId, location] = this._referenceProvenance[index];
                const candidates = nodes.filter((candidate) => candidate.uniqueId === uniqueId && candidate.getClassName() === location.className);
                const node = candidates.find((candidate) => candidate.id === location.id && candidate.name === location.name) ??
                    candidates.find((candidate) => candidate.id === location.id) ??
                    candidates.find((candidate) => candidate.name === location.name) ??
                    (candidates.length === 1 ? candidates[0] : undefined);
                if (!node) {
                    continue;
                }
                const sameClassNodes = nodes.filter((candidate) => candidate.getClassName() === node.getClassName());
                this._referenceProvenance[index] = [
                    node.uniqueId,
                    {
                        id: node.id,
                        name: node.name,
                        className: node.getClassName(),
                        idIndex: sameClassNodes.filter((candidate) => candidate.id === node.id).indexOf(node),
                        nameIndex: sameClassNodes.filter((candidate) => candidate.name === node.name).indexOf(node),
                        sceneUid: this._scene.uid,
                    },
                ];
            }
            serializationObject.referenceProvenance = this._referenceProvenance;
        }
        else {
            delete serializationObject.referenceProvenance;
        }
    }
    /**
     * Retains serialized scene-reference provenance for subsequent graph serialization.
     * @internal
     * @param provenance serialized scene-reference provenance
     */
    _setReferenceProvenance(provenance) {
        this._referenceProvenance = provenance;
    }
    /**
     * Launches the flow graph editor for this graph.
     * The editor is lazy-loaded from {@link FlowGraph.EditorURL} the first time it is used.
     * @param config defines the configuration of the editor
     * @returns a promise fulfilled when the editor is visible
     */
    // eslint-disable-next-line @typescript-eslint/naming-convention
    async edit(config) {
        return await new Promise((resolve) => {
            this._BJSFLOWGRAPHEDITOR = this._BJSFLOWGRAPHEDITOR || this._getGlobalFlowGraphEditor();
            if (typeof this._BJSFLOWGRAPHEDITOR === "undefined") {
                const editorUrl = config && config.editorURL ? config.editorURL : FlowGraph.EditorURL;
                // Load the editor bundle and add it to the DOM.
                Tools.LoadBabylonScript(editorUrl, () => {
                    this._BJSFLOWGRAPHEDITOR = this._BJSFLOWGRAPHEDITOR || this._getGlobalFlowGraphEditor();
                    this._createFlowGraphEditor(config?.flowGraphEditorConfig);
                    resolve();
                });
            }
            else {
                this._createFlowGraphEditor(config?.flowGraphEditorConfig);
                resolve();
            }
        });
    }
    /**
     * Creates the flow graph editor window.
     * @param additionalConfig additional configuration forwarded to `FlowGraphEditor.Show()`
     */
    _createFlowGraphEditor(additionalConfig) {
        const editorConfig = {
            flowGraph: this,
            hostScene: this._scene,
            // edit() always targets the developer's own live graph and scene, so the editor should
            // attach to that scene instead of spinning up a throwaway preview scene. A caller can
            // still override this via additionalConfig.
            attachToLiveScene: true,
            ...additionalConfig,
        };
        this._BJSFLOWGRAPHEDITOR.FlowGraphEditor.Show(editorConfig);
    }
}
/**
 * Define the URL to load the flow graph editor script from.
 */
FlowGraph.EditorURL = `${Tools._DefaultCdnUrl}/v${AbstractEngine.Version}/flowGraphEditor/babylon.flowGraphEditor.js`;

/** This file must only contain pure code and pure imports */
/**
 * Prefix used by the default event-reference format.
 *
 * A host that maps behavior graphs onto its own object model (for example the glTF
 * `KHR_interactivity` loader) supplies its own format through {@link IFlowGraphHostResolver}.
 */
const FlowGraphDefaultEventReferencePrefix = "flowgraph://events/";
/**
 * Builds the default reference for an event source key.
 * @param key the event source key (e.g. `"sceneReady"`, `"sceneTick"`, or a custom event id)
 * @returns the event reference
 */
function GetDefaultEventReference(key) {
    return FlowGraphDefaultEventReferencePrefix + key;
}
/**
 * Extracts the event source key from a default-format event reference.
 * @param reference the value to decode
 * @returns the event source key, or `undefined` when the value is not an event reference
 */
function GetDefaultEventReferenceKey(reference) {
    return reference.startsWith(FlowGraphDefaultEventReferencePrefix) ? reference.substring(FlowGraphDefaultEventReferencePrefix.length) : undefined;
}

/**
 * Audio engine created by coordinators when no audio engine exists. It is shared by all coordinators
 * that need a fallback engine and disposed when the last of them is disposed.
 */
let FallbackAudioEnginePromise = null;
let FallbackAudioEngine = null;
let FallbackAudioEngineUsers = 0;
function DisposeUnusedFallbackAudioEngine() {
    if (FallbackAudioEngineUsers > 0 || !FallbackAudioEngine) {
        return;
    }
    const engine = FallbackAudioEngine;
    FallbackAudioEngine = null;
    FallbackAudioEnginePromise = null;
    engine.dispose();
}
async function GetFallbackAudioEngineAsync() {
    if (!FallbackAudioEnginePromise) {
        FallbackAudioEnginePromise = (async () => {
            try {
                const { CreateAudioEngineAsync } = await import('./webAudioEngine-D9zctWDY.esm.js');
                const engine = await CreateAudioEngineAsync();
                FallbackAudioEngine = engine;
                // All users may have been disposed while the engine was being created.
                DisposeUnusedFallbackAudioEngine();
                return engine;
            }
            catch (e) {
                FallbackAudioEnginePromise = null;
                throw e;
            }
        })();
    }
    return await FallbackAudioEnginePromise;
}
/**
 * This class holds all of the existing flow graphs and is responsible for creating new ones.
 * It also handles starting/stopping multiple graphs and communication between them through an Event Coordinator
 * This is the entry point for the flow graph system.
 * @experimental This class is still in development and is subject to change.
 */
class FlowGraphCoordinator {
    /**
     * Observable raised when a flow graph is added to any coordinator. Used by the inspector to keep
     * the flow graph list in sync. The payload is the newly added flow graph.
     */
    static get OnFlowGraphAddedObservable() {
        return this._OnFlowGraphAddedObservable;
    }
    /**
     * Observable raised when a flow graph is removed from any coordinator. Used by the inspector to keep
     * the flow graph list in sync. The payload is the removed flow graph.
     */
    static get OnFlowGraphRemovedObservable() {
        return this._OnFlowGraphRemovedObservable;
    }
    constructor(
    /**
     * the configuration of the block
     */
    config) {
        this.config = config;
        /**
         * When set to true (default) custom events will be dispatched synchronously.
         * This means that the events will be dispatched immediately when they are triggered.
         */
        this.dispatchEventsSynchronously = true;
        this._flowGraphs = [];
        this._customEventsMap = new Map();
        this._soundAssets = new Map();
        this._usesFallbackAudioEngine = false;
        /**
         * Observable raised with the name of a sound asset when its loaded sound changes,
         * i.e. when the asset finishes loading, is replaced or is removed.
         */
        this.onSoundAssetChangedObservable = new Observable();
        this._eventExecutionCounter = new Map();
        this._executeOnNextFrame = [];
        this._eventUniqueId = 0;
        /**
         * Stack of custom-event dispatches currently in progress. Each entry pairs the
         * dispatched event id with the Observable's EventState so that
         * `event/stopPropagation` can stop the remaining handlers of an in-flight
         * dispatch. A stack (rather than a single value) tolerates re-entrant
         * dispatching, e.g. an event handler synchronously sending another event.
         * @internal
         */
        this._eventDispatchStack = [];
        this._attachToScene(this.config.scene);
    }
    _attachToScene(scene) {
        // When the scene is disposed, dispose all graphs currently running on it.
        this._disposeObserver = scene.onDisposeObservable.add(() => {
            this.dispose();
        });
        this._onBeforeRenderObserver = scene.onBeforeRenderObservable.add(() => {
            // Reset the event execution counter at the beginning of each frame.
            this._eventExecutionCounter.clear();
            // duplicate the _executeOnNextFrame array to avoid modifying it while iterating over it
            const executeOnNextFrame = this._executeOnNextFrame.slice(0);
            if (executeOnNextFrame.length) {
                // Execute the events that were triggered on the next frame.
                for (const event of executeOnNextFrame) {
                    this.notifyCustomEvent(event.id, event.data, false);
                    // remove the event from the array
                    const index = this._executeOnNextFrame.findIndex((e) => e.uniqueId === event.uniqueId);
                    if (index !== -1) {
                        this._executeOnNextFrame.splice(index, 1);
                    }
                }
            }
        });
        // Add itself to the SceneCoordinators list for the Inspector.
        let coordinators = FlowGraphCoordinator.SceneCoordinators.get(scene);
        if (!coordinators) {
            coordinators = [];
            FlowGraphCoordinator.SceneCoordinators.set(scene, coordinators);
        }
        coordinators.push(this);
    }
    _detachFromScene(scene) {
        this._disposeObserver.remove();
        this._onBeforeRenderObserver.remove();
        const coordinators = FlowGraphCoordinator.SceneCoordinators.get(scene);
        if (!coordinators) {
            return;
        }
        const index = coordinators.indexOf(this);
        if (index !== -1) {
            coordinators.splice(index, 1);
        }
    }
    /**
     * Reattaches this coordinator's lifecycle observers to another scene.
     * @param scene new scene owned by the coordinator
     * @param updateGraphs whether existing graphs should also be reattached
     * @internal
     */
    _setScene(scene, updateGraphs = true) {
        const previousScene = this.config.scene;
        if (scene === previousScene) {
            return;
        }
        this._detachFromScene(previousScene);
        this.config.scene = scene;
        if (updateGraphs) {
            for (const graph of this._flowGraphs) {
                graph.setScene(scene);
            }
        }
        this._attachToScene(scene);
    }
    /**
     * Creates a new flow graph and adds it to the list of existing flow graphs
     * @param name - optional name for the new graph. If not provided, an auto-generated name is used.
     * @returns a new flow graph
     */
    createGraph(name) {
        const graphName = name ?? `Graph ${this._flowGraphs.length + 1}`;
        const graph = new FlowGraph({ scene: this.config.scene, coordinator: this, name: graphName });
        this._flowGraphs.push(graph);
        FlowGraphCoordinator._OnFlowGraphAddedObservable.notifyObservers(graph);
        return graph;
    }
    /**
     * Removes a flow graph from the list of existing flow graphs and disposes it
     * @param graph the graph to remove
     */
    removeGraph(graph) {
        const index = this._flowGraphs.indexOf(graph);
        if (index !== -1) {
            graph.dispose();
            this._flowGraphs.splice(index, 1);
            FlowGraphCoordinator._OnFlowGraphRemovedObservable.notifyObservers(graph);
        }
    }
    /**
     * Starts all graphs
     */
    start() {
        for (const graph of this._flowGraphs) {
            graph.start();
        }
    }
    /**
     * Disposes all graphs
     */
    dispose() {
        for (const graph of this._flowGraphs) {
            graph.dispose();
            FlowGraphCoordinator._OnFlowGraphRemovedObservable.notifyObservers(graph);
        }
        this._flowGraphs.length = 0;
        for (const entry of this._soundAssets.values()) {
            entry.sound?.dispose();
        }
        this._soundAssets.clear();
        this.onSoundAssetChangedObservable.clear();
        if (this._usesFallbackAudioEngine) {
            this._usesFallbackAudioEngine = false;
            FallbackAudioEngineUsers--;
            DisposeUnusedFallbackAudioEngine();
        }
        this._detachFromScene(this.config.scene);
    }
    /**
     * Gets the sound assets declared on this coordinator.
     * Declared sound assets are serialized with the coordinator.
     */
    get soundAssets() {
        return Array.from(this._soundAssets.values(), (entry) => ({ ...entry.asset }));
    }
    /**
     * Gets the loaded sound of a declared sound asset.
     * @param name the name of the sound asset
     * @returns the loaded sound, or null if the asset is not declared or not loaded yet
     */
    getSoundAsset(name) {
        return this._soundAssets.get(name)?.sound ?? null;
    }
    /**
     * Declares a sound asset on this coordinator and loads its sound.
     * An existing asset with the same name is replaced and its sound is disposed, so audio blocks that
     * reference the asset by name will play the new sound.
     * If loading fails, the asset stays declared (and serialized) without a sound, and the error is rethrown.
     * @param asset the sound asset to declare
     * @param audioEngine the audio engine used to load the sound. When omitted, the most recently created audio engine is used.
     * If no audio engine exists, a fallback engine is created; it is shared between coordinators and disposed with the last coordinator using it.
     * @returns a promise that resolves with the loaded sound
     */
    async addSoundAssetAsync(asset, audioEngine) {
        // Copy the descriptor so that changes made by the caller while the sound loads do not affect this load.
        const entry = { asset: { name: asset.name, url: asset.url }, sound: null };
        const { name, url } = entry.asset;
        this.removeSoundAsset(name);
        this._soundAssets.set(name, entry);
        const { CreateSoundAsync, LastCreatedAudioEngine } = await import('./audioEngineV2-B2NgkrsV.esm.js');
        this._throwIfSoundAssetChanged(entry);
        let engine;
        if (audioEngine && audioEngine !== FallbackAudioEngine) {
            engine = audioEngine;
        }
        else {
            // A fallback engine is already listed by LastCreatedAudioEngine while it initializes, so join a pending
            // fallback before treating the last created engine as owned by someone else. Once the fallback is ready,
            // an engine created later by the application takes precedence.
            const isFallbackPending = !!FallbackAudioEnginePromise && !FallbackAudioEngine;
            const lastEngine = audioEngine ?? (isFallbackPending ? null : LastCreatedAudioEngine());
            if (lastEngine && lastEngine !== FallbackAudioEngine) {
                engine = lastEngine;
            }
            else {
                if (!this._usesFallbackAudioEngine) {
                    this._usesFallbackAudioEngine = true;
                    FallbackAudioEngineUsers++;
                }
                engine = await GetFallbackAudioEngineAsync();
                this._throwIfSoundAssetChanged(entry);
            }
        }
        const sound = await CreateSoundAsync(name, url, {}, engine);
        if (this._soundAssets.get(name) !== entry) {
            sound.dispose();
            this._throwIfSoundAssetChanged(entry);
        }
        entry.sound = sound;
        this.onSoundAssetChangedObservable.notifyObservers(name);
        return sound;
    }
    _throwIfSoundAssetChanged(entry) {
        if (this._soundAssets.get(entry.asset.name) !== entry) {
            throw new Error(`Sound asset "${entry.asset.name}" was removed or replaced before it finished loading.`);
        }
    }
    /**
     * Removes a declared sound asset and disposes its sound.
     * @param name the name of the sound asset to remove
     */
    removeSoundAsset(name) {
        const entry = this._soundAssets.get(name);
        if (!entry) {
            return;
        }
        entry.sound?.dispose();
        this._soundAssets.delete(name);
        this.onSoundAssetChangedObservable.notifyObservers(name);
    }
    /**
     * Serializes this coordinator to a JSON object.
     * @param serializationObject the object to serialize to
     * @param valueSerializeFunction the function to use to serialize the value
     */
    serialize(serializationObject, valueSerializeFunction) {
        serializationObject._flowGraphs = [];
        for (const graph of this._flowGraphs) {
            const serializedGraph = {};
            graph.serialize(serializedGraph, valueSerializeFunction);
            serializationObject._flowGraphs.push(serializedGraph);
        }
        serializationObject.dispatchEventsSynchronously = this.dispatchEventsSynchronously;
        if (this._soundAssets.size > 0) {
            serializationObject.soundAssets = this.soundAssets;
        }
        else {
            delete serializationObject.soundAssets;
        }
        delete serializationObject.referenceProvenance;
    }
    /**
     * Gets the list of flow graphs
     */
    get flowGraphs() {
        return this._flowGraphs;
    }
    /**
     * Get an observable that will be notified when the event with the given id is fired.
     * @param id the id of the event
     * @returns the observable for the event
     */
    getCustomEventObservable(id) {
        let observable = this._customEventsMap.get(id);
        if (!observable) {
            // receive event is initialized before scene start, so no need to notify if triggered. but possible!
            observable = new Observable( /*undefined, true*/);
            this._customEventsMap.set(id, observable);
        }
        return observable;
    }
    /**
     * Notifies the observable for the given event id with the given data.
     * @param id the id of the event
     * @param data the data to send with the event
     * @param async if true, the event will be dispatched asynchronously
     */
    notifyCustomEvent(id, data, async = !this.dispatchEventsSynchronously) {
        if (async) {
            this._executeOnNextFrame.push({ id, data, uniqueId: this._eventUniqueId++ });
            return;
        }
        // check if we are not exceeding the max number of events
        if (this._eventExecutionCounter.has(id)) {
            const count = this._eventExecutionCounter.get(id);
            this._eventExecutionCounter.set(id, count + 1);
            if (count >= FlowGraphCoordinator.MaxEventTypeExecutionPerFrame) {
                if (count === FlowGraphCoordinator.MaxEventTypeExecutionPerFrame) {
                    Logger.Warn(`FlowGraphCoordinator: Too many executions of event "${id}".`);
                }
                return;
            }
        }
        else {
            this._eventExecutionCounter.set(id, 1);
        }
        const observable = this._customEventsMap.get(id);
        if (observable) {
            observable.notifyObservers(data);
        }
    }
    /**
     * @internal
     * Marks the beginning of a custom-event dispatch. Called by event receiver
     * blocks from within their Observable callback so that the dispatch's
     * EventState becomes reachable by `event/stopPropagation` while the receiver
     * flow executes synchronously.
     * @param eventId the id of the event being dispatched
     * @param state the Observable EventState for this dispatch
     */
    _beginEventDispatch(eventId, state) {
        this._eventDispatchStack.push({ eventId, state, propagationStopped: false });
    }
    /**
     * @internal
     * Marks the end of the most recent custom-event dispatch started with
     * {@link _beginEventDispatch}.
     */
    _endEventDispatch() {
        return this._eventDispatchStack.pop();
    }
    /**
     * Stops the propagation of an in-flight custom event, preventing any event
     * handler nodes that have not been activated yet from running for the current
     * dispatch.
     *
     * The `event` argument is the opaque event reference produced by an event block on its `event`
     * output. If it does not reference an event that is currently being dispatched, this is a no-op.
     *
     * Babylon custom events have no scene-graph propagation layer, so there are
     * no transitive activations to cancel when `stopImmediate` is false. When it
     * is true, the remaining handlers in the Observable dispatch are skipped.
     * @param event the event reference to stop propagation for
     * @param stopImmediate whether to also stop remaining immediate handlers
     */
    stopEventPropagation(event, stopImmediate) {
        if (typeof event !== "string") {
            return;
        }
        const decode = this.config.hostResolver?.decodeEventReference ?? GetDefaultEventReferenceKey;
        const eventId = decode(event);
        if (eventId === undefined) {
            return;
        }
        // Find the most recent matching in-flight dispatch and skip its remaining observers.
        for (let i = this._eventDispatchStack.length - 1; i >= 0; i--) {
            if (this._eventDispatchStack[i].eventId === eventId) {
                this._eventDispatchStack[i].propagationStopped = true;
                if (stopImmediate) {
                    this._eventDispatchStack[i].state.skipNextObservers = true;
                }
                return;
            }
        }
    }
    /**
     * @internal
     * Encodes an event source key as the opaque reference exposed on an event block's `event`
     * output, delegating to the host resolver when one is configured.
     * @param key the event source key
     * @returns the event reference
     */
    _getEventReference(key) {
        const encode = this.config.hostResolver?.encodeEventReference;
        return encode ? encode(key) : GetDefaultEventReference(key);
    }
}
/**
 * The maximum number of events per type.
 * This is used to limit the number of events that can be created in a single scene.
 * This is to prevent infinite loops.
 */
FlowGraphCoordinator.MaxEventsPerType = 30;
/**
 * The maximum number of execution of a specific event in a single frame.
 */
FlowGraphCoordinator.MaxEventTypeExecutionPerFrame = 30;
/**
 * @internal
 * A list of all the coordinators per scene. Will be used by the inspector
 */
FlowGraphCoordinator.SceneCoordinators = new Map();
FlowGraphCoordinator._OnFlowGraphAddedObservable = new Observable();
FlowGraphCoordinator._OnFlowGraphRemovedObservable = new Observable();

/**
 * Any external module that wishes to add a new block to the flow graph can add to this object using the helper function.
 */
const CustomBlocks = {};
/**
 * Reverse lookup: short block name → full "module/blockName" key, for O(1) fallback.
 */
const ShortNameToFullKey = {};
/**
 * If you want to add a new block to the block factory, you should use this function.
 * Please be sure to choose a unique name and define the responsible module.
 * @param module the name of the module that is responsible for the block
 * @param blockName the name of the block. This should be unique.
 * @param factory an async factory function to generate the block
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function addToBlockFactory(module, blockName, factory) {
    const fullKey = `${module}/${blockName}`;
    CustomBlocks[fullKey] = factory;
    ShortNameToFullKey[blockName] = fullKey;
}
function _IsFlowGraphBlockConstructor(value) {
    return typeof value === "function" && value.prototype instanceof FlowGraphBlock;
}
async function _LoadBlock(modulePromise, blockName) {
    const module = await modulePromise;
    let block;
    let register;
    for (const [exportName, value] of Object.entries(module)) {
        if (exportName === blockName && _IsFlowGraphBlockConstructor(value)) {
            block = value;
        }
        else if (exportName.startsWith("RegisterFlowGraph") && typeof value === "function") {
            register = value;
        }
    }
    if (!block || !register) {
        throw new Error(`Invalid FlowGraph block module for ${blockName}`);
    }
    register();
    if (blockName === "FlowGraphPlayAnimationBlock") {
        const { RegisterAnimationGroup } = await import('./animationGroup.pure-CN57HHGZ.esm.js');
        RegisterAnimationGroup();
    }
    return block;
}
/**
 * a function to get a factory function for a block.
 * @param blockName the block name to initialize. If the block comes from an external module, the name should be in the format "module/blockName"
 * @returns an async factory function that will return the block class when called.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function blockFactory(blockName) {
    switch (blockName) {
        case "FlowGraphPlayAnimationBlock" /* FlowGraphBlockNames.PlayAnimation */:
            return async () => await _LoadBlock(import('./flowGraphPlayAnimationBlock.pure-l6HEQI9-.esm.js'), "FlowGraphPlayAnimationBlock");
        case "FlowGraphStopAnimationBlock" /* FlowGraphBlockNames.StopAnimation */:
            return async () => await _LoadBlock(import('./flowGraphStopAnimationBlock.pure-cJ2qKe5x.esm.js'), "FlowGraphStopAnimationBlock");
        case "FlowGraphPauseAnimationBlock" /* FlowGraphBlockNames.PauseAnimation */:
            return async () => await _LoadBlock(import('./flowGraphPauseAnimationBlock.pure-GpaQsq-5.esm.js'), "FlowGraphPauseAnimationBlock");
        case "FlowGraphInterpolationBlock" /* FlowGraphBlockNames.ValueInterpolation */:
            return async () => await _LoadBlock(import('./flowGraphInterpolationBlock.pure-DVtJWS9N.esm.js'), "FlowGraphInterpolationBlock");
        case "FlowGraphSceneReadyEventBlock" /* FlowGraphBlockNames.SceneReadyEvent */:
            return async () => await _LoadBlock(import('./flowGraphSceneReadyEventBlock.pure-Cceq-ePt.esm.js'), "FlowGraphSceneReadyEventBlock");
        case "FlowGraphSceneTickEventBlock" /* FlowGraphBlockNames.SceneTickEvent */:
            return async () => await _LoadBlock(import('./flowGraphSceneTickEventBlock.pure-DZFCUjWW.esm.js'), "FlowGraphSceneTickEventBlock");
        case "FlowGraphSendCustomEventBlock" /* FlowGraphBlockNames.SendCustomEvent */:
            return async () => await _LoadBlock(import('./flowGraphSendCustomEventBlock.pure-DOpcfl7T.esm.js'), "FlowGraphSendCustomEventBlock");
        case "FlowGraphReceiveCustomEventBlock" /* FlowGraphBlockNames.ReceiveCustomEvent */:
            return async () => await _LoadBlock(import('./flowGraphReceiveCustomEventBlock.pure-Cy99XYmS.esm.js'), "FlowGraphReceiveCustomEventBlock");
        case "FlowGraphStopEventPropagationBlock" /* FlowGraphBlockNames.StopEventPropagation */:
            return async () => await _LoadBlock(import('./flowGraphStopEventPropagationBlock.pure-C7BdynWc.esm.js'), "FlowGraphStopEventPropagationBlock");
        case "FlowGraphMeshPickEventBlock" /* FlowGraphBlockNames.MeshPickEvent */:
            return async () => await _LoadBlock(import('./flowGraphMeshPickEventBlock.pure-D-cCnbDa.esm.js'), "FlowGraphMeshPickEventBlock");
        case "FlowGraphMeshIntersectionEventBlock" /* FlowGraphBlockNames.MeshIntersectionEvent */:
            return async () => await _LoadBlock(import('./flowGraphMeshIntersectionEventBlock.pure-OmbXqK68.esm.js'), "FlowGraphMeshIntersectionEventBlock");
        case "FlowGraphEBlock" /* FlowGraphBlockNames.E */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphEBlock");
        case "FlowGraphPIBlock" /* FlowGraphBlockNames.PI */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphPiBlock");
        case "FlowGraphTauBlock" /* FlowGraphBlockNames.Tau */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphTauBlock");
        case "FlowGraphInfBlock" /* FlowGraphBlockNames.Inf */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphInfBlock");
        case "FlowGraphNaNBlock" /* FlowGraphBlockNames.NaN */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphNaNBlock");
        case "FlowGraphRandomBlock" /* FlowGraphBlockNames.Random */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphRandomBlock");
        case "FlowGraphAddBlock" /* FlowGraphBlockNames.Add */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAddBlock");
        case "FlowGraphSubtractBlock" /* FlowGraphBlockNames.Subtract */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphSubtractBlock");
        case "FlowGraphMultiplyBlock" /* FlowGraphBlockNames.Multiply */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphMultiplyBlock");
        case "FlowGraphDivideBlock" /* FlowGraphBlockNames.Divide */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphDivideBlock");
        case "FlowGraphAbsBlock" /* FlowGraphBlockNames.Abs */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAbsBlock");
        case "FlowGraphSignBlock" /* FlowGraphBlockNames.Sign */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphSignBlock");
        case "FlowGraphTruncBlock" /* FlowGraphBlockNames.Trunc */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphTruncBlock");
        case "FlowGraphFloorBlock" /* FlowGraphBlockNames.Floor */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphFloorBlock");
        case "FlowGraphCeilBlock" /* FlowGraphBlockNames.Ceil */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphCeilBlock");
        case "FlowGraphRoundBlock" /* FlowGraphBlockNames.Round */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphRoundBlock");
        case "FlowGraphFractBlock" /* FlowGraphBlockNames.Fraction */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphFractionBlock");
        case "FlowGraphNegationBlock" /* FlowGraphBlockNames.Negation */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphNegationBlock");
        case "FlowGraphModuloBlock" /* FlowGraphBlockNames.Modulo */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphModuloBlock");
        case "FlowGraphMinBlock" /* FlowGraphBlockNames.Min */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphMinBlock");
        case "FlowGraphMaxBlock" /* FlowGraphBlockNames.Max */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphMaxBlock");
        case "FlowGraphClampBlock" /* FlowGraphBlockNames.Clamp */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphClampBlock");
        case "FlowGraphSaturateBlock" /* FlowGraphBlockNames.Saturate */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphSaturateBlock");
        case "FlowGraphMathInterpolationBlock" /* FlowGraphBlockNames.MathInterpolation */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphMathInterpolationBlock");
        case "FlowGraphMathSlerpBlock" /* FlowGraphBlockNames.MathSlerp */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphMathSlerpBlock");
        case "FlowGraphSmoothStepBlock" /* FlowGraphBlockNames.SmoothStep */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphMathSmoothStepBlock");
        case "FlowGraphRGBToOkLChBlock" /* FlowGraphBlockNames.RGBToOkLCh */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphRGBToOkLChBlock");
        case "FlowGraphRGBFromOkLChBlock" /* FlowGraphBlockNames.RGBFromOkLCh */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphRGBFromOkLChBlock");
        case "FlowGraphEqualityBlock" /* FlowGraphBlockNames.Equality */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphEqualityBlock");
        case "FlowGraphLessThanBlock" /* FlowGraphBlockNames.LessThan */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphLessThanBlock");
        case "FlowGraphLessThanOrEqualBlock" /* FlowGraphBlockNames.LessThanOrEqual */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphLessThanOrEqualBlock");
        case "FlowGraphGreaterThanBlock" /* FlowGraphBlockNames.GreaterThan */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphGreaterThanBlock");
        case "FlowGraphGreaterThanOrEqualBlock" /* FlowGraphBlockNames.GreaterThanOrEqual */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphGreaterThanOrEqualBlock");
        case "FlowGraphIsNaNBlock" /* FlowGraphBlockNames.IsNaN */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphIsNanBlock");
        case "FlowGraphIsInfBlock" /* FlowGraphBlockNames.IsInfinity */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphIsInfinityBlock");
        case "FlowGraphDegToRadBlock" /* FlowGraphBlockNames.DegToRad */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphDegToRadBlock");
        case "FlowGraphRadToDegBlock" /* FlowGraphBlockNames.RadToDeg */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphRadToDegBlock");
        case "FlowGraphSinBlock" /* FlowGraphBlockNames.Sin */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphSinBlock");
        case "FlowGraphCosBlock" /* FlowGraphBlockNames.Cos */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphCosBlock");
        case "FlowGraphTanBlock" /* FlowGraphBlockNames.Tan */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphTanBlock");
        case "FlowGraphASinBlock" /* FlowGraphBlockNames.Asin */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAsinBlock");
        case "FlowGraphACosBlock" /* FlowGraphBlockNames.Acos */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAcosBlock");
        case "FlowGraphATanBlock" /* FlowGraphBlockNames.Atan */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAtanBlock");
        case "FlowGraphATan2Block" /* FlowGraphBlockNames.Atan2 */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAtan2Block");
        case "FlowGraphSinhBlock" /* FlowGraphBlockNames.Sinh */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphSinhBlock");
        case "FlowGraphCoshBlock" /* FlowGraphBlockNames.Cosh */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphCoshBlock");
        case "FlowGraphTanhBlock" /* FlowGraphBlockNames.Tanh */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphTanhBlock");
        case "FlowGraphASinhBlock" /* FlowGraphBlockNames.Asinh */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAsinhBlock");
        case "FlowGraphACoshBlock" /* FlowGraphBlockNames.Acosh */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAcoshBlock");
        case "FlowGraphATanhBlock" /* FlowGraphBlockNames.Atanh */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphAtanhBlock");
        case "FlowGraphExponentialBlock" /* FlowGraphBlockNames.Exponential */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphExpBlock");
        case "FlowGraphLogBlock" /* FlowGraphBlockNames.Log */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphLogBlock");
        case "FlowGraphLog2Block" /* FlowGraphBlockNames.Log2 */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphLog2Block");
        case "FlowGraphLog10Block" /* FlowGraphBlockNames.Log10 */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphLog10Block");
        case "FlowGraphSquareRootBlock" /* FlowGraphBlockNames.SquareRoot */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphSquareRootBlock");
        case "FlowGraphPowerBlock" /* FlowGraphBlockNames.Power */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphPowerBlock");
        case "FlowGraphCubeRootBlock" /* FlowGraphBlockNames.CubeRoot */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphCubeRootBlock");
        case "FlowGraphBitwiseAndBlock" /* FlowGraphBlockNames.BitwiseAnd */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphBitwiseAndBlock");
        case "FlowGraphBitwiseOrBlock" /* FlowGraphBlockNames.BitwiseOr */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphBitwiseOrBlock");
        case "FlowGraphBitwiseNotBlock" /* FlowGraphBlockNames.BitwiseNot */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphBitwiseNotBlock");
        case "FlowGraphBitwiseXorBlock" /* FlowGraphBlockNames.BitwiseXor */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphBitwiseXorBlock");
        case "FlowGraphBitwiseLeftShiftBlock" /* FlowGraphBlockNames.BitwiseLeftShift */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphBitwiseLeftShiftBlock");
        case "FlowGraphBitwiseRightShiftBlock" /* FlowGraphBlockNames.BitwiseRightShift */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphBitwiseRightShiftBlock");
        case "FlowGraphLengthBlock" /* FlowGraphBlockNames.Length */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphLengthBlock");
        case "FlowGraphNormalizeBlock" /* FlowGraphBlockNames.Normalize */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphNormalizeBlock");
        case "FlowGraphDotBlock" /* FlowGraphBlockNames.Dot */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphDotBlock");
        case "FlowGraphCrossBlock" /* FlowGraphBlockNames.Cross */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphCrossBlock");
        case "FlowGraphRotate2DBlock" /* FlowGraphBlockNames.Rotate2D */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphRotate2DBlock");
        case "FlowGraphRotate3DBlock" /* FlowGraphBlockNames.Rotate3D */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphRotate3DBlock");
        case "FlowGraphTransposeBlock" /* FlowGraphBlockNames.Transpose */:
            return async () => await _LoadBlock(import('./flowGraphMatrixMathBlocks.pure-4a8RuzIU.esm.js'), "FlowGraphTransposeBlock");
        case "FlowGraphDeterminantBlock" /* FlowGraphBlockNames.Determinant */:
            return async () => await _LoadBlock(import('./flowGraphMatrixMathBlocks.pure-4a8RuzIU.esm.js'), "FlowGraphDeterminantBlock");
        case "FlowGraphInvertMatrixBlock" /* FlowGraphBlockNames.InvertMatrix */:
            return async () => await _LoadBlock(import('./flowGraphMatrixMathBlocks.pure-4a8RuzIU.esm.js'), "FlowGraphInvertMatrixBlock");
        case "FlowGraphMatrixMultiplicationBlock" /* FlowGraphBlockNames.MatrixMultiplication */:
            return async () => await _LoadBlock(import('./flowGraphMatrixMathBlocks.pure-4a8RuzIU.esm.js'), "FlowGraphMatrixMultiplicationBlock");
        case "FlowGraphBranchBlock" /* FlowGraphBlockNames.Branch */:
            return async () => await _LoadBlock(import('./flowGraphBranchBlock.pure-CQPUK_34.esm.js'), "FlowGraphBranchBlock");
        case "FlowGraphSetDelayBlock" /* FlowGraphBlockNames.SetDelay */:
            return async () => await _LoadBlock(import('./flowGraphSetDelayBlock.pure-BAt-Np07.esm.js'), "FlowGraphSetDelayBlock");
        case "FlowGraphCancelDelayBlock" /* FlowGraphBlockNames.CancelDelay */:
            return async () => await _LoadBlock(import('./flowGraphCancelDelayBlock.pure-DwCvLSjs.esm.js'), "FlowGraphCancelDelayBlock");
        case "FlowGraphCallCounterBlock" /* FlowGraphBlockNames.CallCounter */:
            return async () => await _LoadBlock(import('./flowGraphCounterBlock.pure-DotX3Ohw.esm.js'), "FlowGraphCallCounterBlock");
        case "FlowGraphDebounceBlock" /* FlowGraphBlockNames.Debounce */:
            return async () => await _LoadBlock(import('./flowGraphDebounceBlock.pure-5i4uLByi.esm.js'), "FlowGraphDebounceBlock");
        case "FlowGraphThrottleBlock" /* FlowGraphBlockNames.Throttle */:
            return async () => await _LoadBlock(import('./flowGraphThrottleBlock.pure-DgA-s8Be.esm.js'), "FlowGraphThrottleBlock");
        case "FlowGraphDoNBlock" /* FlowGraphBlockNames.DoN */:
            return async () => await _LoadBlock(import('./flowGraphDoNBlock.pure-AeYsUNxq.esm.js'), "FlowGraphDoNBlock");
        case "FlowGraphFlipFlopBlock" /* FlowGraphBlockNames.FlipFlop */:
            return async () => await _LoadBlock(import('./flowGraphFlipFlopBlock.pure-ClrWMDT8.esm.js'), "FlowGraphFlipFlopBlock");
        case "FlowGraphForLoopBlock" /* FlowGraphBlockNames.ForLoop */:
            return async () => await _LoadBlock(import('./flowGraphForLoopBlock.pure-DZoliTDU.esm.js'), "FlowGraphForLoopBlock");
        case "FlowGraphMultiGateBlock" /* FlowGraphBlockNames.MultiGate */:
            return async () => await _LoadBlock(import('./flowGraphMultiGateBlock.pure-CXqtGDBn.esm.js'), "FlowGraphMultiGateBlock");
        case "FlowGraphSequenceBlock" /* FlowGraphBlockNames.Sequence */:
            return async () => await _LoadBlock(import('./flowGraphSequenceBlock.pure-4NWN1vYA.esm.js'), "FlowGraphSequenceBlock");
        case "FlowGraphSwitchBlock" /* FlowGraphBlockNames.Switch */:
            return async () => await _LoadBlock(import('./flowGraphSwitchBlock.pure-f_Bov7bg.esm.js'), "FlowGraphSwitchBlock");
        case "FlowGraphWaitAllBlock" /* FlowGraphBlockNames.WaitAll */:
            return async () => await _LoadBlock(import('./flowGraphWaitAllBlock.pure-BXOL1ae7.esm.js'), "FlowGraphWaitAllBlock");
        case "FlowGraphWhileLoopBlock" /* FlowGraphBlockNames.WhileLoop */:
            return async () => await _LoadBlock(import('./flowGraphWhileLoopBlock.pure-BN8Ja1LP.esm.js'), "FlowGraphWhileLoopBlock");
        case "FlowGraphConsoleLogBlock" /* FlowGraphBlockNames.ConsoleLog */:
            return async () => await _LoadBlock(import('./flowGraphConsoleLogBlock.pure-Bo0eEEB6.esm.js'), "FlowGraphConsoleLogBlock");
        case "FlowGraphConditionalBlock" /* FlowGraphBlockNames.Conditional */:
            return async () => await _LoadBlock(import('./flowGraphConditionalDataBlock.pure-BWGDaDaJ.esm.js'), "FlowGraphConditionalDataBlock");
        case "FlowGraphConstantBlock" /* FlowGraphBlockNames.Constant */:
            return async () => await _LoadBlock(import('./flowGraphConstantBlock.pure-mnGzF09P.esm.js'), "FlowGraphConstantBlock");
        case "FlowGraphTransformCoordinatesSystemBlock" /* FlowGraphBlockNames.TransformCoordinatesSystem */:
            return async () => await _LoadBlock(import('./flowGraphTransformCoordinatesSystemBlock.pure-BmIdCh-m.esm.js'), "FlowGraphTransformCoordinatesSystemBlock");
        case "FlowGraphGetAssetBlock" /* FlowGraphBlockNames.GetAsset */:
            return async () => await _LoadBlock(import('./flowGraphGetAssetBlock.pure-0yqM0qtV.esm.js'), "FlowGraphGetAssetBlock");
        case "FlowGraphGetPropertyBlock" /* FlowGraphBlockNames.GetProperty */:
            return async () => await _LoadBlock(import('./flowGraphGetPropertyBlock.pure-ajgeFpcA.esm.js'), "FlowGraphGetPropertyBlock");
        case "FlowGraphSetPropertyBlock" /* FlowGraphBlockNames.SetProperty */:
            return async () => await _LoadBlock(import('./flowGraphSetPropertyBlock.pure-BtXv84Kl.esm.js'), "FlowGraphSetPropertyBlock");
        case "FlowGraphGetVariableBlock" /* FlowGraphBlockNames.GetVariable */:
            return async () => await _LoadBlock(import('./flowGraphGetVariableBlock.pure-C3TYh_wF.esm.js'), "FlowGraphGetVariableBlock");
        case "FlowGraphSetVariableBlock" /* FlowGraphBlockNames.SetVariable */:
            return async () => await _LoadBlock(import('./flowGraphSetVariableBlock.pure-CGKZgmzy.esm.js'), "FlowGraphSetVariableBlock");
        case "FlowGraphJsonPointerParserBlock" /* FlowGraphBlockNames.JsonPointerParser */:
            return async () => await _LoadBlock(import('./flowGraphJsonPointerParserBlock.pure-Bsln_7xa.esm.js'), "FlowGraphJsonPointerParserBlock");
        case "FlowGraphLeadingZerosBlock" /* FlowGraphBlockNames.LeadingZeros */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphLeadingZerosBlock");
        case "FlowGraphTrailingZerosBlock" /* FlowGraphBlockNames.TrailingZeros */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphTrailingZerosBlock");
        case "FlowGraphOneBitsCounterBlock" /* FlowGraphBlockNames.OneBitsCounter */:
            return async () => await _LoadBlock(import('./flowGraphMathBlocks.pure-BLQKQYqB.esm.js'), "FlowGraphOneBitsCounterBlock");
        case "FlowGraphCombineVector2Block" /* FlowGraphBlockNames.CombineVector2 */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphCombineVector2Block");
        case "FlowGraphCombineVector3Block" /* FlowGraphBlockNames.CombineVector3 */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphCombineVector3Block");
        case "FlowGraphCombineVector4Block" /* FlowGraphBlockNames.CombineVector4 */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphCombineVector4Block");
        case "FlowGraphCombineMatrixBlock" /* FlowGraphBlockNames.CombineMatrix */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphCombineMatrixBlock");
        case "FlowGraphCombineMatrix2DBlock" /* FlowGraphBlockNames.CombineMatrix2D */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphCombineMatrix2DBlock");
        case "FlowGraphCombineMatrix3DBlock" /* FlowGraphBlockNames.CombineMatrix3D */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphCombineMatrix3DBlock");
        case "FlowGraphExtractVector2Block" /* FlowGraphBlockNames.ExtractVector2 */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphExtractVector2Block");
        case "FlowGraphExtractVector3Block" /* FlowGraphBlockNames.ExtractVector3 */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphExtractVector3Block");
        case "FlowGraphExtractVector4Block" /* FlowGraphBlockNames.ExtractVector4 */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphExtractVector4Block");
        case "FlowGraphExtractMatrixBlock" /* FlowGraphBlockNames.ExtractMatrix */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphExtractMatrixBlock");
        case "FlowGraphExtractMatrix2DBlock" /* FlowGraphBlockNames.ExtractMatrix2D */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphExtractMatrix2DBlock");
        case "FlowGraphExtractMatrix3DBlock" /* FlowGraphBlockNames.ExtractMatrix3D */:
            return async () => await _LoadBlock(import('./flowGraphMathCombineExtractBlocks.pure-_Xumy4Ik.esm.js'), "FlowGraphExtractMatrix3DBlock");
        case "FlowGraphTransformVectorBlock" /* FlowGraphBlockNames.TransformVector */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphTransformBlock");
        case "FlowGraphTransformCoordinatesBlock" /* FlowGraphBlockNames.TransformCoordinates */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphTransformCoordinatesBlock");
        case "FlowGraphConjugateBlock" /* FlowGraphBlockNames.Conjugate */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphConjugateBlock");
        case "FlowGraphAngleBetweenBlock" /* FlowGraphBlockNames.AngleBetween */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphAngleBetweenBlock");
        case "FlowGraphQuaternionFromAxisAngleBlock" /* FlowGraphBlockNames.QuaternionFromAxisAngle */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphQuaternionFromAxisAngleBlock");
        case "FlowGraphAxisAngleFromQuaternionBlock" /* FlowGraphBlockNames.AxisAngleFromQuaternion */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphAxisAngleFromQuaternionBlock");
        case "FlowGraphQuaternionFromDirectionsBlock" /* FlowGraphBlockNames.QuaternionFromDirections */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphQuaternionFromDirectionsBlock");
        case "FlowGraphQuaternionFromUpForwardBlock" /* FlowGraphBlockNames.QuaternionFromUpForward */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphQuaternionFromUpForwardBlock");
        case "FlowGraphQuaternionFromAnglesBlock" /* FlowGraphBlockNames.QuaternionFromAngles */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphQuaternionFromAnglesBlock");
        case "FlowGraphVectorSlerpBlock" /* FlowGraphBlockNames.VectorSlerp */:
            return async () => await _LoadBlock(import('./flowGraphVectorMathBlocks.pure-CYdNtdGA.esm.js'), "FlowGraphVectorSlerpBlock");
        case "FlowGraphMatrixDecompose" /* FlowGraphBlockNames.MatrixDecompose */:
            return async () => await _LoadBlock(import('./flowGraphMatrixMathBlocks.pure-4a8RuzIU.esm.js'), "FlowGraphMatrixDecomposeBlock");
        case "FlowGraphMatrixCompose" /* FlowGraphBlockNames.MatrixCompose */:
            return async () => await _LoadBlock(import('./flowGraphMatrixMathBlocks.pure-4a8RuzIU.esm.js'), "FlowGraphMatrixComposeBlock");
        case "FlowGraphBooleanToFloat" /* FlowGraphBlockNames.BooleanToFloat */:
            return async () => await _LoadBlock(import('./flowGraphTypeToTypeBlocks.pure-C6_UPHIC.esm.js'), "FlowGraphBooleanToFloat");
        case "FlowGraphBooleanToInt" /* FlowGraphBlockNames.BooleanToInt */:
            return async () => await _LoadBlock(import('./flowGraphTypeToTypeBlocks.pure-C6_UPHIC.esm.js'), "FlowGraphBooleanToInt");
        case "FlowGraphFloatToBoolean" /* FlowGraphBlockNames.FloatToBoolean */:
            return async () => await _LoadBlock(import('./flowGraphTypeToTypeBlocks.pure-C6_UPHIC.esm.js'), "FlowGraphFloatToBoolean");
        case "FlowGraphIntToBoolean" /* FlowGraphBlockNames.IntToBoolean */:
            return async () => await _LoadBlock(import('./flowGraphTypeToTypeBlocks.pure-C6_UPHIC.esm.js'), "FlowGraphIntToBoolean");
        case "FlowGraphIntToFloat" /* FlowGraphBlockNames.IntToFloat */:
            return async () => await _LoadBlock(import('./flowGraphTypeToTypeBlocks.pure-C6_UPHIC.esm.js'), "FlowGraphIntToFloat");
        case "FlowGraphFloatToInt" /* FlowGraphBlockNames.FloatToInt */:
            return async () => await _LoadBlock(import('./flowGraphTypeToTypeBlocks.pure-C6_UPHIC.esm.js'), "FlowGraphFloatToInt");
        case "FlowGraphEasingBlock" /* FlowGraphBlockNames.Easing */:
            return async () => await _LoadBlock(import('./flowGraphEasingBlock.pure-B97nnmpe.esm.js'), "FlowGraphEasingBlock");
        case "FlowGraphBezierCurveEasing" /* FlowGraphBlockNames.BezierCurveEasing */:
            return async () => await _LoadBlock(import('./flowGraphBezierCurveEasingBlock.pure-BEXx6pj6.esm.js'), "FlowGraphBezierCurveEasingBlock");
        case "FlowGraphPointerOverEventBlock" /* FlowGraphBlockNames.PointerOverEvent */:
            return async () => await _LoadBlock(import('./flowGraphPointerOverEventBlock.pure-BaIm7Npb.esm.js'), "FlowGraphPointerOverEventBlock");
        case "FlowGraphPointerOutEventBlock" /* FlowGraphBlockNames.PointerOutEvent */:
            return async () => await _LoadBlock(import('./flowGraphPointerOutEventBlock.pure-Du3tjbmV.esm.js'), "FlowGraphPointerOutEventBlock");
        case "FlowGraphPointerDownEventBlock" /* FlowGraphBlockNames.PointerDownEvent */:
            return async () => await _LoadBlock(import('./flowGraphPointerDownEventBlock.pure-B_csZLzX.esm.js'), "FlowGraphPointerDownEventBlock");
        case "FlowGraphPointerUpEventBlock" /* FlowGraphBlockNames.PointerUpEvent */:
            return async () => await _LoadBlock(import('./flowGraphPointerUpEventBlock.pure-BADNEPGA.esm.js'), "FlowGraphPointerUpEventBlock");
        case "FlowGraphPointerMoveEventBlock" /* FlowGraphBlockNames.PointerMoveEvent */:
            return async () => await _LoadBlock(import('./flowGraphPointerMoveEventBlock.pure-Cdx5uiz5.esm.js'), "FlowGraphPointerMoveEventBlock");
        // Keyboard
        case "FlowGraphKeyDownEventBlock" /* FlowGraphBlockNames.KeyDownEvent */:
            return async () => await _LoadBlock(import('./flowGraphKeyDownEventBlock.pure-BrTK608J.esm.js'), "FlowGraphKeyDownEventBlock");
        case "FlowGraphKeyUpEventBlock" /* FlowGraphBlockNames.KeyUpEvent */:
            return async () => await _LoadBlock(import('./flowGraphKeyUpEventBlock.pure-DkC8v9IY.esm.js'), "FlowGraphKeyUpEventBlock");
        case "FlowGraphIsKeyPressedBlock" /* FlowGraphBlockNames.IsKeyPressed */:
            return async () => await _LoadBlock(import('./flowGraphIsKeyPressedBlock.pure-43YKsDyK.esm.js'), "FlowGraphIsKeyPressedBlock");
        case "FlowGraphContextBlock" /* FlowGraphBlockNames.Context */:
            return async () => await _LoadBlock(import('./flowGraphContextBlock.pure-MopYme0J.esm.js'), "FlowGraphContextBlock");
        case "FlowGraphArrayIndexBlock" /* FlowGraphBlockNames.ArrayIndex */:
            return async () => await _LoadBlock(import('./flowGraphArrayIndexBlock.pure-DKPaS0uQ.esm.js'), "FlowGraphArrayIndexBlock");
        case "FlowGraphCodeExecutionBlock" /* FlowGraphBlockNames.CodeExecution */:
            return async () => (await import('./flowGraphCodeExecutionBlock-BEEaMYVR.esm.js')).FlowGraphCodeExecutionBlock;
        case "FlowGraphIndexOfBlock" /* FlowGraphBlockNames.IndexOf */:
            return async () => await _LoadBlock(import('./flowGraphIndexOfBlock.pure-8i1RDLG9.esm.js'), "FlowGraphIndexOfBlock");
        case "FlowGraphFunctionReference" /* FlowGraphBlockNames.FunctionReference */:
            return async () => await _LoadBlock(import('./flowGraphFunctionReferenceBlock.pure-HKmVIQcB.esm.js'), "FlowGraphFunctionReferenceBlock");
        case "FlowGraphDataSwitchBlock" /* FlowGraphBlockNames.DataSwitch */:
            return async () => await _LoadBlock(import('./flowGraphDataSwitchBlock.pure-Dk-Z-6kM.esm.js'), "FlowGraphDataSwitchBlock");
        case "FlowGraphDebugBlock" /* FlowGraphBlockNames.DebugBlock */:
            return async () => await _LoadBlock(import('./flowGraphDebugBlock.pure-OgX-px62.esm.js'), "FlowGraphDebugBlock");
        // Physics
        case "FlowGraphPhysicsCollisionEventBlock" /* FlowGraphBlockNames.PhysicsCollisionEvent */:
            return async () => await _LoadBlock(import('./flowGraphPhysicsCollisionEventBlock.pure-IgVQVJdA.esm.js'), "FlowGraphPhysicsCollisionEventBlock");
        case "FlowGraphApplyForceBlock" /* FlowGraphBlockNames.PhysicsApplyForce */:
            return async () => await _LoadBlock(import('./flowGraphApplyForceBlock.pure-DnQipgDt.esm.js'), "FlowGraphApplyForceBlock");
        case "FlowGraphApplyImpulseBlock" /* FlowGraphBlockNames.PhysicsApplyImpulse */:
            return async () => await _LoadBlock(import('./flowGraphApplyImpulseBlock.pure-gdN5leFb.esm.js'), "FlowGraphApplyImpulseBlock");
        case "FlowGraphSetLinearVelocityBlock" /* FlowGraphBlockNames.PhysicsSetLinearVelocity */:
            return async () => await _LoadBlock(import('./flowGraphSetLinearVelocityBlock.pure-CVZf-iC8.esm.js'), "FlowGraphSetLinearVelocityBlock");
        case "FlowGraphSetAngularVelocityBlock" /* FlowGraphBlockNames.PhysicsSetAngularVelocity */:
            return async () => await _LoadBlock(import('./flowGraphSetAngularVelocityBlock.pure-mlNv-HR7.esm.js'), "FlowGraphSetAngularVelocityBlock");
        case "FlowGraphSetPhysicsMotionTypeBlock" /* FlowGraphBlockNames.PhysicsSetMotionType */:
            return async () => await _LoadBlock(import('./flowGraphSetPhysicsMotionTypeBlock.pure-CLdY-dBM.esm.js'), "FlowGraphSetPhysicsMotionTypeBlock");
        case "FlowGraphGetLinearVelocityBlock" /* FlowGraphBlockNames.PhysicsGetLinearVelocity */:
            return async () => await _LoadBlock(import('./flowGraphGetLinearVelocityBlock.pure-CdlzoitU.esm.js'), "FlowGraphGetLinearVelocityBlock");
        case "FlowGraphGetAngularVelocityBlock" /* FlowGraphBlockNames.PhysicsGetAngularVelocity */:
            return async () => await _LoadBlock(import('./flowGraphGetAngularVelocityBlock.pure-yD1iZZCV.esm.js'), "FlowGraphGetAngularVelocityBlock");
        case "FlowGraphGetPhysicsMassPropertiesBlock" /* FlowGraphBlockNames.PhysicsGetMassProperties */:
            return async () => await _LoadBlock(import('./flowGraphGetPhysicsMassPropertiesBlock.pure-CH1W7Ve6.esm.js'), "FlowGraphGetPhysicsMassPropertiesBlock");
        // Audio
        case "FlowGraphPlaySoundBlock" /* FlowGraphBlockNames.AudioPlaySound */:
            return async () => await _LoadBlock(import('./flowGraphPlaySoundBlock.pure-DNcKSAjC.esm.js'), "FlowGraphPlaySoundBlock");
        case "FlowGraphStopSoundBlock" /* FlowGraphBlockNames.AudioStopSound */:
            return async () => await _LoadBlock(import('./flowGraphStopSoundBlock.pure-DxAhAHuM.esm.js'), "FlowGraphStopSoundBlock");
        case "FlowGraphPauseSoundBlock" /* FlowGraphBlockNames.AudioPauseSound */:
            return async () => await _LoadBlock(import('./flowGraphPauseSoundBlock.pure-D_b2PQf3.esm.js'), "FlowGraphPauseSoundBlock");
        case "FlowGraphSetSoundVolumeBlock" /* FlowGraphBlockNames.AudioSetVolume */:
            return async () => await _LoadBlock(import('./flowGraphSetSoundVolumeBlock.pure-CPVEBJgp.esm.js'), "FlowGraphSetSoundVolumeBlock");
        case "FlowGraphSoundEndedEventBlock" /* FlowGraphBlockNames.AudioSoundEndedEvent */:
            return async () => await _LoadBlock(import('./flowGraphSoundEndedEventBlock.pure-A4K5Nukd.esm.js'), "FlowGraphSoundEndedEventBlock");
        case "FlowGraphGetSoundVolumeBlock" /* FlowGraphBlockNames.AudioGetVolume */:
            return async () => await _LoadBlock(import('./flowGraphGetSoundVolumeBlock.pure-CvIpiHUv.esm.js'), "FlowGraphGetSoundVolumeBlock");
        case "FlowGraphIsSoundPlayingBlock" /* FlowGraphBlockNames.AudioIsSoundPlaying */:
            return async () => await _LoadBlock(import('./flowGraphIsSoundPlayingBlock.pure-B21SDLQC.esm.js'), "FlowGraphIsSoundPlayingBlock");
        default:
            // check if the block is a custom block
            if (CustomBlocks[blockName]) {
                return CustomBlocks[blockName];
            }
            // Fallback: O(1) reverse lookup by short name (e.g. "FlowGraphGLTFDataProvider" → "KHR_interactivity/FlowGraphGLTFDataProvider")
            if (!blockName.includes("/")) {
                const fullKey = ShortNameToFullKey[blockName];
                if (fullKey && CustomBlocks[fullKey]) {
                    return CustomBlocks[fullKey];
                }
            }
            throw new Error(`Unknown block name ${blockName}`);
    }
}

function _CreateReferenceProvenanceParseFunction(baseValueParseFunction, provenance) {
    const locations = new Map();
    const provenanceIndexes = new Map();
    for (let provenanceIndex = 0; provenanceIndex < provenance.length; provenanceIndex++) {
        const [uniqueId, location] = provenance[provenanceIndex];
        const matchingLocations = locations.get(uniqueId) ?? [];
        matchingLocations.push(location);
        locations.set(uniqueId, matchingLocations);
        provenanceIndexes.set(location, provenanceIndex);
    }
    const resolve = (serializedValue, parsedValue, scene) => {
        if (Array.isArray(serializedValue)) {
            if (!Array.isArray(parsedValue) ||
                !serializedValue.every((entry) => entry && typeof entry === "object" && typeof entry.uniqueId === "number" && typeof entry.className === "string")) {
                return parsedValue;
            }
            let changed = false;
            const resolved = serializedValue.map((entry, index) => {
                const resolvedEntry = resolve(entry, parsedValue[index], scene);
                changed ||= resolvedEntry !== parsedValue[index];
                return resolvedEntry;
            });
            return changed ? resolved : parsedValue;
        }
        if (!serializedValue || typeof serializedValue !== "object" || typeof serializedValue.uniqueId !== "number" || typeof serializedValue.className !== "string") {
            return parsedValue;
        }
        const matchingLocations = locations.get(serializedValue.uniqueId);
        const location = matchingLocations?.find((candidate) => candidate.className === serializedValue.className && candidate.id === serializedValue.id && candidate.name === serializedValue.name) ??
            matchingLocations?.find((candidate) => candidate.className === serializedValue.className && candidate.id === serializedValue.id) ??
            matchingLocations?.find((candidate) => candidate.className === serializedValue.className && candidate.name === serializedValue.name) ??
            (matchingLocations?.length === 1 ? matchingLocations[0] : undefined);
        if (!location) {
            return parsedValue;
        }
        const nodes = scene.getNodes().filter((node) => node.getClassName() === location.className);
        let candidates = nodes.filter((node) => node.id === location.id);
        let index = location.idIndex;
        if (candidates.length === 0) {
            candidates = nodes.filter((node) => node.name === location.name);
            index = location.nameIndex;
        }
        const resolved = (location.sceneUid === scene.uid ? candidates.find((node) => node.uniqueId === serializedValue.uniqueId) : undefined) ?? candidates[index];
        if (!resolved) {
            return serializedValue;
        }
        const resolvedNodes = scene.getNodes().filter((node) => node.getClassName() === resolved.getClassName());
        provenance[provenanceIndexes.get(location)] = [
            resolved.uniqueId,
            {
                id: resolved.id,
                name: resolved.name,
                className: resolved.getClassName(),
                idIndex: resolvedNodes.filter((node) => node.id === resolved.id).indexOf(resolved),
                nameIndex: resolvedNodes.filter((node) => node.name === resolved.name).indexOf(resolved),
                sceneUid: scene.uid,
            },
        ];
        return resolved;
    };
    return (key, serializationObject, assetsContainer, scene) => resolve(serializationObject[key], baseValueParseFunction(key, serializationObject, assetsContainer, scene), scene);
}
function ParseCustomEventData(serializedEventData, valueParseFunction, assetsContainer, scene) {
    const eventData = Object.create(null);
    if (Array.isArray(serializedEventData)) {
        for (const serializedEntry of serializedEventData) {
            if (!serializedEntry?.eventData) {
                continue;
            }
            const entry = { type: getRichTypeByFlowGraphType(serializedEntry.type) };
            if (serializedEntry.value !== undefined) {
                entry.value = serializedEntry.value?.getClassName?.() ? serializedEntry.value : valueParseFunction("value", serializedEntry, assetsContainer, scene);
            }
            Object.defineProperty(eventData, serializedEntry.id, {
                configurable: true,
                enumerable: true,
                value: entry,
                writable: true,
            });
        }
        return eventData;
    }
    if (serializedEventData === null || typeof serializedEventData !== "object") {
        return eventData;
    }
    for (const eventKey of Object.keys(serializedEventData)) {
        const serializedEntry = serializedEventData[eventKey];
        if (serializedEntry === null || typeof serializedEntry !== "object") {
            continue;
        }
        const entry = { type: serializedEntry.type };
        if (serializedEntry.value !== undefined) {
            entry.value = serializedEntry.value?.getClassName?.() ? serializedEntry.value : valueParseFunction("value", serializedEntry, assetsContainer, scene);
        }
        Object.defineProperty(eventData, eventKey, {
            configurable: true,
            enumerable: true,
            value: entry,
            writable: true,
        });
    }
    return eventData;
}
/**
 * Parses a graph from a given serialization object
 * @param serializationObject the object where the values are written
 * @param options options for parsing the graph
 * @returns the parsed graph
 */
async function ParseFlowGraphAsync(serializationObject, options) {
    // get all classes types needed for the blocks using the block factory
    const resolvedClasses = await Promise.all(serializationObject.allBlocks.map(async (serializedBlock) => {
        const classFactory = blockFactory(serializedBlock.className);
        return await classFactory();
    }));
    // async will be used when we start using the block async factory
    return ParseFlowGraph(serializationObject, options, resolvedClasses);
}
/**
 * Parses a graph from a given serialization object
 * @param serializationObject the object where the values are written
 * @param options options for parsing the graph
 * @param resolvedClasses the resolved classes for the blocks
 * @returns the parsed graph
 */
function ParseFlowGraph(serializationObject, options, resolvedClasses) {
    const graph = options.coordinator.createGraph();
    // Restore graph identity from serialized data
    if (serializationObject.name) {
        graph.name = serializationObject.name;
    }
    if (serializationObject.uniqueId) {
        graph.uniqueId = serializationObject.uniqueId;
    }
    graph.metadata = serializationObject.metadata;
    const blocks = [];
    const baseValueParseFunction = options.valueParseFunction ?? defaultValueParseFunction;
    const serializedReferenceProvenance = options.referenceProvenance ?? serializationObject.referenceProvenance;
    const referenceProvenance = serializedReferenceProvenance?.map(([uniqueId, location]) => [uniqueId, { ...location }]);
    const valueParseFunction = referenceProvenance ? _CreateReferenceProvenanceParseFunction(baseValueParseFunction, referenceProvenance) : baseValueParseFunction;
    if (referenceProvenance) {
        graph._setReferenceProvenance(referenceProvenance);
    }
    // Parse all blocks
    // for (const serializedBlock of serializationObject.allBlocks) {
    for (let i = 0; i < serializationObject.allBlocks.length; i++) {
        const serializedBlock = serializationObject.allBlocks[i];
        const block = ParseFlowGraphBlockWithClassType(serializedBlock, { scene: options.coordinator.config.scene, pathConverter: options.pathConverter, assetsContainer: options.coordinator.config.scene, valueParseFunction }, resolvedClasses[i]);
        blocks.push(block);
        graph.addBlock(block);
        if (block instanceof FlowGraphEventBlock) {
            graph.addEventBlock(block);
        }
    }
    // After parsing all blocks, connect them.
    // Build lookup maps for O(1) connection resolution instead of O(B*P) linear scans.
    const dataInMap = new Map();
    const dataOutMap = new Map();
    const signalInMap = new Map();
    const signalOutMap = new Map();
    for (const block of blocks) {
        for (const dataIn of block.dataInputs) {
            dataInMap.set(dataIn.uniqueId, dataIn);
        }
        for (const dataOut of block.dataOutputs) {
            dataOutMap.set(dataOut.uniqueId, dataOut);
        }
        if (block instanceof FlowGraphExecutionBlock) {
            for (const signalIn of block.signalInputs) {
                signalInMap.set(signalIn.uniqueId, signalIn);
            }
            for (const signalOut of block.signalOutputs) {
                signalOutMap.set(signalOut.uniqueId, signalOut);
            }
        }
    }
    const connectIfNeeded = (connection, connectedConnection) => {
        if (connection._connectedPoint.indexOf(connectedConnection) !== -1) {
            return;
        }
        connection.connectTo(connectedConnection);
    };
    for (const block of blocks) {
        for (const dataIn of block.dataInputs) {
            for (const serializedConnection of dataIn.connectedPointIds) {
                const connection = dataOutMap.get(serializedConnection);
                if (!connection) {
                    throw new Error("Could not find data out connection with unique id " + serializedConnection);
                }
                connectIfNeeded(dataIn, connection);
            }
        }
        for (const dataOut of block.dataOutputs) {
            for (const serializedConnection of dataOut.connectedPointIds) {
                const connection = dataInMap.get(serializedConnection);
                if (!connection) {
                    throw new Error("Could not find data in connection with unique id " + serializedConnection);
                }
                connectIfNeeded(dataOut, connection);
            }
        }
        if (block instanceof FlowGraphExecutionBlock) {
            for (const signalOut of block.signalOutputs) {
                for (const serializedConnection of signalOut.connectedPointIds) {
                    const connection = signalInMap.get(serializedConnection);
                    if (!connection) {
                        throw new Error("Could not find signal in connection with unique id " + serializedConnection);
                    }
                    connectIfNeeded(signalOut, connection);
                }
            }
            for (const signalIn of block.signalInputs) {
                for (const serializedConnection of signalIn.connectedPointIds) {
                    const connection = signalOutMap.get(serializedConnection);
                    if (!connection) {
                        throw new Error("Could not find signal out connection with unique id " + serializedConnection);
                    }
                    connectIfNeeded(connection, signalIn);
                }
            }
        }
    }
    for (const serializedContext of serializationObject.executionContexts ?? []) {
        ParseFlowGraphContext(serializedContext, { graph, valueParseFunction }, serializationObject.rightHanded);
    }
    return graph;
}
/**
 * Parses a context
 * @param serializationObject the object containing the context serialization values
 * @param options the options for parsing the context
 * @param rightHanded whether the serialized data is right handed
 * @returns
 */
function ParseFlowGraphContext(serializationObject, options, rightHanded) {
    const result = options.graph.createContext();
    if (serializationObject.enableLogging) {
        result.enableLogging = true;
    }
    result.treatDataAsRightHanded = rightHanded || false;
    const valueParseFunction = options.valueParseFunction ?? defaultValueParseFunction;
    result.uniqueId = serializationObject.uniqueId;
    result.name = serializationObject.name ?? "";
    const scene = result.getScene();
    // check if assets context is available
    if (serializationObject._assetsContext) {
        const ac = serializationObject._assetsContext;
        const assetsContext = {
            meshes: ac.meshes?.map((m) => scene.getMeshById(m)),
            lights: ac.lights?.map((l) => scene.getLightByName(l)),
            cameras: ac.cameras?.map((c) => scene.getCameraByName(c)),
            materials: ac.materials?.map((m) => scene.getMaterialById(m)),
            textures: ac.textures?.map((t) => scene.getTextureByName(t)),
            animations: ac.animations?.map((a) => scene.animations.find((anim) => anim.name === a)),
            skeletons: ac.skeletons?.map((s) => scene.getSkeletonByName(s)),
            particleSystems: ac.particleSystems?.map((ps) => scene.getParticleSystemById(ps)),
            animationGroups: ac.animationGroups?.map((ag) => scene.getAnimationGroupByName(ag)),
            transformNodes: ac.transformNodes?.map((tn) => scene.getTransformNodeById(tn)),
            rootNodes: [],
            multiMaterials: [],
            morphTargetManagers: [],
            geometries: [],
            actionManagers: [],
            environmentTexture: null,
            postProcesses: [],
            sounds: null,
            effectLayers: [],
            layers: [],
            reflectionProbes: [],
            lensFlareSystems: [],
            proceduralTextures: [],
            getNodes: function () {
                throw new Error("Function not implemented.");
            },
        };
        result.assetsContext = assetsContext;
    }
    for (const key in serializationObject._userVariables) {
        const value = valueParseFunction(key, serializationObject._userVariables, result.assetsContext, scene);
        result.userVariables[key] = value;
    }
    // Restore variable type annotations
    if (serializationObject._variableTypes) {
        for (const key in serializationObject._variableTypes) {
            result.setVariableType(key, serializationObject._variableTypes[key]);
        }
    }
    for (const key in serializationObject._connectionValues) {
        const value = valueParseFunction(key, serializationObject._connectionValues, result.assetsContext, scene);
        result._setConnectionValueByKey(key, value);
    }
    return result;
}
/**
 * Parses a block from a serialization object
 * @param serializationObject the object to parse from
 * @param parseOptions options for parsing the block
 * @param classType the class type of the block. This is used when the class is not loaded asynchronously
 * @returns the parsed block
 */
function ParseFlowGraphBlockWithClassType(serializationObject, parseOptions, classType) {
    const parsedConfig = {};
    const valueParseFunction = parseOptions.valueParseFunction ?? defaultValueParseFunction;
    const customValueParseFunction = parseOptions.valueParseFunction === defaultValueParseFunction ? undefined : parseOptions.valueParseFunction;
    if (serializationObject.config) {
        for (const key in serializationObject.config) {
            const assetsContainer = parseOptions.assetsContainer || parseOptions.scene;
            const isCustomEventData = key === "eventData" &&
                (serializationObject.className === "FlowGraphSendCustomEventBlock" /* FlowGraphBlockNames.SendCustomEvent */ || serializationObject.className === "FlowGraphReceiveCustomEventBlock" /* FlowGraphBlockNames.ReceiveCustomEvent */);
            if (isCustomEventData) {
                const eventData = serializationObject.config[key];
                const defaultParseCount = _GetDefaultEventDataParseCount(eventData);
                const customParsedEventData = customValueParseFunction?.(key, serializationObject.config, assetsContainer, parseOptions.scene);
                const delegatedToDefault = _GetDefaultEventDataParseCount(eventData) > defaultParseCount;
                parsedConfig[key] =
                    customValueParseFunction && (!delegatedToDefault || customParsedEventData !== eventData)
                        ? customParsedEventData
                        : ParseCustomEventData(eventData, valueParseFunction, assetsContainer, parseOptions.scene);
            }
            else {
                parsedConfig[key] = valueParseFunction(key, serializationObject.config, assetsContainer, parseOptions.scene);
            }
        }
    }
    if (needsPathConverter(serializationObject.className)) {
        if (!parseOptions.pathConverter) {
            throw new Error("Block " + serializationObject.className + " requires a path converter to be provided in parse options.");
        }
        parsedConfig.pathConverter = parseOptions.pathConverter;
    }
    const obj = new classType(parsedConfig);
    obj.uniqueId = serializationObject.uniqueId;
    for (let i = 0; i < serializationObject.dataInputs.length; i++) {
        const dataInput = obj.getDataInput(serializationObject.dataInputs[i].name);
        if (dataInput) {
            dataInput.deserialize(serializationObject.dataInputs[i]);
            // Restore _defaultValue if it was serialized.  Without this, the
            // user-set inline value (e.g. "2" on an Add input, or "position"
            // on a GetProperty's propertyName) is lost during round-trips.
            if (serializationObject.dataInputs[i].defaultValue !== undefined) {
                dataInput._defaultValue = valueParseFunction("defaultValue", serializationObject.dataInputs[i], parseOptions.assetsContainer || parseOptions.scene, parseOptions.scene);
            }
        }
        else {
            throw new Error("Could not find data input with name " + serializationObject.dataInputs[i].name + " in block " + serializationObject.className);
        }
    }
    for (let i = 0; i < serializationObject.dataOutputs.length; i++) {
        const dataOutput = obj.getDataOutput(serializationObject.dataOutputs[i].name);
        if (dataOutput) {
            dataOutput.deserialize(serializationObject.dataOutputs[i]);
        }
        else {
            throw new Error("Could not find data output with name " + serializationObject.dataOutputs[i].name + " in block " + serializationObject.className);
        }
    }
    obj.metadata = serializationObject.metadata;
    obj.deserialize && obj.deserialize(serializationObject);
    return obj;
}

/**
 * Ratified KHR_interactivity specification baseline used by this importer.
 */
const KHR_INTERACTIVITY_SPECIFICATION_COMMIT = "f798712c5685bc9223a628140fba707db8889300";
/**
 * Runtime representation of every ratified built-in KHR_interactivity type.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
const gltfTypeToBabylonType = {
    float: { length: 1, flowGraphType: "number" /* FlowGraphTypes.Number */, elementType: "number" },
    bool: { length: 1, flowGraphType: "boolean" /* FlowGraphTypes.Boolean */, elementType: "boolean" },
    float2: { length: 2, flowGraphType: "Vector2" /* FlowGraphTypes.Vector2 */, elementType: "number" },
    float3: { length: 3, flowGraphType: "Vector3" /* FlowGraphTypes.Vector3 */, elementType: "number" },
    float4: { length: 4, flowGraphType: "Vector4" /* FlowGraphTypes.Vector4 */, elementType: "number" },
    float4x4: { length: 16, flowGraphType: "Matrix" /* FlowGraphTypes.Matrix */, elementType: "number" },
    float2x2: { length: 4, flowGraphType: "Matrix2D" /* FlowGraphTypes.Matrix2D */, elementType: "number" },
    float3x3: { length: 9, flowGraphType: "Matrix3D" /* FlowGraphTypes.Matrix3D */, elementType: "number" },
    int: { length: 1, flowGraphType: "FlowGraphInteger" /* FlowGraphTypes.Integer */, elementType: "number" },
    ref: { length: 1, flowGraphType: "string" /* FlowGraphTypes.String */, elementType: "string" },
    custom: { length: 0, flowGraphType: "any" /* FlowGraphTypes.Any */, elementType: "any" },
};
/** @internal */
function _NormalizeKHRInteractivityRuntimeValue(value) {
    if (value === undefined) {
        return undefined;
    }
    if (value !== null && typeof value === "object") {
        const asArray = value.asArray;
        if (typeof asArray === "function") {
            return Array.from(asArray.call(value));
        }
        if ("value" in value && typeof value.value !== "object") {
            return [value.value];
        }
    }
    return Array.isArray(value) ? value.slice() : [value];
}
function _EncodeRuntimeValueSnapshot(value, ancestors) {
    if (value === undefined) {
        return ["undefined"];
    }
    if (value === null) {
        return ["null"];
    }
    switch (typeof value) {
        case "boolean":
            return ["boolean", value];
        case "number":
            return ["number", Number.isNaN(value) ? "NaN" : value === Infinity ? "Infinity" : value === -Infinity ? "-Infinity" : Object.is(value, -0) ? "-0" : value];
        case "string":
            return ["string", value];
        case "object": {
            if (Object.getOwnPropertySymbols(value).length > 0) {
                return undefined;
            }
            if (Array.isArray(value)) {
                const hasNonIndexProperty = Object.getOwnPropertyNames(value).some((key) => key !== "length" && (!/^(0|[1-9]\d*)$/.test(key) || Number(key) >= value.length || !("value" in Object.getOwnPropertyDescriptor(value, key))));
                if (hasNonIndexProperty) {
                    return undefined;
                }
            }
            else {
                const prototype = Object.getPrototypeOf(value);
                if (prototype !== Object.prototype && prototype !== null) {
                    return undefined;
                }
                const hasNonJsonProperty = Object.getOwnPropertyNames(value).some((key) => !Object.prototype.propertyIsEnumerable.call(value, key) || !("value" in Object.getOwnPropertyDescriptor(value, key)));
                if (hasNonJsonProperty) {
                    return undefined;
                }
            }
            if (ancestors.has(value)) {
                return undefined;
            }
            ancestors.add(value);
            let encoded;
            if (Array.isArray(value)) {
                const entries = value.map((entry) => _EncodeRuntimeValueSnapshot(entry, ancestors));
                encoded = entries.some((entry) => entry === undefined) ? undefined : ["array", entries];
            }
            else {
                const entries = [];
                let unrepresentable = false;
                for (const key of Object.keys(value).sort()) {
                    const entry = _EncodeRuntimeValueSnapshot(value[key], ancestors);
                    if (entry === undefined) {
                        unrepresentable = true;
                        break;
                    }
                    entries.push([key, entry]);
                }
                encoded = unrepresentable ? undefined : ["object", entries];
            }
            ancestors.delete(value);
            return encoded;
        }
        default:
            return undefined;
    }
}
/** @internal */
function _CreateKHRInteractivityRuntimeValueSnapshot(value) {
    try {
        const encoded = _EncodeRuntimeValueSnapshot(Array.isArray(value) ? value : _NormalizeKHRInteractivityRuntimeValue(value), new Set());
        return encoded === undefined ? { unrepresentable: true } : { runtimeValueFingerprint: JSON.stringify(encoded) };
    }
    catch {
        return { unrepresentable: true };
    }
}
function _cloneJson(value) {
    if (Array.isArray(value)) {
        return value.map((entry) => _cloneJson(entry));
    }
    if (value !== null && typeof value === "object") {
        const clone = {};
        for (const [key, entry] of Object.entries(value)) {
            Object.defineProperty(clone, key, {
                configurable: true,
                enumerable: true,
                value: _cloneJson(entry),
                writable: true,
            });
        }
        return clone;
    }
    return value;
}
/**
 * Creates a detached JSON copy of a KHR_interactivity graph.
 * @param graph source graph
 * @returns a lossless JSON copy
 */
function CloneKHRInteractivityGraph(graph) {
    return _cloneJson(graph);
}
function _isValidIndex(value, length) {
    return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < length;
}
function _isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}
function _addError(diagnostics, path, message) {
    diagnostics.push({ path, message, severity: "error" });
}
function _addWarning(diagnostics, path, message) {
    diagnostics.push({ path, message, severity: "warning" });
}
function _isValidJsonPointer(value) {
    if (value === "") {
        return true;
    }
    if (value[0] !== "/") {
        return false;
    }
    for (let index = 1; index < value.length; index++) {
        if (value[index] === "~" && value[++index] !== "0" && value[index] !== "1") {
            return false;
        }
    }
    return true;
}
function _matchesOutputSocket(mapping, socket, declaration, node, graph, defaultSocket) {
    if (mapping && Object.prototype.hasOwnProperty.call(mapping, socket)) {
        return true;
    }
    if (socket === defaultSocket && mapping && Object.prototype.hasOwnProperty.call(mapping, defaultSocket)) {
        return true;
    }
    if (!Object.keys(mapping ?? {}).some((name) => name.startsWith("[") && name.endsWith("]"))) {
        return false;
    }
    if (declaration.operation === "event/receive") {
        const eventIndex = node.configuration?.event?.value?.[0];
        return typeof eventIndex === "number" && Object.prototype.hasOwnProperty.call(graph.events?.[eventIndex]?.values ?? {}, socket);
    }
    return true;
}
function _validateTypeIndex(typeIndex, graph, diagnostics, path) {
    if (!_isValidIndex(typeIndex, graph.types?.length ?? 0)) {
        _addError(diagnostics, path, `Type index ${String(typeIndex)} is out of range.`);
        return false;
    }
    return true;
}
function _validateValue(value, graph, diagnostics, path) {
    if (!_validateTypeIndex(value.type, graph, diagnostics, `${path}/type`)) {
        return;
    }
    if (value.value === undefined) {
        return;
    }
    if (!Array.isArray(value.value)) {
        _addError(diagnostics, `${path}/value`, "Value must be an array when present.");
        return;
    }
    const type = graph.types[value.type];
    const runtimeType = gltfTypeToBabylonType[type.signature];
    if (runtimeType && type.signature !== "custom" && value.value.length !== runtimeType.length) {
        _addError(diagnostics, `${path}/value`, `Expected ${runtimeType.length} value component(s) for type "${type.signature}", received ${value.value.length}.`);
    }
    for (let componentIndex = 0; componentIndex < value.value.length; componentIndex++) {
        const component = value.value[componentIndex];
        let valid = true;
        switch (type.signature) {
            case "bool":
                valid = typeof component === "boolean";
                break;
            case "int":
                valid = typeof component === "number" && Number.isInteger(component) && component >= -2147483648 && component <= 2147483647;
                break;
            case "float":
            case "float2":
            case "float3":
            case "float4":
            case "float2x2":
            case "float3x3":
            case "float4x4":
                valid = typeof component === "number" && Number.isFinite(component);
                break;
            case "ref":
                valid = typeof component === "string" && _isValidJsonPointer(component);
                break;
        }
        if (!valid) {
            _addError(diagnostics, `${path}/value/${componentIndex}`, `Value component is invalid for type "${type.signature}".`);
        }
    }
}
function _getDeclarationMapping(declaration, graph, supportedExtensions) {
    const extensionEnabled = !declaration.extension || !supportedExtensions || supportedExtensions.has(declaration.extension);
    const mapping = extensionEnabled ? getMappingForDeclaration(declaration, false) : undefined;
    if (mapping) {
        if (declaration.extension &&
            mapping.declarationSchema &&
            ![mapping.declarationSchema, ...(mapping.declarationSchemaVariants ?? [])].some((schema) => schema && _isCompatibleExtensionDeclaration(declaration, graph, schema))) {
            return { mapping: undefined, support: "unsupported-extension" };
        }
        return { mapping, support: declaration.extension ? "extension" : "core" };
    }
    return {
        mapping: undefined,
        support: declaration.extension ? "unsupported-extension" : "unknown-core",
    };
}
function _isCompatibleExtensionDeclaration(declaration, graph, schema) {
    const matches = (actual, expected) => {
        const actualKeys = Object.keys(actual ?? {}).sort();
        const expectedKeys = Object.keys(expected).sort();
        if (actualKeys.length !== expectedKeys.length || actualKeys.some((key, index) => key !== expectedKeys[index])) {
            return false;
        }
        return actualKeys.every((key) => _isRecord(actual[key]) && graph.types?.[actual[key].type]?.signature === expected[key]);
    };
    return matches(declaration.inputValueSockets, schema.inputValueSockets) && matches(declaration.outputValueSockets, schema.outputValueSockets);
}
function _validateConfigurationValue(value, type) {
    if (!Array.isArray(value)) {
        return false;
    }
    const isInt = (entry) => typeof entry === "number" && Number.isInteger(entry) && entry >= -2147483648 && entry <= 2147483647;
    switch (type) {
        case "bool":
            return value.length === 1 && typeof value[0] === "boolean";
        case "int":
            return value.length === 1 && isInt(value[0]);
        case "int[]":
            return value.every(isInt);
        case "string":
            return value.length === 1 && typeof value[0] === "string";
        default:
            return value.length > 0;
    }
}
function _getIndexedArrayLength(graph, source, assetNodeCount) {
    switch (source) {
        case "types":
            return graph.types?.length ?? 0;
        case "variables":
            return graph.variables?.length ?? 0;
        case "events":
            return graph.events?.length ?? 0;
        case "nodes":
            return graph.nodes?.length ?? 0;
        case "assetNodes":
            return assetNodeCount ?? 0;
        default:
            return 0;
    }
}
function _isEffectiveConfigurationValue(configuration, property, graph, assetNodeCount) {
    if (!configuration || !_validateConfigurationValue(configuration.value, property.configurationType) || !configuration.value) {
        return false;
    }
    if (property.minItems !== undefined && configuration.value.length < property.minItems) {
        return false;
    }
    if (property.minimum !== undefined && configuration.value.some((value) => typeof value !== "number" || value < property.minimum)) {
        return false;
    }
    if (property.maximum !== undefined && configuration.value.some((value) => typeof value !== "number" || value > property.maximum)) {
        return false;
    }
    if (property.indexSource) {
        const length = _getIndexedArrayLength(graph, property.indexSource, assetNodeCount);
        if (configuration.value.some((value) => !_isValidIndex(value, length))) {
            return false;
        }
    }
    if (property.allowedSignatures) {
        const typeIndex = configuration.value[0];
        const signature = typeof typeIndex === "number" ? graph.types?.[typeIndex]?.signature : undefined;
        if (!signature || !property.allowedSignatures.includes(signature)) {
            return false;
        }
    }
    if (property.allowedValues && configuration.value.some((value) => !property.allowedValues.includes(value))) {
        return false;
    }
    if (property.debugLogTemplate && !ParseDebugLogTemplate(configuration.value[0]).valid) {
        return false;
    }
    return true;
}
/**
 * Creates the executable graph view with all ratified configuration defaults and fallback rules
 * applied without modifying the lossless source graph.
 * @param graph source graph
 * @param declarations canonical declarations
 * @param assetNodeCount number of glTF nodes in the containing asset
 * @param preserveCompatibilityConfiguration allow independent optional configuration properties and legacy fractional for-loop initial indices
 * @returns normalized executable graph
 */
function CreateEffectiveKHRInteractivityGraph(graph, declarations, assetNodeCount, preserveCompatibilityConfiguration = false) {
    const effective = CloneKHRInteractivityGraph(graph);
    for (let nodeIndex = 0; nodeIndex < (effective.nodes?.length ?? 0); nodeIndex++) {
        const node = effective.nodes[nodeIndex];
        const declaration = declarations[node.declaration];
        if (!declaration || declaration.support === "unknown-core" || declaration.support === "unsupported-extension") {
            continue;
        }
        const mapping = getMappingForDeclaration(declaration.source, false);
        if (!mapping?.configuration) {
            continue;
        }
        const groupedValidity = new Map();
        for (const [key, property] of Object.entries(mapping.configuration)) {
            if (property.configurationGroup) {
                const valid = (preserveCompatibilityConfiguration && node.configuration?.[key] === undefined) ||
                    _isEffectiveConfigurationValue(node.configuration?.[key], property, effective, assetNodeCount);
                groupedValidity.set(property.configurationGroup, (groupedValidity.get(property.configurationGroup) ?? true) && valid);
            }
        }
        for (const [key, property] of Object.entries(mapping.configuration)) {
            if (preserveCompatibilityConfiguration &&
                declaration.operation === "flow/for" &&
                key === "initialIndex" &&
                node.configuration?.[key]?.value?.length === 1 &&
                typeof node.configuration[key].value[0] === "number" &&
                Number.isFinite(node.configuration[key].value[0])) {
                continue;
            }
            const valid = (!property.configurationGroup || groupedValidity.get(property.configurationGroup) === true) &&
                _isEffectiveConfigurationValue(node.configuration?.[key], property, effective, assetNodeCount);
            if (!valid && property.defaultValue !== undefined) {
                node.configuration ??= {};
                node.configuration[key] = {
                    value: Array.isArray(property.defaultValue) ? _cloneJson(property.defaultValue) : [property.defaultValue],
                };
            }
            else if (valid && property.uniqueValues && node.configuration?.[key]?.value) {
                node.configuration[key].value = Array.from(new Set(node.configuration[key].value));
            }
        }
    }
    return effective;
}
function _getPointerTemplateSockets(pointer) {
    const sockets = [];
    for (const segment of pointer.split("/")) {
        const signature = segment.startsWith("[") && !segment.startsWith("[[") ? "int" : segment.startsWith("{") && !segment.startsWith("{{") ? "ref" : undefined;
        if (signature) {
            const name = segment
                .substring(1, segment.length - 1)
                .replace(/~1/g, "/")
                .replace(/~0/g, "~");
            sockets.push({ name, signature });
        }
    }
    return sockets;
}
function _resolveValueTypeIndex(value, graph, declarations, visited = new Set()) {
    if (!_isRecord(value)) {
        return undefined;
    }
    if ("node" in value) {
        return _resolveOutputTypeIndex(value.node, value.socket ?? "value", graph, declarations, visited);
    }
    return value.type;
}
function _resolveOutputTypeIndex(nodeIndex, socket, graph, declarations, visited = new Set()) {
    const key = `${nodeIndex}:${socket}`;
    if (visited.has(key)) {
        return undefined;
    }
    visited.add(key);
    if (!_isValidIndex(nodeIndex, graph.nodes?.length ?? 0)) {
        return undefined;
    }
    const sourceNode = graph.nodes[nodeIndex];
    if (!_isValidIndex(sourceNode.declaration, declarations.length)) {
        return undefined;
    }
    const declaration = declarations[sourceNode.declaration];
    const declaredType = declaration.source.outputValueSockets?.[socket]?.type;
    if (declaredType !== undefined) {
        return declaredType;
    }
    const findTypeIndex = (signature) => {
        const index = graph.types?.findIndex((type) => type.signature === signature) ?? -1;
        return index >= 0 ? index : undefined;
    };
    const booleanType = () => findTypeIndex("bool");
    if (socket === "isValid") {
        return booleanType();
    }
    if (declaration.operation === "pointer/get" && socket === "value") {
        const configuredType = sourceNode.configuration?.type?.value?.[0];
        return typeof configuredType === "number" ? configuredType : undefined;
    }
    if (declaration.operation === "variable/get" && socket === "value") {
        const variableIndex = sourceNode.configuration?.variable?.value?.[0];
        return typeof variableIndex === "number" ? graph.variables?.[variableIndex]?.type : undefined;
    }
    if (declaration.operation === "math/switch" && socket === "value") {
        const defaultInput = sourceNode.values?.default;
        return defaultInput ? _resolveValueTypeIndex(defaultInput, graph, declarations, visited) : undefined;
    }
    if (declaration.operation === "event/receive" && socket !== "event") {
        const eventIndex = sourceNode.configuration?.event?.value?.[0];
        return typeof eventIndex === "number" ? graph.events?.[eventIndex]?.values?.[socket]?.type : undefined;
    }
    const fixedSignature = _getFixedOutputSignature(declaration.operation, socket);
    if (fixedSignature) {
        return findTypeIndex(String(fixedSignature));
    }
    const mapping = getMappingForDeclaration(declaration.source, false);
    const outputMapping = mapping?.outputs?.values?.[socket];
    const mappedType = outputMapping?.gltfType;
    const signature = mappedType === "number" ? "float" : mappedType === "boolean" ? "bool" : mappedType;
    if (signature && signature in gltfTypeToBabylonType) {
        return findTypeIndex(signature);
    }
    const typeSource = outputMapping?.typeSourceInput ? sourceNode.values?.[outputMapping.typeSourceInput] : undefined;
    return typeSource ? _resolveValueTypeIndex(typeSource, graph, declarations, visited) : undefined;
}
function _getFixedOutputSignature(operation, socket) {
    if (socket !== "value") {
        if ((operation === "math/rgbToOkLCh" && ["l", "c", "h"].includes(socket)) ||
            (operation === "math/rgbFromOkLCh" && ["r", "g", "b"].includes(socket)) ||
            operation.startsWith("math/extract")) {
            return "float";
        }
        if (operation === "math/matDecompose") {
            return socket === "rotation" ? "float4" : socket === "translation" || socket === "scale" ? "float3" : undefined;
        }
        if (operation === "math/quatToAxisAngle") {
            return socket === "axis" ? "float3" : socket === "angle" ? "float" : undefined;
        }
        if ((operation === "flow/doN" && socket === "currentCount") || (operation === "flow/for" && socket === "index")) {
            return "int";
        }
        if (operation === "flow/setDelay" && socket === "lastDelay") {
            return "ref";
        }
        if (operation === "flow/throttle" && socket === "lastRemainingTime") {
            return "float";
        }
        if ((operation === "event/onStart" || operation === "event/onTick" || operation === "event/receive") && socket === "event") {
            return "ref";
        }
        if (operation === "event/onTick" && socket === "timeSinceLastTick") {
            return "float";
        }
        if (operation === "event/onTick" && socket === "timeSinceStart") {
            return "float";
        }
        return undefined;
    }
    if (["math/E", "math/Pi", "math/Tau", "math/Inf", "math/NaN", "math/random", "math/length", "math/dot", "math/determinant", "math/quatAngleBetween"].includes(operation)) {
        return "float";
    }
    if (["math/eq", "ref/eq", "math/lt", "math/le", "math/gt", "math/ge", "math/isNaN", "math/isInf", "type/intToBool", "type/floatToBool"].includes(operation)) {
        return "bool";
    }
    if (["math/clz", "math/ctz", "math/popcnt", "type/boolToInt", "type/floatToInt"].includes(operation)) {
        return "int";
    }
    if (["type/boolToFloat", "type/intToFloat"].includes(operation)) {
        return "float";
    }
    return undefined;
}
function _validateNode(node, nodeIndex, graph, declarations, diagnostics, graphPath, assetNodeCount) {
    const path = `${graphPath}/nodes/${nodeIndex}`;
    for (const [key, value] of Object.entries(node.values ?? {})) {
        if (!_isRecord(value)) {
            _addError(diagnostics, `${path}/values/${key}`, `Input value socket "${key}" must be an object.`);
        }
    }
    if (!_isValidIndex(node.declaration, declarations.length)) {
        _addError(diagnostics, `${path}/declaration`, `Declaration index ${String(node.declaration)} is out of range.`);
        return;
    }
    const declarationModel = declarations[node.declaration];
    const mapping = declarationModel.support === "unsupported-extension" ? getNoOpMappingForDeclaration(declarationModel.source) : getMappingForDeclaration(declarationModel.source, false);
    if (declarationModel.support === "unknown-core" || !mapping) {
        return;
    }
    const reportConfigurationIssue = (property, issuePath, message) => {
        if (property.invalidUsesDefault || property.defaultValue !== undefined) {
            _addWarning(diagnostics, issuePath, `${message} The default configuration will be used.`);
        }
        else {
            _addError(diagnostics, issuePath, message);
        }
    };
    for (const [key, configuration] of Object.entries(node.configuration ?? {})) {
        if (!_isRecord(configuration)) {
            _addError(diagnostics, `${path}/configuration/${key}`, `Configuration "${key}" must be an object.`);
            continue;
        }
        if (configuration.value !== undefined && !Array.isArray(configuration.value)) {
            _addError(diagnostics, `${path}/configuration/${key}/value`, "Configuration value must be an array when present.");
        }
        else if (configuration.value && configuration.value.length === 0) {
            _addError(diagnostics, `${path}/configuration/${key}/value`, "Configuration value arrays must contain at least one item when present.");
        }
    }
    for (const [key, property] of Object.entries(mapping.configuration ?? {})) {
        const configuration = node.configuration?.[key];
        const isConfigurationValid = !!configuration && _validateConfigurationValue(configuration.value, property.configurationType);
        if (!configuration && property.required) {
            _addError(diagnostics, `${path}/configuration/${key}`, `Required configuration "${key}" is missing.`);
        }
        else if (configuration && !isConfigurationValid) {
            reportConfigurationIssue(property, `${path}/configuration/${key}`, `Configuration "${key}" is invalid.`);
        }
        if (isConfigurationValid && configuration.value && property.minItems !== undefined && configuration.value.length < property.minItems) {
            _addError(diagnostics, `${path}/configuration/${key}/value`, `Configuration "${key}" requires at least ${property.minItems} value(s).`);
        }
        if (isConfigurationValid && configuration.value && property.indexSource) {
            const length = _getIndexedArrayLength(graph, property.indexSource, assetNodeCount);
            for (let index = 0; index < configuration.value.length; index++) {
                if (!_isValidIndex(configuration.value[index], length)) {
                    reportConfigurationIssue(property, `${path}/configuration/${key}/value/${index}`, `Index is out of range for graph ${property.indexSource}.`);
                }
            }
        }
        if (isConfigurationValid && configuration.value && property.allowedSignatures) {
            const typeIndex = configuration.value[0];
            const signature = typeof typeIndex === "number" ? graph.types?.[typeIndex]?.signature : undefined;
            if (!signature || !property.allowedSignatures.includes(signature)) {
                reportConfigurationIssue(property, `${path}/configuration/${key}/value/0`, `Type "${String(signature)}" is not supported by this operation.`);
            }
        }
        if (isConfigurationValid && configuration.value && property.allowedValues && configuration.value.some((value) => !property.allowedValues.includes(value))) {
            reportConfigurationIssue(property, `${path}/configuration/${key}/value`, `Configuration "${key}" contains an unsupported value.`);
        }
        if (isConfigurationValid && configuration.value && property.debugLogTemplate && !ParseDebugLogTemplate(configuration.value[0]).valid) {
            reportConfigurationIssue(property, `${path}/configuration/${key}/value/0`, `Configuration "${key}" is not a valid debug message template.`);
        }
        if (isConfigurationValid && configuration.value && (property.minimum !== undefined || property.maximum !== undefined)) {
            const numericValue = configuration.value[0];
            if ((property.minimum !== undefined && numericValue < property.minimum) || (property.maximum !== undefined && numericValue > property.maximum)) {
                reportConfigurationIssue(property, `${path}/configuration/${key}/value/0`, `Configuration "${key}" must be between ${String(property.minimum)} and ${String(property.maximum)}.`);
            }
        }
        if (isConfigurationValid && configuration.value && property.generatesInputValueSockets) {
            for (const configuredIndex of configuration.value) {
                if (typeof configuredIndex !== "number" || !_isValidIndex(configuredIndex, graph.variables?.length ?? 0)) {
                    continue;
                }
                const socket = node.values?.[String(configuredIndex)];
                if (!socket) {
                    _addError(diagnostics, `${path}/values/${configuredIndex}`, `Required configured input value socket "${configuredIndex}" is missing.`);
                }
                else if (_resolveValueTypeIndex(socket, graph, declarations) !== graph.variables[configuredIndex].type) {
                    _addError(diagnostics, `${path}/values/${configuredIndex}/type`, `Configured input value socket "${configuredIndex}" has the wrong type.`);
                }
            }
        }
        if (isConfigurationValid && configuration.value && property.generatesCaseInputValueSockets) {
            const defaultType = node.values?.default ? _resolveValueTypeIndex(node.values.default, graph, declarations) : undefined;
            for (const caseValue of configuration.value) {
                const socket = node.values?.[String(caseValue)];
                if (!socket) {
                    _addError(diagnostics, `${path}/values/${caseValue}`, `Required case input value socket "${caseValue}" is missing.`);
                }
                else if (defaultType !== undefined && _resolveValueTypeIndex(socket, graph, declarations) !== defaultType) {
                    _addError(diagnostics, `${path}/values/${caseValue}/type`, `Case input value socket "${caseValue}" must match the default socket type.`);
                }
            }
        }
        if (isConfigurationValid && configuration.value && property.pointerTemplate && typeof configuration.value[0] === "string") {
            for (const socketDefinition of _getPointerTemplateSockets(configuration.value[0])) {
                const socket = node.values?.[socketDefinition.name];
                const expectedType = graph.types?.findIndex((type) => type.signature === socketDefinition.signature) ?? -1;
                if (!socket) {
                    _addError(diagnostics, `${path}/values/${socketDefinition.name}`, `Required pointer template input "${socketDefinition.name}" is missing.`);
                }
                else if (expectedType < 0 || _resolveValueTypeIndex(socket, graph, declarations) !== expectedType) {
                    _addError(diagnostics, `${path}/values/${socketDefinition.name}/type`, `Pointer template input "${socketDefinition.name}" must have type "${socketDefinition.signature}".`);
                }
            }
        }
    }
    if (declarationModel.operation === "debug/log") {
        const severityProperty = mapping.configuration?.severity;
        const messageProperty = mapping.configuration?.message;
        const severityValid = !!severityProperty && _isEffectiveConfigurationValue(node.configuration?.severity, severityProperty, graph, assetNodeCount);
        const messageValid = !!messageProperty && _isEffectiveConfigurationValue(node.configuration?.message, messageProperty, graph, assetNodeCount);
        const message = severityValid && messageValid ? node.configuration.message.value[0] : "";
        for (const socket of ParseDebugLogTemplate(message).sockets) {
            if (!node.values?.[socket]) {
                _addError(diagnostics, `${path}/values/${socket}`, `Required debug message template input "${socket}" is missing.`);
            }
        }
    }
    for (const [key, property] of Object.entries(mapping.inputs?.values ?? {})) {
        if (property.compatibilityOnly) {
            continue;
        }
        if (!key.startsWith("[") && !node.values?.[key]) {
            _addError(diagnostics, `${path}/values/${key}`, `Required input value socket "${key}" is missing.`);
        }
        if (declarationModel.operation === "event/send") {
            const eventIndex = node.configuration?.event?.value?.[0];
            const event = typeof eventIndex === "number" ? graph.events?.[eventIndex] : undefined;
            for (const [socket, eventValue] of Object.entries(event?.values ?? {})) {
                const source = node.values?.[socket];
                if (!source) {
                    _addError(diagnostics, `${path}/values/${socket}`, `Required custom event input value socket "${socket}" is missing.`);
                }
                else if (_resolveValueTypeIndex(source, graph, declarations) !== eventValue.type) {
                    _addError(diagnostics, `${path}/values/${socket}/type`, `Custom event input value socket "${socket}" has the wrong type.`);
                }
            }
        }
        const expectedSignature = property.gltfType === "number" ? "float" : property.gltfType === "boolean" ? "bool" : property.gltfType;
        const source = node.values?.[key];
        if (source && property.allowedSignatures) {
            const typeIndex = _resolveValueTypeIndex(source, graph, declarations);
            const signature = typeIndex !== undefined ? graph.types?.[typeIndex]?.signature : undefined;
            if (signature !== undefined && !property.allowedSignatures.includes(signature)) {
                _addError(diagnostics, `${path}/values/${key}/type`, `Input value socket "${key}" must have one of the types ${property.allowedSignatures.join(", ")}.`);
            }
        }
        if (source && expectedSignature && expectedSignature in gltfTypeToBabylonType) {
            const typeIndex = _resolveValueTypeIndex(source, graph, declarations);
            if (typeIndex !== undefined && graph.types?.[typeIndex]?.signature !== expectedSignature) {
                _addError(diagnostics, `${path}/values/${key}/type`, `Input value socket "${key}" must have type "${expectedSignature}".`);
            }
        }
    }
    if (["variable/interpolate", "pointer/interpolate", "pointer/set"].includes(declarationModel.operation)) {
        const configuredIndex = node.configuration?.[declarationModel.operation === "variable/interpolate" ? "variable" : "type"]?.value?.[0];
        const targetType = typeof configuredIndex === "number" ? (declarationModel.operation === "variable/interpolate" ? graph.variables?.[configuredIndex]?.type : configuredIndex) : undefined;
        const signature = targetType !== undefined ? graph.types?.[targetType]?.signature : undefined;
        if (declarationModel.operation === "variable/interpolate") {
            if (signature === "int" || signature === "bool") {
                _addError(diagnostics, `${path}/configuration/variable`, `Variables of type "${signature}" cannot be interpolated.`);
            }
            if (node.configuration?.useSlerp?.value?.[0] === true && signature !== "float4") {
                _addError(diagnostics, `${path}/configuration/useSlerp`, "Spherical interpolation requires a float4 variable.");
            }
        }
        if (targetType !== undefined && node.values?.value && _resolveValueTypeIndex(node.values.value, graph, declarations) !== targetType) {
            _addError(diagnostics, `${path}/values/value/type`, "Input value type must match the configured variable or pointer type.");
        }
    }
    if (mapping.validation) {
        try {
            const validationNode = _cloneJson(node);
            for (const value of Object.values(validationNode.values ?? {})) {
                if (_isRecord(value) && value.type === undefined) {
                    value.type = _resolveValueTypeIndex(value, graph, declarations);
                }
            }
            const result = mapping.validation(validationNode, graph);
            if (!result.valid) {
                _addError(diagnostics, path, result.error ?? `Operation "${declarationModel.operation}" is invalid.`);
            }
        }
        catch (error) {
            _addError(diagnostics, path, error.message);
        }
    }
    for (const [key, value] of Object.entries(node.values ?? {})) {
        if (!_isRecord(value)) {
            continue;
        }
        if (declarationModel.support === "unsupported-extension" && !declarationModel.source.inputValueSockets?.[key]) {
            _addError(diagnostics, `${path}/values/${key}`, `Input value socket "${key}" is not defined by operation "${declarationModel.operation}".`);
        }
        if ("node" in value) {
            if ("value" in value) {
                _addError(diagnostics, `${path}/values/${key}`, "An input value socket cannot define both inline and node sources.");
            }
            if (!_isValidIndex(value.node, graph.nodes?.length ?? 0)) {
                _addError(diagnostics, `${path}/values/${key}/node`, `Node index ${String(value.node)} is out of range.`);
                continue;
            }
            if (value.node >= nodeIndex) {
                _addError(diagnostics, `${path}/values/${key}/node`, "Value connections must reference an earlier node.");
            }
            if (value.type !== undefined) {
                _validateTypeIndex(value.type, graph, diagnostics, `${path}/values/${key}/type`);
            }
            if (value.socket !== undefined && typeof value.socket !== "string") {
                _addError(diagnostics, `${path}/values/${key}/socket`, "Socket id must be a string.");
                continue;
            }
            const sourceNode = graph.nodes[value.node];
            if (_isValidIndex(sourceNode.declaration, declarations.length)) {
                const sourceDeclaration = declarations[sourceNode.declaration];
                const sourceMapping = sourceDeclaration.support === "unsupported-extension"
                    ? getNoOpMappingForDeclaration(sourceDeclaration.source)
                    : getMappingForDeclaration(sourceDeclaration.source, false);
                const sourceSocket = value.socket ?? "value";
                const hasMappedSocket = _matchesOutputSocket(sourceMapping?.outputs?.values, sourceSocket, sourceDeclaration, sourceNode, graph, "value");
                if (sourceMapping && !hasMappedSocket) {
                    _addError(diagnostics, `${path}/values/${key}/socket`, `Output value socket "${sourceSocket}" does not exist on node ${value.node}.`);
                }
                const declaredOutputType = sourceDeclaration.source.outputValueSockets?.[sourceSocket]?.type;
                const effectiveOutputType = declaredOutputType ?? _resolveOutputTypeIndex(value.node, sourceSocket, graph, declarations);
                if (value.type !== undefined) {
                    const mappedOutputs = sourceMapping?.outputs?.values;
                    const mappedOutput = mappedOutputs && Object.prototype.hasOwnProperty.call(mappedOutputs, sourceSocket) ? mappedOutputs[sourceSocket] : undefined;
                    const mappedType = mappedOutput?.gltfType;
                    const mappedOutputSignature = mappedType === "number"
                        ? "float"
                        : mappedType === "boolean"
                            ? "bool"
                            : mappedType === "vector2"
                                ? "float2"
                                : mappedType === "vector3"
                                    ? "float3"
                                    : mappedType === "vector4"
                                        ? "float4"
                                        : mappedType;
                    const fixedOutputSignature = _getFixedOutputSignature(sourceDeclaration.operation, sourceSocket) ??
                        (mappedOutputSignature && Object.prototype.hasOwnProperty.call(gltfTypeToBabylonType, mappedOutputSignature) ? mappedOutputSignature : undefined);
                    const assertedSignature = graph.types?.[value.type]?.signature;
                    if ((fixedOutputSignature !== undefined && assertedSignature !== fixedOutputSignature) ||
                        (fixedOutputSignature === undefined && effectiveOutputType !== undefined && value.type !== effectiveOutputType)) {
                        _addError(diagnostics, `${path}/values/${key}/type`, `Type assertion does not match output socket "${sourceSocket}".`);
                    }
                }
            }
        }
        else {
            _validateValue(value, graph, diagnostics, `${path}/values/${key}`);
        }
    }
    for (const [key, flow] of Object.entries(node.flows ?? {})) {
        if (!_isRecord(flow)) {
            _addError(diagnostics, `${path}/flows/${key}`, `Output flow socket "${key}" must be an object.`);
            continue;
        }
        if (!_isValidIndex(flow.node, graph.nodes?.length ?? 0)) {
            _addError(diagnostics, `${path}/flows/${key}/node`, `Node index ${String(flow.node)} is out of range.`);
            continue;
        }
        if (flow.socket !== undefined && typeof flow.socket !== "string") {
            _addError(diagnostics, `${path}/flows/${key}/socket`, "Socket id must be a string.");
        }
        if (flow.node <= nodeIndex) {
            _addError(diagnostics, `${path}/flows/${key}/node`, "Flow connections must reference a later node.");
        }
    }
}
/**
 * Creates and validates a canonical copy of one KHR_interactivity graph.
 * @param graph source graph
 * @param index graph index in the root extension
 * @param supportedExtensions enabled extensions that may provide executable operations
 * @param assetNodeCount number of nodes in the containing glTF asset
 * @returns the canonical graph model
 */
function CreateKHRInteractivityGraphModel(graph, index = 0, supportedExtensions, assetNodeCount) {
    const diagnostics = [];
    const path = `/extensions/KHR_interactivity/graphs/${index}`;
    if (graph === null || typeof graph !== "object" || Array.isArray(graph)) {
        _addError(diagnostics, path, "Behavior graph must be an object.");
        graph = {};
    }
    else {
        graph = CloneKHRInteractivityGraph(graph);
    }
    const invalidEntryDefaults = {
        types: () => ({ signature: "custom" }),
        variables: () => ({ type: -1 }),
        events: () => ({}),
        declarations: () => ({ op: "" }),
        nodes: () => ({ declaration: -1 }),
    };
    for (const key of ["types", "variables", "events", "declarations", "nodes"]) {
        const collection = graph[key];
        if (collection !== undefined && !Array.isArray(collection)) {
            _addError(diagnostics, `${path}/${key}`, `"${key}" must be an array when present.`);
            graph[key] = [];
        }
        else if (Array.isArray(collection) && collection.length === 0) {
            _addError(diagnostics, `${path}/${key}`, `"${key}" must contain at least one item when present.`);
        }
        else if (Array.isArray(collection)) {
            graph[key] = collection.map((entry, entryIndex) => {
                if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
                    _addError(diagnostics, `${path}/${key}/${entryIndex}`, `Each "${key}" item must be an object.`);
                    return invalidEntryDefaults[key]();
                }
                return entry;
            });
        }
    }
    for (let eventIndex = 0; eventIndex < (graph.events?.length ?? 0); eventIndex++) {
        const event = graph.events[eventIndex];
        if (event.values !== undefined && !_isRecord(event.values)) {
            _addError(diagnostics, `${path}/events/${eventIndex}/values`, '"values" must be an object when present.');
            event.values = undefined;
        }
        else if (event.values && Object.keys(event.values).length === 0) {
            _addError(diagnostics, `${path}/events/${eventIndex}/values`, '"values" must contain at least one property when present.');
        }
    }
    for (let declarationIndex = 0; declarationIndex < (graph.declarations?.length ?? 0); declarationIndex++) {
        const declaration = graph.declarations[declarationIndex];
        if (typeof declaration.op !== "string") {
            _addError(diagnostics, `${path}/declarations/${declarationIndex}/op`, '"op" must be a string.');
        }
        if (declaration.extension !== undefined && typeof declaration.extension !== "string") {
            _addError(diagnostics, `${path}/declarations/${declarationIndex}/extension`, '"extension" must be a string when present.');
        }
        for (const key of ["inputValueSockets", "outputValueSockets"]) {
            if (declaration[key] !== undefined && !_isRecord(declaration[key])) {
                _addError(diagnostics, `${path}/declarations/${declarationIndex}/${key}`, `"${key}" must be an object when present.`);
                declaration[key] = undefined;
            }
            else if (declaration[key] && Object.keys(declaration[key]).length === 0) {
                _addError(diagnostics, `${path}/declarations/${declarationIndex}/${key}`, `"${key}" must contain at least one property when present.`);
            }
        }
    }
    for (let nodeIndex = 0; nodeIndex < (graph.nodes?.length ?? 0); nodeIndex++) {
        const node = graph.nodes[nodeIndex];
        for (const key of ["configuration", "values", "flows"]) {
            if (node[key] !== undefined && !_isRecord(node[key])) {
                _addError(diagnostics, `${path}/nodes/${nodeIndex}/${key}`, `"${key}" must be an object when present.`);
                node[key] = undefined;
            }
            else if (node[key] && Object.keys(node[key]).length === 0) {
                _addError(diagnostics, `${path}/nodes/${nodeIndex}/${key}`, `"${key}" must contain at least one property when present.`);
            }
        }
    }
    const declarationKeys = new Set();
    const declarations = (graph.declarations ?? []).map((declaration, declarationIndex) => {
        const inputSockets = Object.keys(declaration.inputValueSockets ?? {})
            .sort()
            .map((key) => {
            const definition = declaration.inputValueSockets[key];
            return `${JSON.stringify(key)}:${_isRecord(definition) ? String(definition.type) : "invalid"}`;
        })
            .join(",");
        const declarationKey = `${JSON.stringify(declaration.op)}:${JSON.stringify(declaration.extension ?? "")}:${inputSockets}`;
        if (declarationKeys.has(declarationKey)) {
            _addError(diagnostics, `${path}/declarations/${declarationIndex}`, "Duplicate equivalent declaration.");
        }
        declarationKeys.add(declarationKey);
        const { support } = _getDeclarationMapping(declaration, graph, supportedExtensions);
        if (support === "unknown-core") {
            _addError(diagnostics, `${path}/declarations/${declarationIndex}/op`, `Unknown core operation "${declaration.op}".`);
        }
        if (!declaration.extension && (declaration.inputValueSockets || declaration.outputValueSockets)) {
            _addError(diagnostics, `${path}/declarations/${declarationIndex}`, "Core operation declarations cannot define dynamic value sockets.");
        }
        for (const [socket, definition] of Object.entries(declaration.inputValueSockets ?? {})) {
            if (!_isRecord(definition)) {
                _addError(diagnostics, `${path}/declarations/${declarationIndex}/inputValueSockets/${socket}`, `Input value socket "${socket}" must be an object.`);
                continue;
            }
            _validateTypeIndex(definition.type, graph, diagnostics, `${path}/declarations/${declarationIndex}/inputValueSockets/${socket}/type`);
        }
        for (const [socket, definition] of Object.entries(declaration.outputValueSockets ?? {})) {
            if (!_isRecord(definition)) {
                _addError(diagnostics, `${path}/declarations/${declarationIndex}/outputValueSockets/${socket}`, `Output value socket "${socket}" must be an object.`);
                continue;
            }
            _validateTypeIndex(definition.type, graph, diagnostics, `${path}/declarations/${declarationIndex}/outputValueSockets/${socket}/type`);
        }
        return {
            index: declarationIndex,
            operation: declaration.extension ? `${declaration.op}:${declaration.extension}` : declaration.op,
            support,
            source: declaration,
        };
    });
    const signatures = new Set();
    for (let typeIndex = 0; typeIndex < (graph.types?.length ?? 0); typeIndex++) {
        const signature = graph.types[typeIndex].signature;
        if (signature !== "custom" && signatures.has(signature)) {
            _addError(diagnostics, `${path}/types/${typeIndex}/signature`, `Duplicate built-in type signature "${signature}".`);
        }
        signatures.add(signature);
        if (signature !== "custom" && !gltfTypeToBabylonType[signature]) {
            _addError(diagnostics, `${path}/types/${typeIndex}/signature`, `Unknown built-in type signature "${signature}".`);
        }
    }
    for (let variableIndex = 0; variableIndex < (graph.variables?.length ?? 0); variableIndex++) {
        if (graph.variables[variableIndex].name !== undefined && typeof graph.variables[variableIndex].name !== "string") {
            _addError(diagnostics, `${path}/variables/${variableIndex}/name`, '"name" must be a string when present.');
        }
        _validateValue(graph.variables[variableIndex], graph, diagnostics, `${path}/variables/${variableIndex}`);
    }
    for (let eventIndex = 0; eventIndex < (graph.events?.length ?? 0); eventIndex++) {
        const eventId = graph.events[eventIndex].id;
        for (const key of ["id", "name"]) {
            if (graph.events[eventIndex][key] !== undefined && typeof graph.events[eventIndex][key] !== "string") {
                _addError(diagnostics, `${path}/events/${eventIndex}/${key}`, `"${key}" must be a string when present.`);
            }
        }
        if (eventId !== undefined && graph.events.slice(0, eventIndex).some((event) => event.id === eventId)) {
            _addError(diagnostics, `${path}/events/${eventIndex}/id`, `Duplicate event id "${eventId}".`);
        }
        if (graph.events[eventIndex].values && Object.prototype.hasOwnProperty.call(graph.events[eventIndex].values, "event")) {
            _addError(diagnostics, `${path}/events/${eventIndex}/values/event`, 'Custom event value socket id "event" is reserved.');
        }
        for (const [socket, value] of Object.entries(graph.events[eventIndex].values ?? {})) {
            if (!_isRecord(value)) {
                _addError(diagnostics, `${path}/events/${eventIndex}/values/${socket}`, `Event value socket "${socket}" must be an object.`);
                continue;
            }
            _validateValue(value, graph, diagnostics, `${path}/events/${eventIndex}/values/${socket}`);
        }
    }
    for (let nodeIndex = 0; nodeIndex < (graph.nodes?.length ?? 0); nodeIndex++) {
        _validateNode(graph.nodes[nodeIndex], nodeIndex, graph, declarations, diagnostics, path, assetNodeCount);
    }
    return {
        index,
        path,
        name: graph.name ?? `Graph ${index + 1}`,
        source: graph,
        effectiveSource: CreateEffectiveKHRInteractivityGraph(graph, declarations, assetNodeCount),
        declarations,
        diagnostics,
        valid: !diagnostics.some((diagnostic) => diagnostic.severity === "error"),
    };
}
/**
 * Creates an immutable canonical KHR_interactivity document and validates all graph-local references.
 * @param extension source extension object from the glTF document
 * @param supportedExtensions enabled extensions that may provide executable operations
 * @param assetNodeCount number of nodes in the containing glTF asset
 * @returns the canonical document
 */
function CreateKHRInteractivityDocument(extension, supportedExtensions, assetNodeCount) {
    const diagnostics = [];
    const source = _isRecord(extension) ? _cloneJson(extension) : { graphs: [] };
    if (!_isRecord(extension)) {
        _addError(diagnostics, "/extensions/KHR_interactivity", "Extension must be an object.");
    }
    if (!Array.isArray(source.graphs)) {
        _addError(diagnostics, "/extensions/KHR_interactivity/graphs", '"graphs" must be an array.');
        source.graphs = [];
    }
    if (source.graphs.length === 0) {
        _addError(diagnostics, "/extensions/KHR_interactivity/graphs", "At least one behavior graph is required.");
    }
    const requestedDefaultGraphIndex = source.graph ?? 0;
    const defaultGraphIndex = _isValidIndex(requestedDefaultGraphIndex, source.graphs.length) ? requestedDefaultGraphIndex : -1;
    if (defaultGraphIndex === -1) {
        _addError(diagnostics, "/extensions/KHR_interactivity/graph", `Default graph index ${String(requestedDefaultGraphIndex)} is out of range.`);
    }
    const graphs = source.graphs.map((graph, index) => CreateKHRInteractivityGraphModel(graph, index, supportedExtensions, assetNodeCount));
    source.graphs = graphs.map((graph) => graph.source);
    return {
        specificationCommit: KHR_INTERACTIVITY_SPECIFICATION_COMMIT,
        source,
        defaultGraphIndex,
        graphs,
        diagnostics,
    };
}

/**
 * KHR_interactivity opaque reference representation.
 *
 * The specification gives `event/onStart`, `event/onTick`, and `event/receive` a `ref event`
 * output value socket — a runtime reference to the event instance that is consumed by
 * `event/stopPropagation` and validated via `pointer/get` on
 * `/extensions/KHR_interactivity/events/{}`. `flow/setDelay` likewise produces a delay reference
 * validated via `/extensions/KHR_interactivity/delays/{}`.
 *
 * A `ref` value is represented as a JSON Pointer string (the empty string acting as the canonical
 * "null" reference), so both namespaces are expressed as object-model pointers. These formats are
 * specific to this extension and are therefore owned here rather than by the FlowGraph engine.
 */
/**
 * The JSON Pointer prefix shared by all KHR_interactivity event references.
 */
const EventReferencePrefix = "/extensions/KHR_interactivity/events/";
/**
 * The JSON Pointer prefix shared by all KHR_interactivity delay references.
 */
const DelayReferencePrefix = "/extensions/KHR_interactivity/delays/";
/**
 * Builds the event reference for a FlowGraph event source key.
 *
 * Lifecycle events use a constant key so that all instances of the same operation return the same
 * reference; custom event receivers use their event id so that receivers of the same event compare
 * equal under `ref/eq`.
 * @param key the FlowGraph event source key
 * @returns the event reference string
 */
function GetEventReference(key) {
    return EventReferencePrefix + key;
}
/**
 * Extracts the FlowGraph event source key from an event reference.
 * @param reference the value to decode
 * @returns the event source key, or `undefined` when the value is not an event reference
 */
function GetEventReferenceKey(reference) {
    return IsEventReference(reference) ? reference.substring(EventReferencePrefix.length) : undefined;
}
/**
 * Returns whether the provided value is a KHR_interactivity event reference, i.e. a non-empty
 * string addressing the events object-model namespace.
 * @param value the value to test
 * @returns true if the value was produced by an event operation as a reference
 */
function IsEventReference(value) {
    return typeof value === "string" && value.startsWith(EventReferencePrefix);
}

function _GetOwnMapping(mapping, key) {
    return mapping && Object.prototype.hasOwnProperty.call(mapping, key) ? mapping[key] : undefined;
}
function _CloneMetadataValue(value) {
    if (Array.isArray(value)) {
        return value.map((entry) => _CloneMetadataValue(entry));
    }
    if (value !== null && typeof value === "object") {
        const clone = {};
        for (const [key, entry] of Object.entries(value)) {
            Object.defineProperty(clone, key, {
                configurable: true,
                enumerable: true,
                value: _CloneMetadataValue(entry),
                writable: true,
            });
        }
        return clone;
    }
    return value;
}
function _IsSerializableConfigurationValue(value) {
    return (value === null ||
        ["string", "number", "boolean"].includes(typeof value) ||
        (Array.isArray(value) && value.every(_IsSerializableConfigurationValue)) ||
        (typeof value === "object" && Object.values(value).every(_IsSerializableConfigurationValue)));
}
/**
 * Captures import-time defaults for unconnected runtime inputs that have no authored KHR socket.
 * @param flowGraph the fully parsed FlowGraph
 * @internal
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
function _CaptureKHRInteractivityRuntimeInputDefaults(flowGraph) {
    for (const block of flowGraph.getAllBlocks()) {
        const provenance = block.metadata?.khrInteractivity;
        if (!provenance) {
            continue;
        }
        if (Object.prototype.hasOwnProperty.call(provenance.generatedConfiguration ?? {}, "eventData")) {
            provenance.generatedConfigurationRuntime ||= {};
            if (!Object.prototype.hasOwnProperty.call(provenance.generatedConfigurationRuntime, "eventData")) {
                Object.defineProperty(provenance.generatedConfigurationRuntime, "eventData", {
                    configurable: true,
                    enumerable: true,
                    value: _CreateKHRInteractivityRuntimeValueSnapshot(NormalizeInteractivityEventDataConfiguration(block.config?.eventData)),
                    writable: true,
                });
            }
        }
        for (const input of block.dataInputs) {
            if (input.isConnected()) {
                continue;
            }
            const socketProvenance = input.metadata?.khrInteractivity;
            if (socketProvenance) {
                socketProvenance.runtimeValueSnapshot ??= _CreateKHRInteractivityRuntimeValueSnapshot(input._defaultValue);
                continue;
            }
            if (provenance.generatedInputDefaults && Object.prototype.hasOwnProperty.call(provenance.generatedInputDefaults, input.name)) {
                continue;
            }
            provenance.generatedInputDefaults ||= {};
            Object.defineProperty(provenance.generatedInputDefaults, input.name, {
                configurable: true,
                enumerable: true,
                value: _CreateKHRInteractivityRuntimeValueSnapshot(input._defaultValue),
                writable: true,
            });
        }
    }
}
/**
 * Parses a KHR_interactivity graph definition (the raw glTF JSON object) into
 * the serialized FlowGraph form consumed by {@link ParseFlowGraphAsync}.
 *
 * The class walks the interactivity types, declarations, variables, events
 * and nodes in order and emits an {@link ISerializedFlowGraph} via
 * {@link serializeToFlowGraph}.
 */
class InteractivityGraphToFlowGraphParser {
    constructor(interactivityGraph, _gltf, _animationTargetFps = 60, _graphIndex = 0, _supportedExtensions, _declarationModels, canonicalGraph) {
        this._gltf = _gltf;
        this._animationTargetFps = _animationTargetFps;
        this._graphIndex = _graphIndex;
        this._supportedExtensions = _supportedExtensions;
        this._declarationModels = _declarationModels;
        /**
         * Note - the graph should be rejected if the same type is defined twice.
         * We currently don't validate that.
         */
        this._types = [];
        this._mappings = [];
        this._staticVariables = [];
        this._events = [];
        this._internalEventsCounter = 0;
        this._nodes = [];
        /**
         * Extra blocks the parser inserts between existing nodes (e.g. the seconds→frames multiply for
         * connected animation-time inputs). Kept separate from any node's `blocks` array so per-node
         * post-processing that indexes into that array (such as the animation extraProcessors targeting
         * the last block) is not disturbed, then concatenated into the serialized graph.
         */
        this._insertedBlocks = [];
        this._canonicalGraph = CloneKHRInteractivityGraph(canonicalGraph ?? interactivityGraph);
        const declarations = this._declarationModels ??
            (interactivityGraph.declarations ?? []).map((source, index) => ({
                index,
                source,
                operation: source.extension ? `${source.op}:${source.extension}` : source.op,
                support: getMappingForDeclaration(source, false) ? (source.extension ? "extension" : "core") : source.extension ? "unsupported-extension" : "unknown-core",
            }));
        this._interactivityGraph = CreateEffectiveKHRInteractivityGraph(interactivityGraph, declarations, this._gltf?.nodes?.length ?? 0, !this._declarationModels);
        if (declarations.some((declaration) => declaration.operation === "flow/setDelay" || declaration.operation === "flow/cancelDelay")) {
            addToBlockFactory("KHR_interactivity", "FlowGraphDelayReferenceBlock", async () => {
                return (await import('./flowGraphDelayReferenceBlock-CWxsEvcm.esm.js')).FlowGraphDelayReferenceBlock;
            });
        }
        // start with types
        this._parseTypes();
        // continue with declarations
        this._parseDeclarations();
        this._parseVariables();
        this._parseEvents();
        this._parseNodes();
    }
    get _strictValidation() {
        return !!this._declarationModels;
    }
    _getAllowedDynamicValueSockets(operation, node, direction) {
        if ((operation === "debug/log" || operation === "flow/log:BABYLON") && direction === "input") {
            const message = node.configuration?.[operation === "debug/log" ? "message" : "messageTemplate"]?.value?.[0];
            return new Set(typeof message === "string" ? ParseDebugLogTemplate(message).sockets : []);
        }
        if ((operation === "event/send" && direction === "input") || (operation === "event/receive" && direction === "output")) {
            const eventIndex = node.configuration?.event?.value?.[0];
            if (typeof eventIndex === "number") {
                return new Set(Object.keys(this._interactivityGraph.events?.[eventIndex]?.values ?? {}));
            }
        }
        if (operation === "variable/set" && direction === "input") {
            return new Set((node.configuration?.variables?.value ?? []).map(String));
        }
        if (operation === "math/switch" && direction === "input") {
            return new Set((node.configuration?.cases?.value ?? []).map(String));
        }
        if ((operation === "pointer/get" || operation === "pointer/set" || operation === "pointer/interpolate") && direction === "input") {
            const pointer = node.configuration?.pointer?.value?.[0];
            if (typeof pointer === "string") {
                return new Set(pointer
                    .split("/")
                    .filter((segment) => (segment.startsWith("[") && !segment.startsWith("[[")) || (segment.startsWith("{") && !segment.startsWith("{{")))
                    .map((segment) => segment
                    .substring(1, segment.length - 1)
                    .replace(/~1/g, "/")
                    .replace(/~0/g, "~")));
            }
        }
        return undefined;
    }
    _getAllowedDynamicFlowSockets(node, mapping, direction) {
        for (const [key, property] of Object.entries(mapping.configuration ?? {})) {
            const generatesSockets = direction === "input" ? property.generatesInputFlowSockets : property.generatesOutputFlowSockets;
            if (!generatesSockets) {
                continue;
            }
            const configuredValues = node.configuration?.[key]?.value;
            const validValues = configuredValues &&
                configuredValues.length > 0 &&
                (property.configurationType !== "int" || configuredValues.length === 1) &&
                configuredValues.every((value) => typeof value === "number" && Number.isInteger(value) && value >= (property.minimum ?? -2147483648) && value <= (property.maximum ?? 2147483647));
            const values = validValues ? configuredValues : property.defaultValue;
            if (direction === "input") {
                const count = Array.isArray(values) && typeof values[0] === "number" ? values[0] : 0;
                return new Set(Array.from({ length: count }, (_, index) => String(index)));
            }
            return new Set(Array.isArray(values) ? values.map(String) : []);
        }
        return undefined;
    }
    get arrays() {
        return {
            types: this._types,
            mappings: this._mappings,
            staticVariables: this._staticVariables,
            events: this._events,
            nodes: this._nodes,
        };
    }
    _parseTypes() {
        if (!this._interactivityGraph.types) {
            return;
        }
        for (const type of this._interactivityGraph.types) {
            this._types.push(gltfTypeToBabylonType[type.signature]);
        }
    }
    _parseDeclarations() {
        if (!this._interactivityGraph.declarations) {
            return;
        }
        for (let index = 0; index < this._interactivityGraph.declarations.length; index++) {
            const declaration = this._interactivityGraph.declarations[index];
            const declarationModel = this._declarationModels?.[index];
            const extensionEnabled = !declaration.extension || !this._supportedExtensions || this._supportedExtensions.has(declaration.extension);
            const supportedMapping = declarationModel?.support === "unsupported-extension" ? undefined : extensionEnabled ? getMappingForDeclaration(declaration, false) : undefined;
            if (!supportedMapping && !declaration.extension) {
                throw new Error(`Unknown core KHR_interactivity operation "${declaration.op}".`);
            }
            const mapping = supportedMapping ?? (declaration.extension ? getNoOpMappingForDeclaration(declaration) : undefined);
            if (!mapping) {
                Logger.Error(["No mapping found for declaration", declaration]);
                throw new Error("Error parsing declarations");
            }
            this._mappings.push({
                flowGraphMapping: mapping,
                fullOperationName: declaration.extension ? declaration.op + ":" + declaration.extension : declaration.op,
                declaration: declarationModel ??
                    {
                        index,
                        operation: declaration.extension ? `${declaration.op}:${declaration.extension}` : declaration.op,
                        support: supportedMapping ? (declaration.extension ? "extension" : "core") : "unsupported-extension",
                        source: declaration,
                    },
            });
        }
    }
    _parseVariables() {
        if (!this._interactivityGraph.variables) {
            return;
        }
        for (const variable of this._interactivityGraph.variables) {
            const parsed = this._parseVariable(variable);
            // set the default values here
            this._staticVariables.push(parsed);
        }
    }
    _parseVariable(variable, dataTransform) {
        const type = this._types[variable.type];
        if (!type) {
            Logger.Error(["No type found for variable", variable]);
            throw new Error("Error parsing variables");
        }
        if (variable.value) {
            if (this._interactivityGraph.types?.[variable.type]?.signature !== "custom" && variable.value.length !== type.length) {
                Logger.Error(["Invalid value length for variable", variable, type]);
                throw new Error("Error parsing variables");
            }
        }
        const value = variable.value ? variable.value.slice() : [];
        if (!value.length) {
            switch (type.flowGraphType) {
                case "boolean" /* FlowGraphTypes.Boolean */:
                    value.push(false);
                    break;
                case "FlowGraphInteger" /* FlowGraphTypes.Integer */:
                    value.push(0);
                    break;
                case "number" /* FlowGraphTypes.Number */:
                    value.push(NaN);
                    break;
                case "string" /* FlowGraphTypes.String */:
                    // Default for a `ref`-typed value is the null reference, encoded as the empty string.
                    value.push("");
                    break;
                case "Vector2" /* FlowGraphTypes.Vector2 */:
                    value.push(NaN, NaN);
                    break;
                case "Vector3" /* FlowGraphTypes.Vector3 */:
                    value.push(NaN, NaN, NaN);
                    break;
                case "Vector4" /* FlowGraphTypes.Vector4 */:
                case "Matrix2D" /* FlowGraphTypes.Matrix2D */:
                case "Quaternion" /* FlowGraphTypes.Quaternion */:
                    value.push(NaN, NaN, NaN, NaN);
                    break;
                case "Matrix" /* FlowGraphTypes.Matrix */:
                    for (let i = 0; i < 16; i++) {
                        value.push(NaN);
                    }
                    break;
                case "Matrix3D" /* FlowGraphTypes.Matrix3D */:
                    for (let i = 0; i < 9; i++) {
                        value.push(NaN);
                    }
                    break;
            }
        }
        // in case of NaN, Infinity, we need to parse the string to the object itself
        if (type.elementType === "number" && typeof value[0] === "string") {
            value[0] = parseFloat(value[0]);
        }
        else if (type.flowGraphType === "string" /* FlowGraphTypes.String */ && typeof value[0] === "string") {
            value[0] = this._normalizeStaticReference(value[0]);
        }
        return { type: type.flowGraphType, value: dataTransform ? dataTransform(value, this) : value };
    }
    _normalizeStaticReference(reference) {
        if (!reference || reference.startsWith(EventReferencePrefix) || reference.startsWith(DelayReferencePrefix)) {
            return "";
        }
        if (!reference.startsWith("/")) {
            return "";
        }
        let current = this._gltf;
        for (const rawSegment of reference.substring(1).split("/")) {
            const segment = rawSegment.replace(/~1/g, "/").replace(/~0/g, "~");
            if (Array.isArray(current)) {
                if (!/^(0|[1-9]\d*)$/.test(segment)) {
                    return "";
                }
                current = current[parseInt(segment, 10)];
            }
            else if (current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, segment)) {
                current = current[segment];
            }
            else {
                return "";
            }
        }
        return current !== null && typeof current === "object" ? reference : "";
    }
    _parseEvents() {
        if (!this._interactivityGraph.events) {
            return;
        }
        const eventIds = new Set(this._interactivityGraph.events.flatMap((event) => (event.id === undefined ? [] : [event.id])));
        const internalPrefix = `__babylon_khr_internal_${this._graphIndex}_`;
        for (const event of this._interactivityGraph.events) {
            let generatedEventId;
            if (event.id === undefined) {
                do {
                    generatedEventId = internalPrefix + this._internalEventsCounter++;
                } while (eventIds.has(generatedEventId));
                eventIds.add(generatedEventId);
            }
            const converted = {
                eventId: event.id ?? generatedEventId,
            };
            if (event.values) {
                converted.eventData = Object.keys(event.values).map((key) => {
                    const eventValue = event.values?.[key];
                    if (!eventValue) {
                        Logger.Error(["No value found for event key", key]);
                        throw new Error("Error parsing events");
                    }
                    const type = this._types[eventValue.type];
                    if (!type) {
                        Logger.Error(["No type found for event value", eventValue]);
                        throw new Error("Error parsing events");
                    }
                    const value = typeof eventValue.value !== "undefined" ? this._parseVariable(eventValue) : undefined;
                    return {
                        id: key,
                        type: type.flowGraphType,
                        eventData: true,
                        value,
                    };
                });
            }
            this._events.push(converted);
        }
    }
    _parseNodes() {
        if (!this._interactivityGraph.nodes) {
            return;
        }
        for (let nodeIndex = 0; nodeIndex < this._interactivityGraph.nodes.length; nodeIndex++) {
            const node = this._interactivityGraph.nodes[nodeIndex];
            // some validation
            if (typeof node.declaration !== "number") {
                Logger.Error(["No declaration found for node", node]);
                throw new Error("Error parsing nodes");
            }
            const mapping = this._mappings[node.declaration];
            if (!mapping) {
                Logger.Error(["No mapping found for node", node]);
                throw new Error("Error parsing nodes");
            }
            if (mapping.flowGraphMapping.validation) {
                const validationNode = this._strictValidation ? node : _CloneMetadataValue(this._canonicalGraph.nodes[nodeIndex]);
                const validationResult = mapping.flowGraphMapping.validation(validationNode, this._interactivityGraph, this._gltf);
                if (!validationResult.valid) {
                    throw new Error(`Error validating interactivity node ${this._interactivityGraph.declarations?.[node.declaration].op} - ${validationResult.error}`);
                }
            }
            const blocks = [];
            if (mapping.declaration.support === "unsupported-extension") {
                blocks.push(this._createUnsupportedExtensionBlock(node, nodeIndex, mapping));
            }
            // create block(s) for this node using the mapping
            for (let role = 0; role < mapping.flowGraphMapping.blocks.length; role++) {
                const blockType = mapping.flowGraphMapping.blocks[role];
                const block = this._getEmptyBlock(blockType, mapping.fullOperationName, nodeIndex, node.declaration, role);
                this._parseNodeConfiguration(node, block, mapping.flowGraphMapping, blockType);
                blocks.push(block);
            }
            this._nodes.push({ blocks, fullOperationName: mapping.fullOperationName });
        }
    }
    _createBlockProvenance(nodeIndex, declarationIndex, operation, role) {
        return {
            graphIndex: this._graphIndex,
            nodeIndex,
            declarationIndex,
            operation,
            role,
            sourcePath: `/extensions/KHR_interactivity/graphs/${this._graphIndex}/nodes/${nodeIndex}`,
        };
    }
    _getEmptyBlock(className, type, nodeIndex, declarationIndex, role) {
        return {
            uniqueId: RandomGUID(),
            className,
            dataInputs: [],
            dataOutputs: [],
            signalInputs: [],
            signalOutputs: [],
            config: {},
            type,
            metadata: nodeIndex === undefined
                ? {}
                : {
                    khrInteractivity: this._createBlockProvenance(nodeIndex, declarationIndex, type, role ?? 0),
                },
        };
    }
    _setSocketProvenance(connection, nodeIndex, declarationIndex, operation, role, kind, direction, socket) {
        connection.metadata = {
            ...(connection.metadata ?? {}),
            khrInteractivity: {
                ...this._createBlockProvenance(nodeIndex, declarationIndex, operation, role),
                kind,
                direction,
                socket,
            },
        };
    }
    _getBlockRole(blocks, block) {
        return block.metadata?.khrInteractivity?.role ?? blocks.indexOf(block);
    }
    _createUnsupportedExtensionBlock(node, nodeIndex, mapping) {
        const block = this._getEmptyBlock("KHR_interactivity/FlowGraphUnsupportedInteractivityBlock", mapping.fullOperationName, nodeIndex, node.declaration, 0);
        const inputFlowSockets = new Set();
        for (const sourceNode of this._interactivityGraph.nodes ?? []) {
            for (const flow of Object.values(sourceNode.flows ?? {})) {
                if (flow.node === nodeIndex) {
                    inputFlowSockets.add(flow.socket ?? "in");
                }
            }
        }
        const toSockets = (sockets) => Object.entries(sockets ?? {}).map(([name, definition]) => ({
            name,
            type: this._types[definition.type]?.flowGraphType,
            signature: this._interactivityGraph.types?.[definition.type]?.signature,
        }));
        block.config = {
            operation: mapping.fullOperationName,
            inputValueSockets: toSockets(mapping.declaration.source.inputValueSockets),
            outputValueSockets: toSockets(mapping.declaration.source.outputValueSockets),
            inputFlowSockets: Array.from(inputFlowSockets).sort(),
            outputFlowSockets: Object.keys(node.flows ?? {}).sort(),
        };
        for (const socket of block.config.inputValueSockets) {
            const connection = this._createNewSocketConnection(socket.name);
            this._setSocketProvenance(connection, nodeIndex, node.declaration, mapping.fullOperationName, 0, "value", "input", socket.name);
            block.dataInputs.push(connection);
        }
        for (const socket of block.config.outputValueSockets) {
            const connection = this._createNewSocketConnection(socket.name, true);
            this._setSocketProvenance(connection, nodeIndex, node.declaration, mapping.fullOperationName, 0, "value", "output", socket.name);
            block.dataOutputs.push(connection);
        }
        for (const socket of block.config.inputFlowSockets) {
            const connection = this._createNewSocketConnection(socket);
            this._setSocketProvenance(connection, nodeIndex, node.declaration, mapping.fullOperationName, 0, "flow", "input", socket);
            block.signalInputs.push(connection);
        }
        for (const socket of block.config.outputFlowSockets) {
            const connection = this._createNewSocketConnection(socket, true);
            this._setSocketProvenance(connection, nodeIndex, node.declaration, mapping.fullOperationName, 0, "flow", "output", socket);
            block.signalOutputs.push(connection);
        }
        return block;
    }
    _parseNodeConfiguration(node, block, nodeMapping, blockType) {
        const gltfConfiguration = node.configuration;
        if (gltfConfiguration) {
            for (const key in gltfConfiguration) {
                const gltfProperty = gltfConfiguration[key];
                if (!gltfProperty) {
                    throw new Error("Error parsing node configuration");
                }
                const propertyMapping = nodeMapping.configuration?.[key];
                if (!propertyMapping && this._strictValidation) {
                    continue;
                }
                if (propertyMapping?.validationOnly) {
                    continue;
                }
                const belongsToBlock = propertyMapping && propertyMapping.toBlock ? propertyMapping.toBlock === blockType : nodeMapping.blocks.indexOf(blockType) === 0;
                if (belongsToBlock) {
                    let value = propertyMapping?.defaultValue;
                    if (gltfProperty?.value) {
                        value = gltfProperty.value;
                    }
                    if (!propertyMapping?.isArray) {
                        if (value.length !== 1) {
                            Logger.Warn(`Invalid non-array value length: ${value.length}`);
                        }
                        value = value[0];
                    }
                    if (propertyMapping?.dataTransformer) {
                        value = propertyMapping.dataTransformer(value, this);
                    }
                    if (value !== undefined) {
                        // Update the flow graph block config.
                        block.config[propertyMapping?.name || key] = {
                            value: value,
                        };
                    }
                }
            }
        }
    }
    _parseNodeConnections(context) {
        for (let i = 0; i < this._nodes.length; i++) {
            // get the corresponding gltf node
            const gltfNode = this._interactivityGraph.nodes?.[i];
            if (!gltfNode) {
                // should never happen but let's still check
                Logger.Error(["No node found for interactivity node", this._nodes[i]]);
                throw new Error("Error parsing node connections");
            }
            const flowGraphBlocks = this._nodes[i];
            const outputMapper = this._mappings[gltfNode.declaration];
            // validate
            if (!outputMapper) {
                Logger.Error(["No mapping found for node", gltfNode]);
                throw new Error("Error parsing node connections");
            }
            // KHR_interactivity spec section 3.2.4 "Unsupported Operations":
            // nodes referring to unsupported operations are demoted to no-ops.
            // Activations of their input flow sockets are ignored, their output
            // flow sockets are never activated, and their output value sockets
            // return constant type-default values. They have no backing
            // FlowGraph blocks (blocks.length === 0), so there is nothing to
            // wire for this node — skip all of its connections.
            if (flowGraphBlocks.blocks.length === 0) {
                Logger.Warn(`Skipping connections for no-op node #${i} (unsupported operation: ${flowGraphBlocks.fullOperationName})`);
                continue;
            }
            const flowsFromGLTF = gltfNode.flows || {};
            const flowsKeys = Object.keys(flowsFromGLTF).sort(); // sorting as some operations require sorted keys
            // connect the flows
            for (const flowKey of flowsKeys) {
                const flow = flowsFromGLTF[flowKey];
                let flowMapping = _GetOwnMapping(outputMapper.flowGraphMapping.outputs?.flows, flowKey);
                if (this._strictValidation && flowMapping?.compatibilityOnly) {
                    flowMapping = undefined;
                }
                let outputArrayMapping = false;
                if (!flowMapping) {
                    for (const key in outputMapper.flowGraphMapping.outputs?.flows) {
                        if (key.startsWith("[") && key.endsWith("]")) {
                            const wildcardMapping = outputMapper.flowGraphMapping.outputs?.flows?.[key];
                            if (!this._strictValidation || !wildcardMapping?.compatibilityOnly) {
                                outputArrayMapping = true;
                                flowMapping = wildcardMapping;
                                break;
                            }
                        }
                    }
                }
                const allowedDynamicOutputs = outputArrayMapping ? this._getAllowedDynamicFlowSockets(gltfNode, outputMapper.flowGraphMapping, "output") : undefined;
                if (this._strictValidation && allowedDynamicOutputs && !allowedDynamicOutputs.has(flowKey)) {
                    flowMapping = undefined;
                }
                if (!flowMapping && !this._isUnsupportedExtensionBlock(flowGraphBlocks.blocks[0])) {
                    continue;
                }
                const socketOutName = flowMapping ? (outputArrayMapping ? flowMapping.name.replace("$1", flowKey) : flowMapping.name) : flowKey;
                // get the input node of this block
                const inputNodeId = flow.node;
                const nodeIn = this._nodes[inputNodeId];
                if (!nodeIn) {
                    Logger.Error(["No node found for input node id", inputNodeId]);
                    throw new Error("Error parsing node connections");
                }
                // Spec 3.2.4: input flow activations on no-op nodes are ignored,
                // so a flow connection into a no-op target is itself a no-op.
                // Drop it instead of crashing on the missing target block.
                if (nodeIn.blocks.length === 0) {
                    Logger.Warn(`Dropping flow connection from node #${i} "${flowKey}" to no-op node #${inputNodeId} (unsupported operation: ${nodeIn.fullOperationName})`);
                    continue;
                }
                // create a serialized socket
                const block = (flowMapping && flowMapping.toBlock && flowGraphBlocks.blocks.find((b) => b.className === flowMapping.toBlock)) || flowGraphBlocks.blocks[0];
                const socketOut = block.signalOutputs.find((socket) => socket.name === socketOutName) ?? this._createNewSocketConnection(socketOutName, true);
                if (!block.signalOutputs.includes(socketOut)) {
                    block.signalOutputs.push(socketOut);
                }
                this._setSocketProvenance(socketOut, i, gltfNode.declaration, flowGraphBlocks.fullOperationName, this._getBlockRole(flowGraphBlocks.blocks, block), "flow", "output", flowKey);
                // get the mapper for the input node - in case it mapped to multiple blocks
                const inputMapper = this._mappings[this._interactivityGraph.nodes[inputNodeId].declaration]?.flowGraphMapping;
                if (!inputMapper) {
                    Logger.Error(["No mapping found for input node", nodeIn]);
                    throw new Error("Error parsing node connections");
                }
                let flowInMapping = _GetOwnMapping(inputMapper.inputs?.flows, flow.socket || "in");
                if (this._strictValidation && flowInMapping?.compatibilityOnly) {
                    flowInMapping = undefined;
                }
                let arrayMapping = false;
                if (!flowInMapping) {
                    for (const key in inputMapper.inputs?.flows) {
                        if (key.startsWith("[") && key.endsWith("]")) {
                            const wildcardMapping = inputMapper.inputs?.flows?.[key];
                            if (!this._strictValidation || !wildcardMapping?.compatibilityOnly) {
                                arrayMapping = true;
                                flowInMapping = wildcardMapping;
                            }
                        }
                    }
                    const allowedDynamicInputs = arrayMapping ? this._getAllowedDynamicFlowSockets(this._interactivityGraph.nodes[inputNodeId], inputMapper, "input") : undefined;
                    if (this._strictValidation && allowedDynamicInputs && !allowedDynamicInputs.has(flow.socket ?? "in")) {
                        flowInMapping = undefined;
                    }
                    if (!flowInMapping && (flow.socket ?? "in") === "in" && HasDefaultInteractivityFlowInput(nodeIn.fullOperationName)) {
                        flowInMapping = { name: "in" };
                    }
                    if (!flowInMapping && !this._isUnsupportedExtensionBlock(nodeIn.blocks[0])) {
                        continue;
                    }
                }
                const nodeInSocketName = flowInMapping ? (arrayMapping ? flowInMapping.name.replace("$1", flow.socket || "") : flowInMapping.name) : flow.socket || "in";
                const inputBlock = (flowInMapping && flowInMapping.toBlock && nodeIn.blocks.find((b) => b.className === flowInMapping.toBlock)) || nodeIn.blocks[0];
                // in all of the flow graph input connections, find the one with the same name as the socket
                let socketIn = inputBlock.signalInputs.find((s) => s.name === nodeInSocketName);
                // if the socket doesn't exist, create the input socket for the connection
                if (!socketIn) {
                    socketIn = this._createNewSocketConnection(nodeInSocketName);
                    inputBlock.signalInputs.push(socketIn);
                }
                this._setSocketProvenance(socketIn, inputNodeId, this._interactivityGraph.nodes[inputNodeId].declaration, nodeIn.fullOperationName, this._getBlockRole(nodeIn.blocks, inputBlock), "flow", "input", flow.socket ?? "in");
                // connect the sockets
                socketIn.connectedPointIds.push(socketOut.uniqueId);
                socketOut.connectedPointIds.push(socketIn.uniqueId);
            }
            // connect the values
            const valuesFromGLTF = gltfNode.values || {};
            const valuesKeys = Object.keys(valuesFromGLTF);
            for (const valueKey of valuesKeys) {
                const value = valuesFromGLTF[valueKey];
                let valueMapping = _GetOwnMapping(outputMapper.flowGraphMapping.inputs?.values, valueKey);
                if (this._strictValidation && valueMapping?.compatibilityOnly) {
                    valueMapping = undefined;
                }
                let arrayMapping = false;
                if (!valueMapping) {
                    for (const key in outputMapper.flowGraphMapping.inputs?.values) {
                        if (key.startsWith("[") && key.endsWith("]")) {
                            const wildcardMapping = outputMapper.flowGraphMapping.inputs?.values?.[key];
                            if (!this._strictValidation || !wildcardMapping?.compatibilityOnly) {
                                arrayMapping = true;
                                valueMapping = wildcardMapping;
                            }
                        }
                    }
                }
                const allowedDynamicInputs = arrayMapping ? this._getAllowedDynamicValueSockets(outputMapper.fullOperationName, gltfNode, "input") : undefined;
                if (!valueMapping || (allowedDynamicInputs && !allowedDynamicInputs.has(valueKey))) {
                    continue;
                }
                const socketInName = valueMapping ? (arrayMapping ? valueMapping.name.replace("$1", valueKey) : valueMapping.name) : valueKey;
                // create a serialized socket
                const block = (valueMapping && valueMapping.toBlock && flowGraphBlocks.blocks.find((b) => b.className === valueMapping.toBlock)) || flowGraphBlocks.blocks[0];
                const socketIn = block.dataInputs.find((socket) => socket.name === socketInName) ?? this._createNewSocketConnection(socketInName);
                if (!block.dataInputs.includes(socketIn)) {
                    block.dataInputs.push(socketIn);
                }
                this._setSocketProvenance(socketIn, i, gltfNode.declaration, flowGraphBlocks.fullOperationName, this._getBlockRole(flowGraphBlocks.blocks, block), "value", "input", valueKey);
                const socketProvenance = socketIn.metadata.khrInteractivity;
                socketProvenance.sourceValue = _CloneMetadataValue(this._canonicalGraph.nodes?.[i]?.values?.[valueKey] ?? value);
                // Captured before the connected branch below shadows `valueMapping`. When set and the
                // value is supplied by a connection, the seconds→frames `dataTransformer` cannot run
                // (it is parse-time only), so the raw connected value is scaled by a runtime multiply.
                const convertConnectedTimeToFrames = !!valueMapping?.convertConnectedTimeToFrames;
                if (value.node === undefined && value.type !== undefined) {
                    const convertedValue = this._parseVariable(value, valueMapping && valueMapping.dataTransformer);
                    context._connectionValues[socketIn.uniqueId] = convertedValue;
                    socketIn.defaultValue = convertedValue;
                    socketProvenance.runtimeValue = _CloneMetadataValue(convertedValue.value);
                }
                else if (typeof value.node !== "undefined") {
                    const nodeOutId = value.node;
                    const nodeOutSocketName = value.socket || "value";
                    const nodeOut = this._nodes[nodeOutId];
                    if (!nodeOut) {
                        Logger.Error(["No node found for output socket reference", value]);
                        throw new Error("Error parsing node connections");
                    }
                    // Spec 3.2.4: output value sockets of no-op nodes return
                    // constant type-default values. Leave the consumer's
                    // dataInput unconnected (no connectedPointIds) so the
                    // FlowGraph runtime falls back to the RichType default.
                    if (nodeOut.blocks.length === 0) {
                        Logger.Warn(`Dropping value connection from no-op node #${nodeOutId} (unsupported operation: ${nodeOut.fullOperationName}) into node #${i} "${valueKey}"; consumer will use type-default value`);
                        continue;
                    }
                    const outputMapper = this._mappings[this._interactivityGraph.nodes[nodeOutId].declaration]?.flowGraphMapping;
                    if (!outputMapper) {
                        Logger.Error(["No mapping found for output socket reference", value]);
                        throw new Error("Error parsing node connections");
                    }
                    let valueMapping = _GetOwnMapping(outputMapper.outputs?.values, nodeOutSocketName);
                    if (this._strictValidation && valueMapping?.compatibilityOnly) {
                        valueMapping = undefined;
                    }
                    let arrayMapping = false;
                    // check if there is an array mapping defined
                    if (!valueMapping) {
                        // search for a value mapping that has an array mapping
                        for (const key in outputMapper.outputs?.values) {
                            if (key.startsWith("[") && key.endsWith("]")) {
                                const wildcardMapping = outputMapper.outputs?.values?.[key];
                                if (!this._strictValidation || !wildcardMapping?.compatibilityOnly) {
                                    arrayMapping = true;
                                    valueMapping = wildcardMapping;
                                }
                            }
                        }
                        const allowedDynamicOutputs = arrayMapping
                            ? this._getAllowedDynamicValueSockets(nodeOut.fullOperationName, this._interactivityGraph.nodes[nodeOutId], "output")
                            : undefined;
                        if (!valueMapping || (allowedDynamicOutputs && !allowedDynamicOutputs.has(nodeOutSocketName))) {
                            continue;
                        }
                    }
                    const socketOutName = valueMapping ? (arrayMapping ? valueMapping.name.replace("$1", nodeOutSocketName) : valueMapping?.name) : nodeOutSocketName;
                    const outBlock = (valueMapping && valueMapping.toBlock && nodeOut.blocks.find((b) => b.className === valueMapping.toBlock)) || nodeOut.blocks[0];
                    let socketOut = outBlock.dataOutputs.find((s) => s.name === socketOutName);
                    // if the socket doesn't exist, create it
                    if (!socketOut) {
                        socketOut = this._createNewSocketConnection(socketOutName, true);
                        outBlock.dataOutputs.push(socketOut);
                    }
                    this._setSocketProvenance(socketOut, nodeOutId, this._interactivityGraph.nodes[nodeOutId].declaration, nodeOut.fullOperationName, this._getBlockRole(nodeOut.blocks, outBlock), "value", "output", nodeOutSocketName);
                    // connect the sockets
                    if (convertConnectedTimeToFrames) {
                        this._connectWithSecondsToFramesConversion(context, socketOut, socketIn, i, gltfNode.declaration, flowGraphBlocks.fullOperationName);
                    }
                    else {
                        socketIn.connectedPointIds.push(socketOut.uniqueId);
                        socketOut.connectedPointIds.push(socketIn.uniqueId);
                    }
                }
                else {
                    Logger.Error(["Invalid value for value connection", value]);
                    throw new Error("Error parsing node connections");
                }
            }
            // inter block connections
            if (outputMapper.flowGraphMapping.interBlockConnectors) {
                for (const connector of outputMapper.flowGraphMapping.interBlockConnectors) {
                    const input = connector.input;
                    const output = connector.output;
                    const isVariable = connector.isVariable;
                    this._connectFlowGraphNodes(input, output, flowGraphBlocks.blocks[connector.inputBlockIndex], flowGraphBlocks.blocks[connector.outputBlockIndex], isVariable);
                }
            }
            if (outputMapper.flowGraphMapping.extraProcessor) {
                const declaration = this._interactivityGraph.declarations?.[gltfNode.declaration];
                if (!declaration) {
                    Logger.Error(["No declaration found for extra processor", gltfNode]);
                    throw new Error("Error parsing node connections");
                }
                flowGraphBlocks.blocks = outputMapper.flowGraphMapping.extraProcessor(gltfNode, declaration, outputMapper.flowGraphMapping, this, flowGraphBlocks.blocks, context, this._gltf);
            }
            this._ensureMappedSocketProvenance(i, gltfNode, flowGraphBlocks.blocks, outputMapper);
        }
    }
    _ensureMappedSocketProvenance(nodeIndex, node, blocks, mapping) {
        const declaredOutputs = this._canonicalGraph.declarations?.[node.declaration]?.outputValueSockets;
        const ensureConnections = (socketMappings, kind, direction) => {
            for (const [sourceName, property] of Object.entries(socketMappings ?? {})) {
                if ((sourceName.startsWith("[") && sourceName.endsWith("]")) || (this._strictValidation && property.compatibilityOnly)) {
                    continue;
                }
                const block = (property.toBlock && blocks.find((candidate) => candidate.className === property.toBlock)) || blocks[0];
                if (!block) {
                    continue;
                }
                const connections = kind === "value" ? (direction === "input" ? block.dataInputs : block.dataOutputs) : direction === "input" ? block.signalInputs : block.signalOutputs;
                let connection = connections.find((candidate) => candidate.name === property.name);
                if (!connection) {
                    connection = this._createNewSocketConnection(property.name, direction === "output");
                    connections.push(connection);
                }
                const provenance = connection.metadata?.khrInteractivity;
                // Aliases can share a runtime port; retain the name actually declared by this node.
                if (kind === "value" &&
                    direction === "output" &&
                    provenance &&
                    _GetOwnMapping(declaredOutputs, provenance.socket) &&
                    !_GetOwnMapping(declaredOutputs, sourceName)) {
                    continue;
                }
                this._setSocketProvenance(connection, nodeIndex, node.declaration, mapping.fullOperationName, this._getBlockRole(blocks, block), kind, direction, sourceName);
            }
        };
        ensureConnections(mapping.flowGraphMapping.outputs?.values, "value", "output");
        ensureConnections(mapping.flowGraphMapping.inputs?.flows, "flow", "input");
        ensureConnections(mapping.flowGraphMapping.outputs?.flows, "flow", "output");
        if (HasDefaultInteractivityFlowInput(mapping.fullOperationName)) {
            const block = blocks[0];
            if (block) {
                let connection = block.signalInputs.find((candidate) => candidate.name === "in");
                if (!connection) {
                    connection = this._createNewSocketConnection("in");
                    block.signalInputs.push(connection);
                }
                this._setSocketProvenance(connection, nodeIndex, node.declaration, mapping.fullOperationName, this._getBlockRole(blocks, block), "flow", "input", "in");
            }
        }
        for (const [sourceKey, property] of Object.entries(mapping.flowGraphMapping.configuration ?? {})) {
            const block = (property.toBlock && blocks.find((candidate) => candidate.className === property.toBlock)) || blocks[0];
            const provenance = block?.metadata?.khrInteractivity;
            if (!block || !provenance) {
                continue;
            }
            const serializedRuntimeValue = block.config?.[property.name];
            const runtimeValue = serializedRuntimeValue !== null && typeof serializedRuntimeValue === "object" && Object.prototype.hasOwnProperty.call(serializedRuntimeValue, "value")
                ? serializedRuntimeValue.value
                : serializedRuntimeValue;
            provenance.configuration ||= {};
            const configurationProvenance = {
                sourceValue: _CloneMetadataValue(this._canonicalGraph.nodes?.[nodeIndex]?.configuration?.[sourceKey]?.value),
                runtimeValue: _CloneMetadataValue(runtimeValue),
            };
            Object.defineProperty(provenance.configuration, sourceKey, {
                configurable: true,
                enumerable: true,
                value: configurationProvenance,
                writable: true,
            });
        }
        for (const block of blocks) {
            const provenance = block.metadata?.khrInteractivity;
            if (!provenance) {
                continue;
            }
            const mappedConfigurationNames = new Set(Object.values(mapping.flowGraphMapping.configuration ?? {})
                .filter((property) => (property.toBlock ? block.className === property.toBlock : provenance.role === 0))
                .map((property) => property.name));
            const ignoredConfigurationNames = new Set(["glTF"]);
            for (const [key, value] of Object.entries(block.config ?? {})) {
                if (mappedConfigurationNames.has(key) || ignoredConfigurationNames.has(key)) {
                    continue;
                }
                const normalizedValue = key === "eventData"
                    ? NormalizeInteractivityEventDataConfiguration(value)
                    : value !== null && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "value")
                        ? value.value
                        : value;
                if (!_IsSerializableConfigurationValue(normalizedValue)) {
                    continue;
                }
                provenance.generatedConfiguration ||= {};
                Object.defineProperty(provenance.generatedConfiguration, key, {
                    configurable: true,
                    enumerable: true,
                    value: _CloneMetadataValue(normalizedValue),
                    writable: true,
                });
            }
        }
    }
    _createNewSocketConnection(name, isOutput) {
        return {
            uniqueId: RandomGUID(),
            name,
            _connectionType: isOutput ? 1 /* FlowGraphConnectionType.Output */ : 0 /* FlowGraphConnectionType.Input */,
            connectedPointIds: [],
        };
    }
    _isUnsupportedExtensionBlock(block) {
        return block?.className === "KHR_interactivity/FlowGraphUnsupportedInteractivityBlock";
    }
    /**
     * Wires an upstream data output into a downstream data input through a runtime multiply block that
     * scales the value by the animation target fps. This converts a KHR animation time (seconds),
     * delivered by a connection (e.g. a `pointer/get` on the `maxTime` animation pointer), into the
     * Babylon animation frames expected by the play/stop-animation blocks. Literal times are already
     * converted at parse time by the input's `dataTransformer`, so this is only used for connections.
     * @param context the serialized flow graph context that stores literal socket values
     * @param upstreamOutput the data output socket providing the time value (in seconds)
     * @param downstreamInput the data input socket that expects the time in frames
     * @param nodeIndex source node receiving the converted value
     * @param declarationIndex source declaration used by the receiving node
     * @param operation owning KHR operation
     */
    _connectWithSecondsToFramesConversion(context, upstreamOutput, downstreamInput, nodeIndex, declarationIndex, operation) {
        const multiplyBlock = this._getEmptyBlock("FlowGraphMultiplyBlock" /* FlowGraphBlockNames.Multiply */, operation, nodeIndex, declarationIndex, -1);
        // Scalar (float) multiply; matches how the `math/mul` mapping configures the block.
        multiplyBlock.config = { type: "number" /* FlowGraphTypes.Number */ };
        const inputA = this._createNewSocketConnection("a");
        const inputB = this._createNewSocketConnection("b");
        const output = this._createNewSocketConnection("value", true);
        multiplyBlock.dataInputs.push(inputA, inputB);
        multiplyBlock.dataOutputs.push(output);
        // The second factor is the constant animation target fps.
        const frameRateValue = { type: "number" /* FlowGraphTypes.Number */, value: [this._animationTargetFps] };
        context._connectionValues[inputB.uniqueId] = frameRateValue;
        inputB.defaultValue = frameRateValue;
        // upstream time output -> multiply.a
        inputA.connectedPointIds.push(upstreamOutput.uniqueId);
        upstreamOutput.connectedPointIds.push(inputA.uniqueId);
        // multiply.value (frames) -> downstream time input
        downstreamInput.connectedPointIds.push(output.uniqueId);
        output.connectedPointIds.push(downstreamInput.uniqueId);
        // Register the inserted block separately so serializeToFlowGraph picks it up without
        // appending to any node's block list (which would break per-node extraProcessors).
        this._insertedBlocks.push(multiplyBlock);
    }
    _connectFlowGraphNodes(input, output, serializedInput, serializedOutput, isVariable) {
        const inputArray = isVariable ? serializedInput.dataInputs : serializedInput.signalInputs;
        const outputArray = isVariable ? serializedOutput.dataOutputs : serializedOutput.signalOutputs;
        const inputConnection = inputArray.find((s) => s.name === input) || this._createNewSocketConnection(input);
        const outputConnection = outputArray.find((s) => s.name === output) || this._createNewSocketConnection(output, true);
        // of not found add it to the array
        if (!inputArray.find((s) => s.name === input)) {
            inputArray.push(inputConnection);
        }
        if (!outputArray.find((s) => s.name === output)) {
            outputArray.push(outputConnection);
        }
        // connect the sockets
        inputConnection.connectedPointIds.push(outputConnection.uniqueId);
        outputConnection.connectedPointIds.push(inputConnection.uniqueId);
    }
    /**
     * Returns the deterministic FlowGraph user-variable name used for the
     * static variable at the given declaration index.
     * @param index zero-based index into the interactivity graph's `variables` array.
     * @returns the FlowGraph variable name (e.g. `staticVariable_3`).
     */
    getVariableName(index) {
        return "staticVariable_" + index;
    }
    /**
     * Gets the serialized type-default value for a graph type.
     * @param type graph-local type index
     * @returns serialized runtime value
     */
    getTypeDefault(type) {
        return this._parseVariable({ type });
    }
    /**
     * Serializes the parsed interactivity graph into the {@link ISerializedFlowGraph}
     * payload consumed by `ParseFlowGraphAsync`. Performs node-connection wiring
     * and seeds the execution context with the graph's static variables.
     * @returns the serialized FlowGraph for the parsed KHR_interactivity graph.
     */
    serializeToFlowGraph() {
        const context = {
            uniqueId: RandomGUID(),
            _userVariables: {},
            _connectionValues: {},
        };
        this._parseNodeConnections(context);
        for (let i = 0; i < this._staticVariables.length; i++) {
            const variable = this._staticVariables[i];
            context._userVariables[this.getVariableName(i)] = variable;
        }
        const allBlocks = this._nodes.reduce((acc, val) => acc.concat(val.blocks), []).concat(this._insertedBlocks);
        return {
            name: this._interactivityGraph.name ?? `Graph ${this._graphIndex + 1}`,
            metadata: {
                khrInteractivity: {
                    graphIndex: this._graphIndex,
                    specificationCommit: KHR_INTERACTIVITY_SPECIFICATION_COMMIT,
                    source: CloneKHRInteractivityGraph(this._canonicalGraph),
                },
            },
            rightHanded: true,
            allBlocks,
            executionContexts: [context],
        };
    }
}

/**
 * Composite path-to-object converter that dispatches by path prefix.
 *
 * The KHR_interactivity object model lives at the top of the JSON tree
 * (`/nodes/...`, `/materials/...`, `/extensions/...`) and is resolved by
 * `GLTFPathToObjectConverter` (see `gltfPathToObjectConverter`).
 *
 * Babylon-specific extensions can register additional namespaces here
 * (for example `/extensions/BABYLON_scene_objects/...` for refs that point
 * at scene objects not described by the source glTF) without forcing every
 * caller to know about them — `FlowGraphJsonPointerParserBlock` and the
 * existing template substitution machinery treat any path uniformly.
 *
 * Prefix entries are tried in order; if none matches, the fallback converter
 * is used. The fallback is typically the glTF converter, since standard
 * KHR_interactivity pointer paths sit at the JSON root and have no shared
 * prefix that would distinguish them from a missing namespace.
 */
class CompositePathToObjectConverter {
    /**
     * @param _prefixes prefix-keyed converter table, tried in order
     * @param _fallback converter used when no prefix entry matches
     */
    constructor(_prefixes, _fallback) {
        this._prefixes = _prefixes;
        this._fallback = _fallback;
    }
    /**
     * Adds a new prefix entry at the front of the lookup list so it is tried
     * before any entries registered earlier. Useful for late-registered
     * loader extensions that want to override or augment a previously
     * registered namespace.
     * @param entry the entry to add
     */
    addPrefix(entry) {
        this._prefixes.unshift(entry);
    }
    /**
     * @param path the JSON Pointer path to resolve
     * @returns an object accessor for the resolved property
     */
    convert(path) {
        for (const { prefix, converter } of this._prefixes) {
            if (path.startsWith(prefix)) {
                return converter.convert(path);
            }
        }
        return this._fallback.convert(path);
    }
}

/* eslint-disable @typescript-eslint/naming-convention */
/**
 * Root of the JSON-Pointer namespace under which Babylon-scene objects are
 * addressed by KHR_interactivity refs that did not originate from the source
 * glTF asset (e.g. refs emitted by engine-specific event blocks).
 *
 * Trailing `/` is intentional: it lets path-prefix dispatchers like
 * {@link CompositePathToObjectConverter} match cleanly.
 */
const BABYLON_SCENE_OBJECT_MODEL_PREFIX = "/extensions/BABYLON_scene_objects/";
/**
 * Resolves JSON Pointer paths in the `/extensions/BABYLON_scene_objects/...`
 * namespace to Babylon scene objects.
 *
 * The path layout is `/{root}/{collection}/{uniqueId}/{property}` where
 * `{root}` is the literal `extensions/BABYLON_scene_objects` prefix and
 * `{uniqueId}` is the Babylon `uniqueId` (stable per session) of the target
 * instance. For example:
 *
 * - `/extensions/BABYLON_scene_objects/transformNodes/42/translation`
 * - `/extensions/BABYLON_scene_objects/meshes/17/visible`
 *
 * Composite path dispatchers (see {@link CompositePathToObjectConverter})
 * route paths starting with the prefix here; everything else continues to be
 * resolved by the standard glTF converter.
 */
class BabylonScenePathToObjectConverter {
    constructor(_scene, _tree) {
        this._scene = _scene;
        this._tree = _tree;
    }
    /**
     * @param path the full JSON Pointer (must start with the Babylon prefix)
     * @returns an object-info container holding the resolved instance and accessor
     */
    convert(path) {
        if (!path.startsWith(BABYLON_SCENE_OBJECT_MODEL_PREFIX)) {
            throw new Error(`BabylonScenePathToObjectConverter: path "${path}" does not start with the expected prefix "${BABYLON_SCENE_OBJECT_MODEL_PREFIX}".`);
        }
        // Strip the namespace prefix and split. Ignore trailing empty segments
        // so refs of the form "/extensions/BABYLON_scene_objects/transformNodes/42/" parse cleanly.
        const tail = path.slice(BABYLON_SCENE_OBJECT_MODEL_PREFIX.length);
        const parts = tail.split("/").filter((p) => p.length > 0);
        if (parts.length === 0) {
            throw new Error(`BabylonScenePathToObjectConverter: path "${path}" is missing a collection name.`);
        }
        const collectionName = parts[0];
        const collection = this._tree[collectionName];
        if (!collection) {
            throw new Error(`BabylonScenePathToObjectConverter: unknown collection "${collectionName}" in path "${path}".`);
        }
        // Handle `<collection>.length` (no instance lookup).
        if (parts.length === 2 && parts[1] === "length") {
            const arr = this._getCollectionArray(collectionName);
            return { object: arr, info: collection.length };
        }
        if (parts.length < 2) {
            throw new Error(`BabylonScenePathToObjectConverter: path "${path}" is missing an instance id.`);
        }
        // parseInt would accept "12abc" as 12; require an all-digits id so a malformed path fails
        // loudly instead of binding to the wrong instance.
        if (!/^\d+$/.test(parts[1])) {
            throw new Error(`BabylonScenePathToObjectConverter: invalid uniqueId "${parts[1]}" in path "${path}".`);
        }
        const uniqueId = parseInt(parts[1], 10);
        if (!Number.isFinite(uniqueId) || uniqueId < 0) {
            throw new Error(`BabylonScenePathToObjectConverter: invalid uniqueId "${parts[1]}" in path "${path}".`);
        }
        const instance = this._lookupInstanceByUniqueId(collectionName, uniqueId);
        if (!instance) {
            throw new Error(`BabylonScenePathToObjectConverter: no ${collectionName} instance found with uniqueId ${uniqueId} (path "${path}").`);
        }
        // No property after the id → the ref itself is just a handle to the instance.
        // The accessor's `get` and `getTarget` both return the instance.
        if (parts.length === 2) {
            return {
                object: instance,
                info: this._buildIdentityAccessor(instance),
            };
        }
        // Walk the leaf descriptors for the requested property path. We keep this
        // very simple right now: only one segment after the id is supported, which
        // covers every property the initial leaves expose. Nested paths can be
        // added later by extending the walker.
        if (parts.length > 3) {
            throw new Error(`BabylonScenePathToObjectConverter: nested property paths are not yet supported (path "${path}").`);
        }
        const propertyName = parts[2];
        const leaf = collection.__array__[propertyName];
        if (!leaf || typeof leaf === "boolean") {
            throw new Error(`BabylonScenePathToObjectConverter: property "${propertyName}" is not registered on ${collectionName} (path "${path}").`);
        }
        return {
            object: instance,
            info: leaf,
        };
    }
    _getCollectionArray(collectionName) {
        switch (collectionName) {
            case "transformNodes":
                return this._scene.transformNodes;
            case "meshes":
                return this._scene.meshes;
            case "materials":
                return this._scene.materials;
            default:
                return [];
        }
    }
    _lookupInstanceByUniqueId(collectionName, uniqueId) {
        switch (collectionName) {
            case "transformNodes": {
                const direct = this._scene.transformNodes.find((n) => n.uniqueId === uniqueId);
                if (direct) {
                    return direct;
                }
                // Meshes are also transform nodes; allow the same path to resolve them.
                return this._scene.meshes.find((m) => m.uniqueId === uniqueId);
            }
            case "meshes":
                return this._scene.meshes.find((m) => m.uniqueId === uniqueId);
            case "materials":
                return this._scene.materials.find((m) => m.uniqueId === uniqueId);
            default:
                return undefined;
        }
    }
    _buildIdentityAccessor(instance) {
        return {
            type: "object",
            get: () => instance,
            getTarget: () => instance,
            isReadOnly: true,
        };
    }
}
/**
 * Builds the default Babylon-scene object-model tree.
 *
 * We deliberately start with a minimal set of properties: the goal of this
 * tree is to prove the seam (refs in the BABYLON namespace resolving through
 * the same `FlowGraphJsonPointerParserBlock` that the glTF refs use) without
 * committing to a complete property surface in this PR. Add new leaves here
 * as concrete event-source operations need them.
 * @returns a fresh Babylon-scene object-model tree with the default property surface.
 */
function CreateDefaultBabylonSceneObjectModelTree() {
    return {
        transformNodes: {
            length: {
                type: "number",
                get: (arr) => arr.length,
                getTarget: (arr) => arr,
            },
            __array__: {
                __target__: true,
                name: {
                    type: "string",
                    get: (n) => n.name,
                    set: (v, n) => {
                        n.name = v;
                    },
                    getTarget: (n) => n,
                },
                translation: {
                    type: "Vector3",
                    get: (n) => n.position,
                    set: (v, n) => n.position.copyFrom(v),
                    getTarget: (n) => n,
                },
                rotation: {
                    type: "Quaternion",
                    get: (n) => n.rotationQuaternion ?? Quaternion.RotationYawPitchRoll(n.rotation.y, n.rotation.x, n.rotation.z),
                    set: (v, n) => {
                        if (!n.rotationQuaternion) {
                            n.rotationQuaternion = v.clone();
                        }
                        else {
                            n.rotationQuaternion.copyFrom(v);
                        }
                    },
                    getTarget: (n) => n,
                },
                scale: {
                    type: "Vector3",
                    get: (n) => n.scaling,
                    set: (v, n) => n.scaling.copyFrom(v),
                    getTarget: (n) => n,
                },
                matrix: {
                    type: "Matrix",
                    get: (n) => n.computeWorldMatrix(false),
                    getTarget: (n) => n,
                    isReadOnly: true,
                },
                globalMatrix: {
                    type: "Matrix",
                    get: (n) => n.computeWorldMatrix(true),
                    getTarget: (n) => n,
                    isReadOnly: true,
                },
            },
        },
        meshes: {
            length: {
                type: "number",
                get: (arr) => arr.length,
                getTarget: (arr) => arr,
            },
            __array__: {
                __target__: true,
                name: {
                    type: "string",
                    get: (m) => m.name,
                    set: (v, m) => {
                        m.name = v;
                    },
                    getTarget: (m) => m,
                },
                visible: {
                    type: "boolean",
                    get: (m) => m.isVisible,
                    set: (v, m) => {
                        m.isVisible = v;
                    },
                    getTarget: (m) => m,
                },
            },
        },
        materials: {
            length: {
                type: "number",
                get: (arr) => arr.length,
                getTarget: (arr) => arr,
            },
            __array__: {
                __target__: true,
                name: {
                    type: "string",
                    get: (m) => m.name,
                    set: (v, m) => {
                        m.name = v;
                    },
                    getTarget: (m) => m,
                },
            },
        },
    };
}

/**
 * Tracking of the delays that are currently scheduled in a flow graph context.
 *
 * `flow/setDelay` produces a unique integer handle for every delayed activation it schedules.
 * This module records which of those handles are still pending — i.e. scheduled and not yet fired
 * or cancelled — per {@link FlowGraphContext}, so that a host can answer "is this delay handle
 * still valid?" for a reference it was handed earlier.
 */
/**
 * Name of the global context variable holding the set of active delay handles.
 * @internal
 */
const ActiveDelayIndicesKey = "activeDelayIndices";
function GetActiveDelaySet(context) {
    let set = context._getGlobalContextVariable(ActiveDelayIndicesKey, null);
    if (!set) {
        set = new Set();
        context._setGlobalContextVariable(ActiveDelayIndicesKey, set);
    }
    return set;
}
/**
 * Marks the given delay handle as active (scheduled and pending) in the context.
 * Called by `flow/setDelay` when it schedules a new delayed activation.
 * @param context the flow graph context owning the delay.
 * @param index the unique delay handle produced by `flow/setDelay`.
 */
function MarkDelayActive(context, index) {
    GetActiveDelaySet(context).add(index);
}
/**
 * Marks the given delay handle as no longer active. Called when a delay fires, is cancelled via
 * the `cancel` input, or is cancelled by `flow/cancelDelay`.
 * @param context the flow graph context owning the delay.
 * @param index the unique delay handle to clear.
 */
function MarkDelayInactive(context, index) {
    context._getGlobalContextVariable(ActiveDelayIndicesKey, null)?.delete(index);
}
/**
 * Returns whether the given delay handle is currently active, i.e. scheduled and not yet fired or
 * cancelled.
 * @param context the flow graph context to query.
 * @param index the delay handle to test.
 * @returns true if the delay is currently scheduled and has not yet fired or been cancelled.
 */
function IsDelayActive(context, index) {
    return context._getGlobalContextVariable(ActiveDelayIndicesKey, null)?.has(index) ?? false;
}

/**
 * Sentinel target returned by the validity accessors. The KHR_interactivity
 * ref-validity pointers are not backed by a glTF object, so the accessor uses a
 * non-null sentinel to satisfy callers that expect a truthy target.
 */
const RefValidityTarget = { isKhrInteractivityRef: true };
/**
 * Path-to-object converter that resolves the KHR_interactivity ref-validity
 * pointers `pointer/get` can query (KHR_interactivity spec §4.2.3 Event
 * References and §4.2.4 Delay References):
 *
 *  - `/extensions/KHR_interactivity/events/{}` — valid when the input reference
 *    was produced by an event operation (an event reference). Stateless: any
 *    event-reference path that reaches this converter is valid; a null ref is
 *    rejected earlier by the path-template substitution.
 *  - `/extensions/KHR_interactivity/delays/{}` — valid only while the referenced
 *    delay index is in the runtime active-delay set (i.e. the delay is scheduled
 *    and has not yet fired or been cancelled). This requires the runtime
 *    {@link FlowGraphContext}, which is supplied to the accessor `get` as its
 *    payload argument by `FlowGraphJsonPointerParserBlock`.
 *
 * On success `get` returns the input reference value (matching the spec, which
 * sets the `value` output to the input reference); on failure it returns
 * `undefined`, which the `pointer/get` block surfaces as `isValid = false`.
 */
class InteractivityRefPathToObjectConverter {
    /**
     * @param path the (template-substituted) JSON Pointer to resolve
     * @returns an object accessor whose `get` validates the reference
     */
    convert(path) {
        const isEmptyEventReference = path === EventReferencePrefix;
        const normalized = path.endsWith("/") ? path.slice(0, -1) : path;
        if (isEmptyEventReference || normalized.startsWith(EventReferencePrefix)) {
            const key = normalized.substring(EventReferencePrefix.length);
            return {
                object: RefValidityTarget,
                info: {
                    type: "object",
                    isReadOnly: true,
                    // A non-empty key means a real event reference was supplied (the
                    // template substitution rejects null refs before we get here).
                    get: () => (isEmptyEventReference ? path : key.length > 0 ? normalized : undefined),
                    getTarget: () => RefValidityTarget,
                },
            };
        }
        // Delay reference: the substituted segment is the integer delay index. parseInt is too lenient
        // (it would accept "1abc" as 1), so require an all-digits segment before converting.
        const rawIndex = normalized.substring(DelayReferencePrefix.length);
        const index = /^\d+$/.test(rawIndex) ? parseInt(rawIndex, 10) : NaN;
        return {
            object: RefValidityTarget,
            info: {
                type: "object",
                isReadOnly: true,
                get: (_target, _index, payload) => {
                    const context = payload;
                    if (!context || isNaN(index) || index < 0) {
                        return undefined;
                    }
                    return IsDelayActive(context, index) ? DelayReferencePrefix + index : undefined;
                },
                getTarget: () => RefValidityTarget,
            },
        };
    }
}

/**
 * Path prefix of the KHR_interactivity asset-capability pointers (spec §4.1 Asset Capabilities).
 */
const InteractivityAssetCapabilitiesPrefix = "/extensions/KHR_interactivity/asset/";
/**
 * Path prefix of the KHR_interactivity runtime-limit pointers (spec §4.2 Implementation-Specific Runtime Limits).
 */
const InteractivityLimitsPrefix = "/extensions/KHR_interactivity/limits/";
/**
 * Highest glTF version this loader can present an asset with.
 */
const MaxSupportedGltfVersion = { major: 2, minor: 0 };
/**
 * The spec allows an implementation to report the maximum `int` value for a runtime limit it does not enforce or
 * does not want to disclose. Babylon imposes no hard cap on any of these features.
 */
const UndisclosedRuntimeLimit = 2147483647;
const RuntimeLimits = {
    maxActiveAnimations: UndisclosedRuntimeLimit,
    maxActiveDelays: UndisclosedRuntimeLimit,
    maxActivePropertyInterpolations: UndisclosedRuntimeLimit,
    maxActiveVariableInterpolations: UndisclosedRuntimeLimit,
};
/**
 * Sentinel target returned by the asset-capability accessors. These pointers are virtual and are not backed by a
 * glTF object, so the accessor uses a non-null sentinel to satisfy callers that expect a truthy target.
 */
const AssetCapabilityTarget = { isKhrInteractivityAssetCapability: true };
/**
 * Resolves the glTF version the asset is presented with: the minimum of the version declared in the glTF JSON and
 * the maximum version this implementation supports.
 * @param version the `asset.version` string from the glTF JSON
 * @returns the effective major and minor version components
 */
function GetEffectiveGltfVersion(version) {
    const [rawMajor, rawMinor] = (version ?? "").split(".");
    const major = parseInt(rawMajor, 10);
    const minor = parseInt(rawMinor, 10);
    if (isNaN(major)) {
        return MaxSupportedGltfVersion;
    }
    if (major !== MaxSupportedGltfVersion.major) {
        return major < MaxSupportedGltfVersion.major ? { major, minor: isNaN(minor) ? 0 : minor } : MaxSupportedGltfVersion;
    }
    return { major, minor: Math.min(isNaN(minor) ? 0 : minor, MaxSupportedGltfVersion.minor) };
}
/**
 * Path-to-object converter that resolves the virtual KHR_interactivity pointers describing the capabilities of the
 * asset and of the implementation running it:
 *
 *  - `/extensions/KHR_interactivity/asset/majorVersion` and `.../minorVersion` — the glTF version the asset is
 *    presented with.
 *  - `/extensions/KHR_interactivity/asset/extensions/<EXTENSION_NAME>/enabled` — whether the extension is both
 *    listed in `extensionsUsed` and supported by this loader. Reading an extension that is not used or not
 *    supported does not create a virtual property, so `pointer/get` reports `isValid = false`.
 *  - `/extensions/KHR_interactivity/limits/<LIMIT_NAME>` — the implementation-specific runtime limits.
 *
 * All of these are read-only.
 */
class InteractivityAssetPathToObjectConverter {
    /**
     * @param _gltf the loaded glTF, used to read the asset version
     * @param _isExtensionEnabled predicate telling whether a glTF extension is both used by the asset and supported
     * by this loader
     */
    constructor(_gltf, _isExtensionEnabled) {
        this._gltf = _gltf;
        this._isExtensionEnabled = _isExtensionEnabled;
    }
    /**
     * @param path the JSON Pointer to resolve
     * @returns an object accessor for the addressed capability
     * @throws if the path does not address a known capability, which `pointer/get` surfaces as `isValid = false`
     */
    convert(path) {
        const normalized = path.endsWith("/") ? path.slice(0, -1) : path;
        if (normalized.startsWith(InteractivityLimitsPrefix)) {
            const limit = RuntimeLimits[normalized.substring(InteractivityLimitsPrefix.length)];
            if (limit === undefined) {
                throw new Error(`Path ${path} is invalid`);
            }
            return this._createAccessor("number", () => limit);
        }
        const capability = normalized.substring(InteractivityAssetCapabilitiesPrefix.length);
        if (capability === "majorVersion" || capability === "minorVersion") {
            return this._createAccessor("number", () => GetEffectiveGltfVersion(this._gltf.asset?.version)[capability === "majorVersion" ? "major" : "minor"]);
        }
        // `extensions/<EXTENSION_NAME>/enabled`. The extension name itself may not contain a slash.
        const segments = capability.split("/");
        if (segments.length === 3 && segments[0] === "extensions" && segments[2] === "enabled") {
            const extensionName = segments[1];
            if (this._isExtensionEnabled(extensionName)) {
                return this._createAccessor("boolean", () => true);
            }
            throw new Error(`Path ${path} is invalid`);
        }
        throw new Error(`Path ${path} is invalid`);
    }
    _createAccessor(type, get) {
        return {
            object: AssetCapabilityTarget,
            info: {
                type,
                isReadOnly: true,
                get,
                getTarget: () => AssetCapabilityTarget,
            },
        };
    }
}

/**
 * Supplies the KHR_interactivity representation of opaque `ref` values to the FlowGraph engine.
 *
 * The engine itself has no notion of the glTF object model: it asks this resolver how to represent
 * event sources and runtime objects as references, and how to read one back.
 */
class InteractivityHostResolver {
    /**
     * @param key the FlowGraph event source key
     * @returns the KHR_interactivity event reference
     */
    encodeEventReference(key) {
        return GetEventReference(key);
    }
    /**
     * @param reference the value to decode
     * @returns the FlowGraph event source key, or `undefined` when the value is not an event reference
     */
    decodeEventReference(reference) {
        return GetEventReferenceKey(reference);
    }
    /**
     * @param reference the reference to decode
     * @param collection optional glTF root collection the reference must address
     * @returns the index the reference denotes, or `undefined` when it is not an indexed JSON Pointer
     */
    decodeIndexReference(reference, collection) {
        if (reference.length === 0 || reference[0] !== "/") {
            return undefined;
        }
        const prefix = collection ? `/${collection}/` : "/";
        if (!reference.startsWith(prefix)) {
            return undefined;
        }
        const tail = collection ? reference.substring(prefix.length) : reference.substring(reference.lastIndexOf("/") + 1);
        // RFC 6901 array indices are unsigned decimal integers with no leading zeros, so reject
        // anything else rather than letting `Number` accept "0x2", "1e1" or " 3".
        if (!/^(0|[1-9]\d*)$/.test(tail)) {
            return undefined;
        }
        return parseInt(tail, 10);
    }
    /**
     * Maps a Babylon object loaded from the glTF back to a JSON Pointer addressing it.
     *
     * The glTF loader stamps `_internalMetadata.gltf.pointers` with one entry per JSON Pointer the
     * object can be addressed by; a single-primitive mesh, for example, holds both `/nodes/<i>` and
     * `/meshes/<j>/primitives/<k>`. The hint is the path segment preceding the template parameter
     * being resolved, so a template like `/nodes/{nodeRef}/globalMatrix` picks the `/nodes/<i>`
     * pointer even when another pointer was added to the object first.
     * @param object the Babylon object to address
     * @param hint the expected root segment of the pointer, when known
     * @returns the JSON Pointer for the object, or `undefined` when it is not addressable
     */
    getObjectReference(object, hint) {
        const pointers = object._internalMetadata?.gltf?.pointers;
        if (!Array.isArray(pointers)) {
            return undefined;
        }
        const stringPointers = pointers.filter((pointer) => typeof pointer === "string");
        if (stringPointers.length === 0) {
            return undefined;
        }
        if (hint) {
            const match = stringPointers.find((pointer) => pointer.split("/")[1] === hint);
            if (match) {
                return match;
            }
        }
        return stringPointers[0];
    }
}

const NAME = "KHR_interactivity";
const _ImportResults = /*#__PURE__*/ new WeakMap();
/**
 * Loader extension for KHR_interactivity
 */
class KHR_interactivity {
    /**
     * @internal
     * @param _loader
     */
    constructor(_loader) {
        this._loader = _loader;
        /**
         * The name of this extension.
         */
        this.name = NAME;
        /** Runs after extensions that contribute interactivity operations and object state. */
        this.order = 200;
        this.enabled = this._loader.isExtensionUsed(NAME);
        // avoid starting animations automatically.
        _loader._skipStartAnimationStep = true;
    }
    _initializePathConverter(scene) {
        this._gltfPathConverter = GetPathToObjectConverter(this._loader.gltf, (mapping) => _AddInteractivityObjectModel(scene, this._loader.parent.targetFps, mapping));
        const initialPrefixes = [
            {
                prefix: BABYLON_SCENE_OBJECT_MODEL_PREFIX,
                converter: new BabylonScenePathToObjectConverter(scene, CreateDefaultBabylonSceneObjectModelTree()),
            },
        ];
        const refConverter = new InteractivityRefPathToObjectConverter();
        initialPrefixes.push({ prefix: EventReferencePrefix, converter: refConverter });
        initialPrefixes.push({ prefix: DelayReferencePrefix, converter: refConverter });
        const enabledExtensions = new Set((this._loader.gltf.extensionsUsed ?? []).filter((name) => registeredGLTFExtensions.has(name) && this._loader.parent.extensionOptions[name]?.enabled !== false));
        const assetConverter = new InteractivityAssetPathToObjectConverter(this._loader.gltf, (extensionName) => enabledExtensions.has(extensionName));
        initialPrefixes.push({ prefix: InteractivityAssetCapabilitiesPrefix, converter: assetConverter });
        initialPrefixes.push({ prefix: InteractivityLimitsPrefix, converter: assetConverter });
        const pathConverter = new CompositePathToObjectConverter(initialPrefixes, this._gltfPathConverter);
        this._pathConverter = pathConverter;
        return pathConverter;
    }
    dispose() {
        this._loader = null;
        delete this._gltfPathConverter;
        delete this._pathConverter;
    }
    async onReady() {
        if (!this._loader.babylonScene) {
            return;
        }
        const scene = this._loader.babylonScene;
        const interactivityDefinition = this._loader.gltf.extensions?.KHR_interactivity;
        if (interactivityDefinition === undefined) {
            // This can technically throw, but it's not a critical error
            return;
        }
        const supportedExtensions = new Set((this._loader.gltf.extensionsUsed ?? []).filter((extensionName) => this._loader.parent.extensionOptions[extensionName]?.enabled !== false));
        const document = CreateKHRInteractivityDocument(interactivityDefinition, supportedExtensions, this._loader.gltf.nodes?.length ?? 0);
        if (document.graphs.some((graph) => graph.declarations.some((declaration) => declaration.operation === "pointer/interpolate"))) {
            const { _RegisterKHRAnimationPointerData } = await import('./KHR_animation_pointer.data.pure-BRtJQMl4.esm.js');
            _RegisterKHRAnimationPointerData();
        }
        const pathConverter = this._initializePathConverter(scene);
        const options = this._loader.parent.extensionOptions[NAME];
        const autoStart = options?.autoStart ?? true;
        const parseOnly = options?.parseOnly ?? false;
        const strictValidation = options?.strictValidation ?? true;
        const importResults = _ImportResults.get(scene) ?? [];
        const result = {
            assetIndex: importResults.length,
            document,
            graphs: [],
            pathConverter,
            glTF: this._loader.gltf,
            scene,
            hostResolver: new InteractivityHostResolver(),
        };
        importResults.push(result);
        _ImportResults.set(scene, importResults);
        await Promise.all(document.graphs.map(async (graphModel) => {
            const graphResult = {
                graph: graphModel,
                diagnostics: graphModel.diagnostics.slice(),
            };
            result.graphs[graphModel.index] = graphResult;
            if (!graphModel.valid && strictValidation) {
                Logger.Error(`KHR_interactivity: rejecting behavior graph #${graphModel.index}: ${graphModel.diagnostics.map((diagnostic) => diagnostic.message).join("; ")}`);
                return;
            }
            try {
                const parser = new InteractivityGraphToFlowGraphParser(strictValidation ? graphModel.effectiveSource : graphModel.source, this._loader.gltf, this._loader.parent.targetFps, graphModel.index, supportedExtensions, strictValidation ? graphModel.declarations : undefined, graphModel.source);
                const serializedFlowGraph = parser.serializeToFlowGraph();
                graphResult.serializedFlowGraph = serializedFlowGraph;
                if (parseOnly) {
                    return;
                }
                const coordinator = new FlowGraphCoordinator({ scene, hostResolver: result.hostResolver });
                coordinator.dispatchEventsSynchronously = false;
                graphResult.coordinator = coordinator;
                graphResult.flowGraph = await ParseFlowGraphAsync(serializedFlowGraph, { coordinator, pathConverter });
                _CaptureKHRInteractivityRuntimeInputDefaults(graphResult.flowGraph);
            }
            catch (error) {
                const message = error?.message ?? String(error);
                graphResult.diagnostics.push({
                    path: graphModel.path,
                    message,
                    severity: "error",
                });
                Logger.Error(`KHR_interactivity: rejecting behavior graph #${graphModel.index}: ${message}`);
                graphResult.coordinator?.dispose();
                delete graphResult.coordinator;
                delete graphResult.flowGraph;
                delete graphResult.serializedFlowGraph;
            }
        }));
        const selectedGraph = result.graphs[document.defaultGraphIndex];
        const rejectionDiagnostics = [
            ...document.diagnostics.filter((diagnostic) => diagnostic.severity === "error"),
            ...(selectedGraph?.diagnostics.filter((diagnostic) => diagnostic.severity === "error") ?? []),
        ];
        if (strictValidation && rejectionDiagnostics.length > 0) {
            for (const graph of result.graphs) {
                graph.coordinator?.dispose();
            }
            throw new Error(`KHR_interactivity: ${rejectionDiagnostics.map((diagnostic) => `${diagnostic.path}: ${diagnostic.message}`).join("; ")}`);
        }
        if (autoStart) {
            // onStart is graph startup, not scene readiness; AppendSceneAsync still owns pending scene data here.
            selectedGraph?.flowGraph?.start(true);
        }
    }
}
/**
 * @internal
 * populates the object model with the interactivity extension
 */
function _AddInteractivityObjectModel(scene, targetFps, mapping) {
    // Note - all of those are read-only, as per the specs!
    // active camera rotation
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/rotation", {
        get: () => {
            if (!scene.activeCamera) {
                return new Quaternion(NaN, NaN, NaN, NaN);
            }
            const quat = Quaternion.FromRotationMatrix(scene.activeCamera.getWorldMatrix()).normalize();
            if (!scene.useRightHandedSystem) {
                quat.w *= -1; // glTF uses right-handed system, while babylon uses left-handed
                quat.x *= -1; // glTF uses right-handed system, while babylon uses left-handed
                // Left-handed cameras look along +Z; glTF camera identity looks along -Z.
                quat.multiplyInPlace(TmpVectors.Quaternion[0].set(0, 1, 0, 0));
            }
            return quat;
        },
        type: "Quaternion",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // activeCamera position
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/position", {
        get: () => {
            if (!scene.activeCamera) {
                return new Vector3(NaN, NaN, NaN);
            }
            const pos = scene.activeCamera.getWorldMatrix().getTranslation(); // not global position
            if (!scene.useRightHandedSystem) {
                pos.x *= -1; // glTF uses right-handed system, while babylon uses left-handed
            }
            return pos;
        },
        type: "Vector3",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // activeCamera projection properties. Per the spec these read-only values are NaN when there is no
    // active camera, or when the active camera does not use the projection type of the requested pointer
    // (all perspective properties are NaN for an orthographic camera, and vice-versa).
    const getActivePerspectiveValue = (compute) => {
        const camera = scene.activeCamera;
        if (!camera || camera.mode === Constants.ORTHOGRAPHIC_CAMERA) {
            return NaN;
        }
        return compute(camera);
    };
    const getActiveOrthographicValue = (compute) => {
        const camera = scene.activeCamera;
        if (!camera || camera.mode !== Constants.ORTHOGRAPHIC_CAMERA) {
            return NaN;
        }
        return compute(camera);
    };
    // perspective/aspectRatio (width over height)
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/perspective/aspectRatio", {
        get: () => getActivePerspectiveValue((camera) => camera.getEngine().getAspectRatio(camera)),
        type: "number",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // perspective/yfov (vertical field of view, in radians)
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/perspective/yfov", {
        get: () => getActivePerspectiveValue((camera) => {
            // Babylon stores the vertical fov when fovMode is vertical-fixed (the default and what the glTF
            // loader sets). For a horizontal-fixed camera, convert the horizontal fov to vertical.
            if (camera.fovMode === Constants.FOVMODE_VERTICAL_FIXED) {
                return camera.fov;
            }
            const aspectRatio = camera.getEngine().getAspectRatio(camera);
            return aspectRatio ? 2 * Math.atan(Math.tan(camera.fov / 2) / aspectRatio) : camera.fov;
        }),
        type: "number",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // perspective/znear (distance to the near clipping plane)
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/perspective/znear", {
        get: () => getActivePerspectiveValue((camera) => camera.minZ),
        type: "number",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // perspective/zfar (distance to the far clipping plane; Babylon uses maxZ === 0 to mean an infinite far plane)
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/perspective/zfar", {
        get: () => getActivePerspectiveValue((camera) => (camera.maxZ === 0 ? Infinity : camera.maxZ)),
        type: "number",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // orthographic/xmag (half the orthographic width)
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/orthographic/xmag", {
        get: () => getActiveOrthographicValue((camera) => {
            const halfWidth = camera.getEngine().getRenderWidth() / 2;
            return ((camera.orthoRight ?? halfWidth) - (camera.orthoLeft ?? -halfWidth)) / 2;
        }),
        type: "number",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // orthographic/ymag (half the orthographic height)
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/orthographic/ymag", {
        get: () => getActiveOrthographicValue((camera) => {
            const halfHeight = camera.getEngine().getRenderHeight() / 2;
            return ((camera.orthoTop ?? halfHeight) - (camera.orthoBottom ?? -halfHeight)) / 2;
        }),
        type: "number",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // orthographic/znear (distance to the near clipping plane)
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/orthographic/znear", {
        get: () => getActiveOrthographicValue((camera) => camera.minZ),
        type: "number",
        getTarget: () => scene.activeCamera,
    }, mapping);
    // orthographic/zfar (distance to the far clipping plane)
    AddObjectAccessorToKey("/extensions/KHR_interactivity/?/activeCamera/orthographic/zfar", {
        get: () => getActiveOrthographicValue((camera) => camera.maxZ),
        type: "number",
        getTarget: () => scene.activeCamera,
    }, mapping);
    const getAnimationFps = (animation) => animation._babylonAnimationGroup?.targetedAnimations?.[0]?.animation.framePerSecond ?? targetFps;
    // /animations/{} pointers:
    AddObjectAccessorToKey("/animations/{}/extensions/KHR_interactivity/isPlaying", {
        get: (animation) => {
            return animation._babylonAnimationGroup?.isPlaying ?? false;
        },
        type: "boolean",
        getTarget: (animation) => {
            return animation._babylonAnimationGroup;
        },
    }, mapping);
    AddObjectAccessorToKey("/animations/{}/extensions/KHR_interactivity/minTime", {
        get: (animation) => {
            return (animation._babylonAnimationGroup?.from ?? 0) / getAnimationFps(animation);
        },
        type: "number",
        getTarget: (animation) => {
            return animation._babylonAnimationGroup;
        },
    }, mapping);
    AddObjectAccessorToKey("/animations/{}/extensions/KHR_interactivity/maxTime", {
        get: (animation) => {
            return (animation._babylonAnimationGroup?.to ?? 0) / getAnimationFps(animation);
        },
        type: "number",
        getTarget: (animation) => {
            return animation._babylonAnimationGroup;
        },
    }, mapping);
    // playhead
    AddObjectAccessorToKey("/animations/{}/extensions/KHR_interactivity/playhead", {
        get: (animation) => {
            return (animation._babylonAnimationGroup?.getRetainedCurrentFrame() ?? 0) / getAnimationFps(animation);
        },
        type: "number",
        getTarget: (animation) => {
            return animation._babylonAnimationGroup;
        },
    }, mapping);
    AddObjectAccessorToKey("/animations/{}/extensions/KHR_interactivity/virtualPlayhead", {
        get: (animation) => {
            return (animation._babylonAnimationGroup?.getVirtualCurrentFrame() ?? 0) / getAnimationFps(animation);
        },
        type: "number",
        getTarget: (animation) => {
            return animation._babylonAnimationGroup;
        },
    }, mapping);
}
let _RuntimeRegistered = false;
/**
 * @internal
 * Registers KHR_interactivity runtime dependencies without changing the extension registry.
 */
function _RegisterKHRInteractivityRuntime() {
    if (_RuntimeRegistered) {
        return;
    }
    _RuntimeRegistered = true;
    addToBlockFactory(NAME, "FlowGraphGLTFDataProvider", async () => {
        return (await import('./flowGraphGLTFDataProvider-_HSVYRN2.esm.js')).FlowGraphGLTFDataProvider;
    });
    addToBlockFactory(NAME, "FlowGraphUnsupportedInteractivityBlock", async () => {
        return (await import('./flowGraphUnsupportedInteractivityBlock-B4Jg2Rpx.esm.js')).FlowGraphUnsupportedInteractivityBlock;
    });
    addToBlockFactory(NAME, "FlowGraphObjectReferenceBlock", async () => {
        return (await import('./flowGraphObjectReferenceBlock-BNaCg5FQ.esm.js')).FlowGraphObjectReferenceBlock;
    });
    addToBlockFactory(NAME, "FlowGraphEventReferenceBlock", async () => {
        return (await import('./flowGraphEventReferenceBlock-DFzCLNmE.esm.js')).FlowGraphEventReferenceBlock;
    });
    addToBlockFactory(NAME, "FlowGraphDelayReferenceBlock", async () => {
        return (await import('./flowGraphDelayReferenceBlock-CWxsEvcm.esm.js')).FlowGraphDelayReferenceBlock;
    });
}

var KHR_interactivity_pure = /*#__PURE__*/Object.freeze({
    __proto__: null,
    KHR_interactivity: KHR_interactivity,
    _AddInteractivityObjectModel: _AddInteractivityObjectModel,
    _CaptureKHRInteractivityRuntimeInputDefaults: _CaptureKHRInteractivityRuntimeInputDefaults,
    _RegisterKHRInteractivityRuntime: _RegisterKHRInteractivityRuntime
});

export { DelayReferencePrefix as D, FlowGraphBlock as F, GetFlowGraphAssetWithType as G, IsDelayActive as I, KHR_interactivity_pure as K, MarkDelayInactive as M, _IsDescendantOf as _, FlowGraphExecutionBlock as a, FlowGraphAsyncExecutionBlock as b, FlowGraphExecutionBlockWithOutSignal as c, FlowGraphEventBlock as d, defaultValueSerializationFunction as e, FlowGraphCoordinator as f, getNumericValue as g, _IsMacPlatform as h, isNumeric as i, _GetClassNameOf as j, _AreSameVectorOrQuaternionClass as k, _AreSameMatrixClass as l, _AreSameIntegerClass as m, MarkDelayActive as n };
//# sourceMappingURL=KHR_interactivity.pure-zMWb0AAZ.esm.js.map
