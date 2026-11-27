import { RegisterInstancedMesh } from './instancedMesh.pure-D9OT_5rh.esm.js';
import { RegisterThinInstanceMesh } from './thinInstanceMesh.pure-B88EqzO6.esm.js';
import { PBRMaterial, RegisterPbrMaterial } from './pbrMaterial.pure-BCa-WcnJ.esm.js';
import { aE as Mesh, bi as VertexData, aO as Color4, b8 as Vector4, h as Vector3, ci as Axis, V as Vector2, u as Matrix, n as __classPrivateFieldSet, m as __classPrivateFieldGet, C as Constants, b2 as Animation, Q as Quaternion, cj as CreateBox, bL as MultiMaterial, ck as SubMesh, aA as TransformNode, j as Color3, T as Texture, M as Material, cl as USDFileLoaderMetadata, aD as Tools } from './index-YUUNvd9r.esm.js';
import { A as AssetContainer, a as AbstractAssetContainer } from './assetContainer-BBHKW-x9.esm.js';
import { AnimationGroup } from './animationGroup.pure-CN57HHGZ.esm.js';
import { B as Bone } from './bone.pure-CkWf_7ju.esm.js';
import { S as Skeleton } from './skeleton-DmHvnl0F.esm.js';
import { L as LerpTexturesAsync, f as CreateFactorOperand, g as CreateTextureOperand, c as TextureColorSpace, a as TextureChannel } from './textureProcessor-DXHngjo3.esm.js';
import { M as MorphTargetManager, a as MorphTarget } from './morphTargetManager-BLBLWRP4.esm.js';
import './brdfTextureTools-BSAg1ohl.esm.js';
import './postProcess.pure-CFoWEoAK.esm.js';
import './passPostProcess.pure-Bnj-OKtt.esm.js';
import './pbrBaseMaterial.pure-BWxGLvUL.esm.js';
import './material.detailMapConfiguration-Bakwyqo3.esm.js';
import './uv.defines-Dbpv9OPP.esm.js';
import './vertexPullingHelper.functions-BaNf_91N.esm.js';
import './prepass.defines-kxJeaxLS.esm.js';
import './animatable.core-DGb6xn6K.esm.js';
import './rawTexture-hRB6wR5x.esm.js';
import './proceduralTexture.pure--MlvuU9x.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * Creates the VertexData for a cylinder, cone or prism
 * @param options an object used to set the following optional parameters for the box, required but can be empty
 * * height sets the height (y direction) of the cylinder, optional, default 2
 * * diameterTop sets the diameter of the top of the cone, overwrites diameter,  optional, default diameter
 * * diameterBottom sets the diameter of the bottom of the cone, overwrites diameter,  optional, default diameter
 * * diameter sets the diameter of the top and bottom of the cone, optional default 1
 * * tessellation the number of prism sides, 3 for a triangular prism, optional, default 24
 * * `subdivisions` the number of rings along the cylinder height, optional, default 1
 * * arc a number from 0 to 1, to create an unclosed cylinder based on the fraction of the circumference given by the arc value, optional, default 1
 * * faceColors an array of Color3 elements used to set different colors to the top, rings and bottom respectively
 * * faceUV an array of Vector4 elements used to set different images to the top, rings and bottom respectively
 * * hasRings when true makes each subdivision independently treated as a face for faceUV and faceColors, optional, default false
 * * enclose when true closes an open cylinder by adding extra flat faces between the height axis and vertical edges, think cut cake
 * * sideOrientation optional and takes the values : Mesh.FRONTSIDE (default), Mesh.BACKSIDE or Mesh.DOUBLESIDE
 * * frontUvs only usable when you create a double-sided mesh, used to choose what parts of the texture image to crop and apply on the front side, optional, default vector4 (0, 0, 1, 1)
 * * backUVs only usable when you create a double-sided mesh, used to choose what parts of the texture image to crop and apply on the back side, optional, default vector4 (0, 0, 1, 1)
 * @returns the VertexData of the cylinder, cone or prism
 */
function CreateCylinderVertexData(options) {
    const height = options.height || 2;
    let diameterTop = options.diameterTop === 0 ? 0 : options.diameterTop || options.diameter || 1;
    let diameterBottom = options.diameterBottom === 0 ? 0 : options.diameterBottom || options.diameter || 1;
    diameterTop = diameterTop || 0.00001; // Prevent broken normals
    diameterBottom = diameterBottom || 0.00001; // Prevent broken normals
    const tessellation = (options.tessellation || 24) | 0;
    const subdivisions = (options.subdivisions || 1) | 0;
    const hasRings = options.hasRings ? true : false;
    const enclose = options.enclose ? true : false;
    const cap = options.cap === 0 ? 0 : options.cap || Mesh.CAP_ALL;
    const arc = options.arc && (options.arc <= 0 || options.arc > 1) ? 1.0 : options.arc || 1.0;
    const sideOrientation = options.sideOrientation === 0 ? 0 : options.sideOrientation || VertexData.DEFAULTSIDE;
    const faceUV = options.faceUV || new Array(3);
    const faceColors = options.faceColors;
    // default face colors and UV if undefined
    const quadNb = arc !== 1 && enclose ? 2 : 0;
    const ringNb = hasRings ? subdivisions : 1;
    const surfaceNb = 2 + (1 + quadNb) * ringNb;
    let f;
    for (f = 0; f < surfaceNb; f++) {
        if (faceColors && faceColors[f] === undefined) {
            faceColors[f] = new Color4(1, 1, 1, 1);
        }
    }
    for (f = 0; f < surfaceNb; f++) {
        if (faceUV && faceUV[f] === undefined) {
            faceUV[f] = new Vector4(0, 0, 1, 1);
        }
    }
    const indices = [];
    const positions = [];
    const normals = [];
    const uvs = [];
    const colors = [];
    const angleStep = (Math.PI * 2 * arc) / tessellation;
    let angle;
    let h;
    let radius;
    const tan = (diameterBottom - diameterTop) / 2 / height;
    const ringVertex = Vector3.Zero();
    const ringNormal = Vector3.Zero();
    const ringFirstVertex = Vector3.Zero();
    const ringFirstNormal = Vector3.Zero();
    const quadNormal = Vector3.Zero();
    const y = Axis.Y;
    // positions, normals, uvs
    let i;
    let j;
    let r;
    let ringIdx;
    let s = 1; // surface index
    let cs = 0;
    let v;
    for (i = 0; i <= subdivisions; i++) {
        h = i / subdivisions;
        radius = (h * (diameterTop - diameterBottom) + diameterBottom) / 2;
        ringIdx = hasRings && i !== 0 && i !== subdivisions ? 2 : 1;
        for (r = 0; r < ringIdx; r++) {
            if (hasRings) {
                s += r;
            }
            if (enclose) {
                s += 2 * r;
            }
            for (j = 0; j <= tessellation; j++) {
                angle = j * angleStep;
                // position
                ringVertex.x = Math.cos(-angle) * radius;
                ringVertex.y = -height / 2 + h * height;
                ringVertex.z = Math.sin(-angle) * radius;
                // normal
                if (diameterTop === 0 && i === subdivisions) {
                    // if no top cap, reuse former normals
                    ringNormal.x = normals[normals.length - (tessellation + 1) * 3];
                    ringNormal.y = normals[normals.length - (tessellation + 1) * 3 + 1];
                    ringNormal.z = normals[normals.length - (tessellation + 1) * 3 + 2];
                }
                else {
                    ringNormal.x = ringVertex.x;
                    ringNormal.z = ringVertex.z;
                    ringNormal.y = Math.sqrt(ringNormal.x * ringNormal.x + ringNormal.z * ringNormal.z) * tan;
                    ringNormal.normalize();
                }
                // keep first ring vertex values for enclose
                if (j === 0) {
                    ringFirstVertex.copyFrom(ringVertex);
                    ringFirstNormal.copyFrom(ringNormal);
                }
                positions.push(ringVertex.x, ringVertex.y, ringVertex.z);
                normals.push(ringNormal.x, ringNormal.y, ringNormal.z);
                if (hasRings) {
                    v = cs !== s ? faceUV[s].y : faceUV[s].w;
                }
                else {
                    v = faceUV[s].y + (faceUV[s].w - faceUV[s].y) * h;
                }
                uvs.push(faceUV[s].x + ((faceUV[s].z - faceUV[s].x) * j) / tessellation, v);
                if (faceColors) {
                    colors.push(faceColors[s].r, faceColors[s].g, faceColors[s].b, faceColors[s].a);
                }
            }
            // if enclose, add four vertices and their dedicated normals
            if (arc !== 1 && enclose) {
                positions.push(ringVertex.x, ringVertex.y, ringVertex.z);
                positions.push(0, ringVertex.y, 0);
                positions.push(0, ringVertex.y, 0);
                positions.push(ringFirstVertex.x, ringFirstVertex.y, ringFirstVertex.z);
                Vector3.CrossToRef(y, ringNormal, quadNormal);
                quadNormal.normalize();
                normals.push(quadNormal.x, quadNormal.y, quadNormal.z, quadNormal.x, quadNormal.y, quadNormal.z);
                Vector3.CrossToRef(ringFirstNormal, y, quadNormal);
                quadNormal.normalize();
                normals.push(quadNormal.x, quadNormal.y, quadNormal.z, quadNormal.x, quadNormal.y, quadNormal.z);
                if (hasRings) {
                    v = cs !== s ? faceUV[s + 1].y : faceUV[s + 1].w;
                }
                else {
                    v = faceUV[s + 1].y + (faceUV[s + 1].w - faceUV[s + 1].y) * h;
                }
                uvs.push(faceUV[s + 1].x, v);
                uvs.push(faceUV[s + 1].z, v);
                if (hasRings) {
                    v = cs !== s ? faceUV[s + 2].y : faceUV[s + 2].w;
                }
                else {
                    v = faceUV[s + 2].y + (faceUV[s + 2].w - faceUV[s + 2].y) * h;
                }
                uvs.push(faceUV[s + 2].x, v);
                uvs.push(faceUV[s + 2].z, v);
                if (faceColors) {
                    colors.push(faceColors[s + 1].r, faceColors[s + 1].g, faceColors[s + 1].b, faceColors[s + 1].a);
                    colors.push(faceColors[s + 1].r, faceColors[s + 1].g, faceColors[s + 1].b, faceColors[s + 1].a);
                    colors.push(faceColors[s + 2].r, faceColors[s + 2].g, faceColors[s + 2].b, faceColors[s + 2].a);
                    colors.push(faceColors[s + 2].r, faceColors[s + 2].g, faceColors[s + 2].b, faceColors[s + 2].a);
                }
            }
            if (cs !== s) {
                cs = s;
            }
        }
    }
    // indices
    const e = arc !== 1 && enclose ? tessellation + 4 : tessellation; // correction of number of iteration if enclose
    i = 0;
    for (s = 0; s < subdivisions; s++) {
        let i0 = 0;
        let i1 = 0;
        let i2 = 0;
        let i3 = 0;
        for (j = 0; j < tessellation; j++) {
            i0 = i * (e + 1) + j;
            i1 = (i + 1) * (e + 1) + j;
            i2 = i * (e + 1) + (j + 1);
            i3 = (i + 1) * (e + 1) + (j + 1);
            indices.push(i0, i1, i2);
            indices.push(i3, i2, i1);
        }
        if (arc !== 1 && enclose) {
            // if enclose, add two quads
            indices.push(i0 + 2, i1 + 2, i2 + 2);
            indices.push(i3 + 2, i2 + 2, i1 + 2);
            indices.push(i0 + 4, i1 + 4, i2 + 4);
            indices.push(i3 + 4, i2 + 4, i1 + 4);
        }
        i = hasRings ? i + 2 : i + 1;
    }
    // Caps
    const createCylinderCap = (isTop) => {
        const radius = isTop ? diameterTop / 2 : diameterBottom / 2;
        if (radius === 0) {
            return;
        }
        // Cap positions, normals & uvs
        let angle;
        let circleVector;
        let i;
        const u = isTop ? faceUV[surfaceNb - 1] : faceUV[0];
        let c = null;
        if (faceColors) {
            c = isTop ? faceColors[surfaceNb - 1] : faceColors[0];
        }
        // cap center
        const vbase = positions.length / 3;
        const offset = isTop ? height / 2 : -height / 2;
        const center = new Vector3(0, offset, 0);
        positions.push(center.x, center.y, center.z);
        normals.push(0, isTop ? 1 : -1, 0);
        const v = u.y + (u.w - u.y) * 0.5;
        uvs.push(u.x + (u.z - u.x) * 0.5, v);
        if (c) {
            colors.push(c.r, c.g, c.b, c.a);
        }
        const textureScale = new Vector2(0.5, 0.5);
        for (i = 0; i <= tessellation; i++) {
            angle = (Math.PI * 2 * i * arc) / tessellation;
            const cos = Math.cos(-angle);
            const sin = Math.sin(-angle);
            circleVector = new Vector3(cos * radius, offset, sin * radius);
            const textureCoordinate = new Vector2(cos * textureScale.x + 0.5, sin * textureScale.y + 0.5);
            positions.push(circleVector.x, circleVector.y, circleVector.z);
            normals.push(0, isTop ? 1 : -1, 0);
            const v = u.y + (u.w - u.y) * textureCoordinate.y;
            uvs.push(u.x + (u.z - u.x) * textureCoordinate.x, v);
            if (c) {
                colors.push(c.r, c.g, c.b, c.a);
            }
        }
        // Cap indices
        for (i = 0; i < tessellation; i++) {
            if (!isTop) {
                indices.push(vbase);
                indices.push(vbase + (i + 1));
                indices.push(vbase + (i + 2));
            }
            else {
                indices.push(vbase);
                indices.push(vbase + (i + 2));
                indices.push(vbase + (i + 1));
            }
        }
    };
    // add caps to geometry based on cap parameter
    if (cap === Mesh.CAP_START || cap === Mesh.CAP_ALL) {
        createCylinderCap(false);
    }
    if (cap === Mesh.CAP_END || cap === Mesh.CAP_ALL) {
        createCylinderCap(true);
    }
    // Sides
    VertexData._ComputeSides(sideOrientation, positions, indices, normals, uvs, options.frontUVs, options.backUVs);
    const vertexData = new VertexData();
    vertexData.indices = indices;
    vertexData.positions = positions;
    vertexData.normals = normals;
    vertexData.uvs = uvs;
    if (faceColors) {
        vertexData.colors = colors;
    }
    return vertexData;
}
/**
 * Creates a cylinder or a cone mesh
 * * The parameter `height` sets the height size (float) of the cylinder/cone (float, default 2).
 * * The parameter `diameter` sets the diameter of the top and bottom cap at once (float, default 1).
 * * The parameters `diameterTop` and `diameterBottom` overwrite the parameter `diameter` and set respectively the top cap and bottom cap diameter (floats, default 1). The parameter "diameterBottom" can't be zero.
 * * The parameter `tessellation` sets the number of cylinder sides (positive integer, default 24). Set it to 3 to get a prism for instance.
 * * The parameter `subdivisions` sets the number of rings along the cylinder height (positive integer, default 1).
 * * The parameter `hasRings` (boolean, default false) makes the subdivisions independent from each other, so they become different faces.
 * * The parameter `enclose`  (boolean, default false) adds two extra faces per subdivision to a sliced cylinder to close it around its height axis.
 * * The parameter `cap` sets the way the cylinder is capped. Possible values : BABYLON.Mesh.NO_CAP, BABYLON.Mesh.CAP_START, BABYLON.Mesh.CAP_END, BABYLON.Mesh.CAP_ALL (default).
 * * The parameter `arc` (float, default 1) is the ratio (max 1) to apply to the circumference to slice the cylinder.
 * * You can set different colors and different images to each box side by using the parameters `faceColors` (an array of n Color3 elements) and `faceUV` (an array of n Vector4 elements).
 * * The value of n is the number of cylinder faces. If the cylinder has only 1 subdivisions, n equals : top face + cylinder surface + bottom face = 3
 * * Now, if the cylinder has 5 independent subdivisions (hasRings = true), n equals : top face + 5 stripe surfaces + bottom face = 2 + 5 = 7
 * * Finally, if the cylinder has 5 independent subdivisions and is enclose, n equals : top face + 5 x (stripe surface + 2 closing faces) + bottom face = 2 + 5 * 3 = 17
 * * Each array (color or UVs) is always ordered the same way : the first element is the bottom cap, the last element is the top cap. The other elements are each a ring surface.
 * * If `enclose` is false, a ring surface is one element.
 * * If `enclose` is true, a ring surface is 3 successive elements in the array : the tubular surface, then the two closing faces.
 * * Example how to set colors and textures on a sliced cylinder : https://www.html5gamedevs.com/topic/17945-creating-a-closed-slice-of-a-cylinder/#comment-106379
 * * You can also set the mesh side orientation with the values : BABYLON.Mesh.FRONTSIDE (default), BABYLON.Mesh.BACKSIDE or BABYLON.Mesh.DOUBLESIDE
 * * If you create a double-sided mesh, you can choose what parts of the texture image to crop and stick respectively on the front and the back sides with the parameters `frontUVs` and `backUVs` (Vector4). Detail here : https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/set#side-orientation
 * * The mesh can be set to updatable with the boolean parameter `updatable` (default false) if its internal geometry is supposed to change once created.
 * @param name defines the name of the mesh
 * @param options defines the options used to create the mesh
 * @param scene defines the hosting scene
 * @returns the cylinder mesh
 * @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/set#cylinder-or-cone
 */
function CreateCylinder(name, options = {}, scene) {
    const cylinder = new Mesh(name, scene);
    options.sideOrientation = Mesh._GetDefaultSideOrientation(options.sideOrientation);
    cylinder._originalBuilderSideOrientation = options.sideOrientation;
    const vertexData = CreateCylinderVertexData(options);
    vertexData.applyToMesh(cylinder, options.updatable);
    return cylinder;
}

/** This file must only contain pure code and pure imports */
/**
 * Creates the VertexData for an ellipsoid, defaults to a sphere
 * @param options an object used to set the following optional parameters for the box, required but can be empty
 * * segments sets the number of horizontal strips optional, default 32
 * * diameter sets the axes dimensions, diameterX, diameterY and diameterZ to the value of diameter, optional default 1
 * * diameterX sets the diameterX (x direction) of the ellipsoid, overwrites the diameterX set by diameter, optional, default diameter
 * * diameterY sets the diameterY (y direction) of the ellipsoid, overwrites the diameterY set by diameter, optional, default diameter
 * * diameterZ sets the diameterZ (z direction) of the ellipsoid, overwrites the diameterZ set by diameter, optional, default diameter
 * * arc a number from 0 to 1, to create an unclosed ellipsoid based on the fraction of the circumference (latitude) given by the arc value, optional, default 1
 * * slice a number from 0 to 1, to create an unclosed ellipsoid based on the fraction of the height (latitude) given by the arc value, optional, default 1
 * * sideOrientation optional and takes the values : Mesh.FRONTSIDE (default), Mesh.BACKSIDE or Mesh.DOUBLESIDE
 * * frontUvs only usable when you create a double-sided mesh, used to choose what parts of the texture image to crop and apply on the front side, optional, default vector4 (0, 0, 1, 1)
 * * backUVs only usable when you create a double-sided mesh, used to choose what parts of the texture image to crop and apply on the back side, optional, default vector4 (0, 0, 1, 1)
 * @returns the VertexData of the ellipsoid
 */
function CreateSphereVertexData(options) {
    const segments = (options.segments || 32) | 0;
    const diameterX = options.diameterX || options.diameter || 1;
    const diameterY = options.diameterY || options.diameter || 1;
    const diameterZ = options.diameterZ || options.diameter || 1;
    const arc = options.arc && (options.arc <= 0 || options.arc > 1) ? 1.0 : options.arc || 1.0;
    const slice = options.slice && options.slice <= 0 ? 1.0 : options.slice || 1.0;
    const sideOrientation = options.sideOrientation === 0 ? 0 : options.sideOrientation || VertexData.DEFAULTSIDE;
    const dedupTopBottomIndices = !!options.dedupTopBottomIndices;
    const radius = new Vector3(diameterX / 2, diameterY / 2, diameterZ / 2);
    const totalZRotationSteps = 2 + segments;
    const totalYRotationSteps = 2 * totalZRotationSteps;
    const indices = [];
    const positions = [];
    const normals = [];
    const uvs = [];
    for (let zRotationStep = 0; zRotationStep <= totalZRotationSteps; zRotationStep++) {
        const normalizedZ = zRotationStep / totalZRotationSteps;
        const angleZ = normalizedZ * Math.PI * slice;
        for (let yRotationStep = 0; yRotationStep <= totalYRotationSteps; yRotationStep++) {
            const normalizedY = yRotationStep / totalYRotationSteps;
            const angleY = normalizedY * Math.PI * 2 * arc;
            const rotationZ = Matrix.RotationZ(-angleZ);
            const rotationY = Matrix.RotationY(angleY);
            const afterRotZ = Vector3.TransformCoordinates(Vector3.Up(), rotationZ);
            const complete = Vector3.TransformCoordinates(afterRotZ, rotationY);
            const vertex = complete.multiply(radius);
            const normal = complete.divide(radius).normalize();
            positions.push(vertex.x, vertex.y, vertex.z);
            normals.push(normal.x, normal.y, normal.z);
            uvs.push(normalizedY, normalizedZ);
        }
        if (zRotationStep > 0) {
            const verticesCount = positions.length / 3;
            for (let firstIndex = verticesCount - 2 * (totalYRotationSteps + 1); firstIndex + totalYRotationSteps + 2 < verticesCount; firstIndex++) {
                if (dedupTopBottomIndices) {
                    if (zRotationStep > 1) {
                        indices.push(firstIndex);
                        indices.push(firstIndex + 1);
                        indices.push(firstIndex + totalYRotationSteps + 1);
                    }
                    if (zRotationStep < totalZRotationSteps || slice < 1.0) {
                        indices.push(firstIndex + totalYRotationSteps + 1);
                        indices.push(firstIndex + 1);
                        indices.push(firstIndex + totalYRotationSteps + 2);
                    }
                }
                else {
                    indices.push(firstIndex);
                    indices.push(firstIndex + 1);
                    indices.push(firstIndex + totalYRotationSteps + 1);
                    indices.push(firstIndex + totalYRotationSteps + 1);
                    indices.push(firstIndex + 1);
                    indices.push(firstIndex + totalYRotationSteps + 2);
                }
            }
        }
    }
    // Sides
    VertexData._ComputeSides(sideOrientation, positions, indices, normals, uvs, options.frontUVs, options.backUVs);
    // Result
    const vertexData = new VertexData();
    vertexData.indices = indices;
    vertexData.positions = positions;
    vertexData.normals = normals;
    vertexData.uvs = uvs;
    return vertexData;
}
/**
 * Creates a sphere mesh
 * * The parameter `diameter` sets the diameter size (float) of the sphere (default 1)
 * * You can set some different sphere dimensions, for instance to build an ellipsoid, by using the parameters `diameterX`, `diameterY` and `diameterZ` (all by default have the same value of `diameter`)
 * * The parameter `segments` sets the sphere number of horizontal stripes (positive integer, default 32)
 * * You can create an unclosed sphere with the parameter `arc` (positive float, default 1), valued between 0 and 1, what is the ratio of the circumference (latitude) : 2 x PI x ratio
 * * You can create an unclosed sphere on its height with the parameter `slice` (positive float, default1), valued between 0 and 1, what is the height ratio (longitude)
 * * You can also set the mesh side orientation with the values : BABYLON.Mesh.FRONTSIDE (default), BABYLON.Mesh.BACKSIDE or BABYLON.Mesh.DOUBLESIDE
 * * If you create a double-sided mesh, you can choose what parts of the texture image to crop and stick respectively on the front and the back sides with the parameters `frontUVs` and `backUVs` (Vector4). Detail here : https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/set#side-orientation
 * * The mesh can be set to updatable with the boolean parameter `updatable` (default false) if its internal geometry is supposed to change once created
 * @param name defines the name of the mesh
 * @param options defines the options used to create the mesh
 * @param scene defines the hosting scene
 * @returns the sphere mesh
 * @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/set#sphere
 */
function CreateSphere(name, options = {}, scene = null) {
    const sphere = new Mesh(name, scene);
    options.sideOrientation = Mesh._GetDefaultSideOrientation(options.sideOrientation);
    sphere._originalBuilderSideOrientation = options.sideOrientation;
    const vertexData = CreateSphereVertexData(options);
    vertexData.applyToMesh(sphere, options.updatable);
    return sphere;
}

/* eslint-disable @typescript-eslint/naming-convention */
var _PayloadReader_instances, _PayloadReader_view, _PayloadReader_end, _PayloadReader_require;
const COMMAND_MAGIC = 0x42445355;
const PROTOCOL_VERSION = 5;
const MISSING_OFFSET = 0xffffffff;
var Command;
(function (Command) {
    Command[Command["Scene"] = 1] = "Scene";
    Command[Command["Texture"] = 2] = "Texture";
    Command[Command["Material"] = 3] = "Material";
    Command[Command["TransformNode"] = 4] = "TransformNode";
    Command[Command["Skeleton"] = 5] = "Skeleton";
    Command[Command["Geometry"] = 6] = "Geometry";
    Command[Command["Mesh"] = 7] = "Mesh";
    Command[Command["Instance"] = 8] = "Instance";
    Command[Command["Animation"] = 9] = "Animation";
    Command[Command["AnalyticPrimitive"] = 10] = "AnalyticPrimitive";
    Command[Command["ThinInstances"] = 11] = "ThinInstances";
    Command[Command["MorphTarget"] = 12] = "MorphTarget";
})(Command || (Command = {}));
var AnalyticPrimitiveType;
(function (AnalyticPrimitiveType) {
    AnalyticPrimitiveType[AnalyticPrimitiveType["Cube"] = 0] = "Cube";
    AnalyticPrimitiveType[AnalyticPrimitiveType["Sphere"] = 1] = "Sphere";
    AnalyticPrimitiveType[AnalyticPrimitiveType["Cylinder"] = 2] = "Cylinder";
    AnalyticPrimitiveType[AnalyticPrimitiveType["Cone"] = 3] = "Cone";
})(AnalyticPrimitiveType || (AnalyticPrimitiveType = {}));
var PrimitiveAxis;
(function (PrimitiveAxis) {
    PrimitiveAxis[PrimitiveAxis["X"] = 0] = "X";
    PrimitiveAxis[PrimitiveAxis["Y"] = 1] = "Y";
    PrimitiveAxis[PrimitiveAxis["Z"] = 2] = "Z";
})(PrimitiveAxis || (PrimitiveAxis = {}));
var AnimationTarget;
(function (AnimationTarget) {
    AnimationTarget[AnimationTarget["Node"] = 0] = "Node";
    AnimationTarget[AnimationTarget["Bone"] = 1] = "Bone";
    AnimationTarget[AnimationTarget["MorphTarget"] = 2] = "MorphTarget";
})(AnimationTarget || (AnimationTarget = {}));
var AnimationProperty;
(function (AnimationProperty) {
    AnimationProperty[AnimationProperty["Position"] = 0] = "Position";
    AnimationProperty[AnimationProperty["RotationQuaternion"] = 1] = "RotationQuaternion";
    AnimationProperty[AnimationProperty["Scaling"] = 2] = "Scaling";
    AnimationProperty[AnimationProperty["Matrix"] = 3] = "Matrix";
    AnimationProperty[AnimationProperty["Influence"] = 4] = "Influence";
})(AnimationProperty || (AnimationProperty = {}));
var MaterialFlags;
(function (MaterialFlags) {
    MaterialFlags[MaterialFlags["DoubleSided"] = 1] = "DoubleSided";
    MaterialFlags[MaterialFlags["Unlit"] = 2] = "Unlit";
    MaterialFlags[MaterialFlags["AlphaBlend"] = 4] = "AlphaBlend";
})(MaterialFlags || (MaterialFlags = {}));
var TextureOutputChannel;
(function (TextureOutputChannel) {
    TextureOutputChannel[TextureOutputChannel["R"] = 0] = "R";
    TextureOutputChannel[TextureOutputChannel["G"] = 1] = "G";
    TextureOutputChannel[TextureOutputChannel["B"] = 2] = "B";
    TextureOutputChannel[TextureOutputChannel["A"] = 3] = "A";
    TextureOutputChannel[TextureOutputChannel["RGB"] = 4] = "RGB";
})(TextureOutputChannel || (TextureOutputChannel = {}));
var USDTextureColorSpace;
(function (USDTextureColorSpace) {
    USDTextureColorSpace[USDTextureColorSpace["Auto"] = 0] = "Auto";
    USDTextureColorSpace[USDTextureColorSpace["Raw"] = 1] = "Raw";
    USDTextureColorSpace[USDTextureColorSpace["SRGB"] = 2] = "SRGB";
})(USDTextureColorSpace || (USDTextureColorSpace = {}));
var MeshFlags;
(function (MeshFlags) {
    MeshFlags[MeshFlags["DoubleSided"] = 1] = "DoubleSided";
    MeshFlags[MeshFlags["LeftHanded"] = 2] = "LeftHanded";
})(MeshFlags || (MeshFlags = {}));
var GeometryFlags;
(function (GeometryFlags) {
    GeometryFlags[GeometryFlags["Normals"] = 1] = "Normals";
    GeometryFlags[GeometryFlags["Tangents"] = 2] = "Tangents";
    GeometryFlags[GeometryFlags["Uv0"] = 4] = "Uv0";
    GeometryFlags[GeometryFlags["Colors"] = 8] = "Colors";
    GeometryFlags[GeometryFlags["Skin0"] = 16] = "Skin0";
    GeometryFlags[GeometryFlags["Skin1"] = 32] = "Skin1";
})(GeometryFlags || (GeometryFlags = {}));
function expectedPayloadLength(opcode) {
    switch (opcode) {
        case 1 /* Command.Scene */:
            return 12;
        case 2 /* Command.Texture */:
            return 48;
        case 3 /* Command.Material */:
            return 96;
        case 4 /* Command.TransformNode */:
        case 5 /* Command.Skeleton */:
            return 20;
        case 6 /* Command.Geometry */:
            return 60;
        case 7 /* Command.Mesh */:
            return 40;
        case 8 /* Command.Instance */:
            return 16;
        case 9 /* Command.Animation */:
            return 32;
        case 10 /* Command.AnalyticPrimitive */:
            return 44;
        case 11 /* Command.ThinInstances */:
            return 12;
        case 12 /* Command.MorphTarget */:
            return 32;
        default:
            throw new Error(`Unknown OpenUSD Babylon command opcode ${opcode}.`);
    }
}
function readCommands(buffer) {
    const view = new DataView(buffer);
    if (view.byteLength < 16 || view.getUint32(0, true) !== COMMAND_MAGIC) {
        throw new Error("Invalid OpenUSD Babylon command buffer.");
    }
    if (view.getUint16(4, true) !== PROTOCOL_VERSION) {
        throw new Error(`Unsupported OpenUSD Babylon protocol ${view.getUint16(4, true)}.`);
    }
    const count = view.getUint32(8, true);
    const commands = [];
    let offset = 16;
    for (let index = 0; index < count; ++index) {
        if (offset + 8 > view.byteLength) {
            throw new Error("Truncated OpenUSD Babylon command header.");
        }
        const opcode = view.getUint16(offset, true);
        const flags = view.getUint16(offset + 2, true);
        const payloadLength = view.getUint32(offset + 4, true);
        const payloadOffset = offset + 8;
        const expectedLength = expectedPayloadLength(opcode);
        if (payloadLength !== expectedLength) {
            throw new Error(`Invalid payload length ${payloadLength} for command ${opcode}; ` + `expected ${expectedLength}.`);
        }
        if (payloadOffset + payloadLength > view.byteLength) {
            throw new Error("Truncated OpenUSD Babylon command payload.");
        }
        commands.push({ opcode, flags, payloadOffset, payloadLength });
        offset = payloadOffset + payloadLength;
    }
    if (offset !== view.byteLength) {
        throw new Error("Unexpected trailing data in OpenUSD Babylon command buffer.");
    }
    return commands;
}
class PayloadReader {
    constructor(buffer, offset, length) {
        _PayloadReader_instances.add(this);
        _PayloadReader_view.set(this, void 0);
        _PayloadReader_end.set(this, void 0);
        __classPrivateFieldSet(this, _PayloadReader_view, new DataView(buffer), "f");
        this.offset = offset;
        __classPrivateFieldSet(this, _PayloadReader_end, offset + length, "f");
    }
    u32() {
        __classPrivateFieldGet(this, _PayloadReader_instances, "m", _PayloadReader_require).call(this, 4);
        const value = __classPrivateFieldGet(this, _PayloadReader_view, "f").getUint32(this.offset, true);
        this.offset += 4;
        return value;
    }
    f32() {
        __classPrivateFieldGet(this, _PayloadReader_instances, "m", _PayloadReader_require).call(this, 4);
        const value = __classPrivateFieldGet(this, _PayloadReader_view, "f").getFloat32(this.offset, true);
        this.offset += 4;
        return value;
    }
}
_PayloadReader_view = new WeakMap(), _PayloadReader_end = new WeakMap(), _PayloadReader_instances = new WeakSet(), _PayloadReader_require = function _PayloadReader_require(byteLength) {
    if (this.offset + byteLength > __classPrivateFieldGet(this, _PayloadReader_end, "f")) {
        throw new Error("OpenUSD Babylon command payload read exceeded its bounds.");
    }
};

/* eslint-disable @typescript-eslint/naming-convention */
class DirectAssetContainer extends AbstractAssetContainer {
    dispose() {
        for (const animationGroup of this.animationGroups.splice(0)) {
            animationGroup.dispose();
        }
        for (const mesh of this.meshes.splice(0)) {
            mesh.dispose();
        }
        for (const manager of this.morphTargetManagers.splice(0)) {
            manager.dispose();
        }
        for (const skeleton of this.skeletons.splice(0)) {
            skeleton.dispose();
        }
        for (const multiMaterial of this.multiMaterials.splice(0)) {
            multiMaterial.dispose();
        }
        for (const material of this.materials.splice(0)) {
            material.dispose();
        }
        for (const geometry of this.geometries.splice(0)) {
            geometry.dispose();
        }
        for (const transformNode of this.transformNodes.splice(0)) {
            transformNode.dispose();
        }
        for (const texture of this.textures.splice(0)) {
            texture.dispose();
        }
        this.rootNodes.length = 0;
    }
}
const decoder = new TextDecoder();
const NODE_MATRIX_PROPERTY = "__babylonUsdLocalMatrix";
function assertRange(data, offset, count, bytesPerElement, label) {
    if (!Number.isInteger(offset) ||
        !Number.isInteger(count) ||
        offset < 0 ||
        count < 0 ||
        offset % Math.min(bytesPerElement, 4) !== 0 ||
        count > Math.floor((data.byteLength - offset) / bytesPerElement)) {
        throw new Error(`Invalid ${label} range in OpenUSD Babylon data buffer.`);
    }
}
function stringAt(data, offset, length) {
    assertRange(data, offset, length, 1, "string");
    return decoder.decode(new Uint8Array(data, offset, length));
}
function matrixAt(data, offset) {
    assertRange(data, offset, 16, 4, "matrix");
    const values = new Float32Array(data, offset, 16);
    return Matrix.FromValues(values[0], values[1], values[2], values[3], values[4], values[5], values[6], values[7], values[8], values[9], values[10], values[11], values[12], values[13], values[14], values[15]);
}
function mimeType(value) {
    switch (value) {
        case 2:
            return "image/jpeg";
        case 3:
            return "image/bmp";
        case 4:
            return "image/webp";
        default:
            return "image/png";
    }
}
function wrapMode(value) {
    switch (value) {
        case 0:
            return Texture.CLAMP_ADDRESSMODE;
        case 1:
            return Texture.WRAP_ADDRESSMODE;
        case 2:
            return Texture.MIRROR_ADDRESSMODE;
        default:
            throw new Error(`Invalid texture wrap mode ${value}.`);
    }
}
async function awaitAbortableAsync(promise, signal) {
    if (!signal) {
        return await promise;
    }
    let onAbort;
    const aborted = new Promise((_resolve, reject) => {
        onAbort = () => reject(signal.reason instanceof Error ? signal.reason : new Error("USD materialization was aborted."));
        signal.addEventListener("abort", onAbort, { once: true });
        if (signal.aborted) {
            onAbort();
        }
    });
    try {
        return await Promise.race([promise, aborted]);
    }
    finally {
        if (onAbort) {
            signal.removeEventListener("abort", onAbort);
        }
    }
}
async function materializeCommandBuffers(scene, commandBuffer, dataBuffer, addToScene, signal) {
    signal?.throwIfAborted();
    const started = performance.now();
    const commands = readCommands(commandBuffer);
    const container = addToScene ? new DirectAssetContainer() : new AssetContainer(scene);
    const nodes = new Map();
    const pendingParents = [];
    const textures = new Map();
    const materials = new Map();
    const doubleSidedMaterials = new Map();
    const skeletons = new Map();
    const bones = new Map();
    const geometries = new Map();
    const meshes = new Map();
    const morphTargetManagers = new Map();
    const morphTargets = new Map();
    const classicInstanceSources = new Set();
    const thinInstanceSources = new Set();
    const animationGroups = new Map();
    const textureLoads = [];
    const textureUrls = new Set();
    const materialTextureBindings = [];
    const processedTextures = new Map();
    const assetContainer = container instanceof AssetContainer ? container : undefined;
    let root;
    let timeCodesPerSecond = 24;
    let rollingBack = false;
    const caps = scene.getEngine().getCaps();
    const processedTextureType = caps.textureHalfFloatRender && caps.textureHalfFloatLinearFiltering
        ? Constants.TEXTURETYPE_HALF_FLOAT
        : caps.textureFloatRender && caps.textureFloatLinearFiltering
            ? Constants.TEXTURETYPE_FLOAT
            : Constants.TEXTURETYPE_UNSIGNED_BYTE;
    const trackAsset = (assets, asset) => {
        assets.push(asset);
        if (assetContainer) {
            asset._parentContainer = assetContainer;
        }
    };
    const applyMeshOrientation = (mesh, flags) => {
        const sourceIsRightHanded = !(flags & 2 /* MeshFlags.LeftHanded */);
        mesh.sideOrientation = scene.useRightHandedSystem === sourceIsRightHanded ? Material.CounterClockWiseSideOrientation : Material.ClockWiseSideOrientation;
    };
    const materialForMesh = (id, doubleSided) => {
        const material = materials.get(id);
        if (!material || !doubleSided || !material.backFaceCulling) {
            return material ?? null;
        }
        let variant = doubleSidedMaterials.get(id);
        if (!variant) {
            variant = material.clone(`${material.name} (double-sided)`);
            trackAsset(container.materials, variant);
            variant.backFaceCulling = false;
            variant.twoSidedLighting = true;
            doubleSidedMaterials.set(id, variant);
        }
        return variant;
    };
    const binding = (textureId, channel, label) => {
        if (textureId === MISSING_OFFSET) {
            if (channel !== MISSING_OFFSET) {
                throw new Error(`USD ${label} binding has a channel without a texture.`);
            }
            return undefined;
        }
        const descriptor = textures.get(textureId);
        if (!descriptor) {
            throw new Error(`USD ${label} binding references missing texture ${textureId}.`);
        }
        if (channel < 0 /* TextureOutputChannel.R */ || channel > 4 /* TextureOutputChannel.RGB */) {
            throw new Error(`USD ${label} binding has invalid output channel ${channel}.`);
        }
        return { descriptor, channel };
    };
    const channelIndex = (channel) => {
        if (channel === 4 /* TextureOutputChannel.RGB */) {
            throw new Error("A scalar USD texture binding cannot use the RGB output.");
        }
        return channel;
    };
    const processorChannel = (channel) => {
        switch (channel) {
            case 0 /* TextureOutputChannel.R */:
                return TextureChannel.R;
            case 1 /* TextureOutputChannel.G */:
                return TextureChannel.G;
            case 2 /* TextureOutputChannel.B */:
                return TextureChannel.B;
            case 3 /* TextureOutputChannel.A */:
                return TextureChannel.A;
            default:
                return TextureChannel.RGBA;
        }
    };
    const processorColorSpace = (descriptor) => descriptor.sourceColorSpace === 1 /* USDTextureColorSpace.Raw */ ? TextureColorSpace.Linear : TextureColorSpace.SRGB;
    const scalarTextureIsLinear = (binding) => binding.descriptor.sourceColorSpace === 1 /* USDTextureColorSpace.Raw */;
    const valueTransformIs = (descriptor, scale, bias) => scale.every((value, index) => descriptor.scale[index] === value) && bias.every((value, index) => descriptor.bias[index] === value);
    const trackProcessedTexture = (texture) => {
        trackAsset(container.textures, texture);
        return texture;
    };
    const processTextureAsync = async (name, binding, scale, bias, channel = binding.channel, preserveRange = false) => {
        const source = binding.descriptor;
        const size = source.texture.getSize();
        const supportsMipMaps = !scene.getEngine().needPOTTextures || ((size.width & (size.width - 1)) === 0 && (size.height & (size.height - 1)) === 0);
        const outputOptions = {
            textureType: preserveRange ? processedTextureType : Constants.TEXTURETYPE_UNSIGNED_BYTE,
            samplingMode: supportsMipMaps ? Constants.TEXTURE_TRILINEAR_SAMPLINGMODE : Constants.TEXTURE_BILINEAR_SAMPLINGMODE,
            generateMipMaps: supportsMipMaps,
        };
        if (preserveRange &&
            processedTextureType === Constants.TEXTURETYPE_UNSIGNED_BYTE &&
            scale.slice(0, 3).some((value, index) => Math.min(bias[index], bias[index] + value) < 0)) {
            throw new Error(`USD texture processing for '${name}' requires a floating-point render target to preserve signed values.`);
        }
        const key = `${source.id}:${channel}:${scale.join(",")}:${bias.join(",")}:${preserveRange}`;
        const cached = processedTextures.get(key);
        if (cached) {
            return await cached;
        }
        const processing = (async () => {
            const a = new Color4(bias[0], bias[1], bias[2], bias[3]);
            const b = new Color4(bias[0] + scale[0], bias[1] + scale[1], bias[2] + scale[2], bias[3] + scale[3]);
            const previousBlockEntityCollection = scene._blockEntityCollection;
            scene._blockEntityCollection = true;
            let processingPromise;
            try {
                processingPromise = LerpTexturesAsync(name, CreateFactorOperand(a), CreateFactorOperand(b), CreateTextureOperand(source.texture, processorChannel(channel), processorColorSpace(source)), scene, TextureColorSpace.Linear, undefined, outputOptions);
            }
            finally {
                scene._blockEntityCollection = previousBlockEntityCollection;
            }
            const processed = await processingPromise;
            if (!processed.texture) {
                throw new Error(`USD texture processing for '${name}' did not produce a texture.`);
            }
            if (rollingBack || signal?.aborted) {
                processed.dispose?.();
                if (signal?.aborted) {
                    signal.throwIfAborted();
                }
                throw new Error("USD materialization was rolled back.");
            }
            if (!assetContainer) {
                scene.addTexture(processed.texture);
            }
            const texture = trackProcessedTexture(processed.texture);
            texture.gammaSpace = false;
            const transformedTexture = texture;
            transformedTexture.uRotationCenter = source.texture.uRotationCenter;
            transformedTexture.vRotationCenter = source.texture.vRotationCenter;
            transformedTexture.wRotationCenter = source.texture.wRotationCenter;
            transformedTexture.homogeneousRotationInUVTransform = source.texture.homogeneousRotationInUVTransform;
            return texture;
        })();
        processedTextures.set(key, processing);
        try {
            return await processing;
        }
        catch (error) {
            processedTextures.delete(key);
            throw error;
        }
    };
    const processScalarTextureAsync = async (name, binding) => {
        const index = channelIndex(binding.channel);
        const scale = binding.descriptor.scale[index];
        const bias = binding.descriptor.bias[index];
        return await processTextureAsync(name, binding, [scale, scale, scale, 1], [bias, bias, bias, 0], binding.channel);
    };
    const applyMaterialTextureBindingsAsync = async (bindings) => {
        const { material, normalScale, base, opacity, normal, metallic, roughness, occlusion, emissive } = bindings;
        if (base) {
            if (base.channel !== 4 /* TextureOutputChannel.RGB */) {
                throw new Error("A USD base-color texture must use the RGB output.");
            }
            material.albedoColor = Color3.White();
            material.albedoTexture = valueTransformIs(base.descriptor, [1, 1, 1, 1], [0, 0, 0, 0])
                ? base.descriptor.texture
                : await processTextureAsync(`${material.name} base color`, base, base.descriptor.scale, base.descriptor.bias);
        }
        if (emissive) {
            if (emissive.channel !== 4 /* TextureOutputChannel.RGB */) {
                throw new Error("A USD emissive texture must use the RGB output.");
            }
            const descriptor = emissive.descriptor;
            const zeroBias = descriptor.bias.slice(0, 3).every((value) => value === 0);
            if (zeroBias) {
                material.emissiveColor = new Color3(descriptor.scale[0], descriptor.scale[1], descriptor.scale[2]);
                material.emissiveTexture = descriptor.texture;
            }
            else {
                const factors = Array.from({ length: 3 }, (_, index) => Math.max(1, Math.abs(descriptor.bias[index]), Math.abs(descriptor.bias[index] + descriptor.scale[index])));
                const scale = descriptor.scale.map((value, index) => (index < 3 ? value / factors[index] : value));
                const bias = descriptor.bias.map((value, index) => (index < 3 ? value / factors[index] : value));
                material.emissiveColor = new Color3(factors[0], factors[1], factors[2]);
                material.emissiveTexture = await processTextureAsync(`${material.name} emissive`, emissive, scale, bias, emissive.channel, true);
            }
        }
        if (normal) {
            if (normal.channel !== 4 /* TextureOutputChannel.RGB */) {
                throw new Error("A USD normal texture must use the RGB output.");
            }
            const canonicalNormal = normal.descriptor.sourceColorSpace === 1 /* USDTextureColorSpace.Raw */ && valueTransformIs(normal.descriptor, [2, 2, 2, 1], [-1, -1, -1, 0]);
            if (canonicalNormal) {
                material.bumpTexture = normal.descriptor.texture;
            }
            else {
                const scale = Array.from(normal.descriptor.scale, (value) => value * 0.5);
                const bias = Array.from(normal.descriptor.bias, (value, index) => (index < 3 ? (value + 1) * 0.5 : value));
                material.bumpTexture = await processTextureAsync(`${material.name} normal`, normal, scale, bias);
            }
            material.bumpTexture.gammaSpace = false;
            material.bumpTexture.level = normalScale;
        }
        const packedMetallicRoughness = metallic &&
            roughness &&
            metallic.descriptor === roughness.descriptor &&
            (metallic.channel === 0 /* TextureOutputChannel.R */ || metallic.channel === 2 /* TextureOutputChannel.B */) &&
            (roughness.channel === 1 /* TextureOutputChannel.G */ || roughness.channel === 3 /* TextureOutputChannel.A */) &&
            scalarTextureIsLinear(metallic) &&
            metallic.descriptor.bias[channelIndex(metallic.channel)] === 0 &&
            roughness.descriptor.bias[channelIndex(roughness.channel)] === 0;
        let packedOcclusion = false;
        if (packedMetallicRoughness) {
            const descriptor = metallic.descriptor;
            material.metallicTexture = descriptor.texture;
            material.metallic = (material.metallic ?? 1) * descriptor.scale[channelIndex(metallic.channel)];
            material.roughness = (material.roughness ?? 1) * descriptor.scale[channelIndex(roughness.channel)];
            material.useRoughnessFromMetallicTextureAlpha = roughness.channel === 3 /* TextureOutputChannel.A */;
            material.useRoughnessFromMetallicTextureGreen = roughness.channel === 1 /* TextureOutputChannel.G */;
            material.useMetallnessFromMetallicTextureBlue = metallic.channel === 2 /* TextureOutputChannel.B */;
            packedOcclusion =
                occlusion?.descriptor === descriptor &&
                    occlusion.channel === 0 /* TextureOutputChannel.R */ &&
                    descriptor.scale[0 /* TextureOutputChannel.R */] === 1 &&
                    descriptor.bias[0 /* TextureOutputChannel.R */] === 0;
            material.useAmbientOcclusionFromMetallicTextureRed = packedOcclusion;
        }
        else {
            if (metallic) {
                const index = channelIndex(metallic.channel);
                const direct = scalarTextureIsLinear(metallic) &&
                    (metallic.channel === 0 /* TextureOutputChannel.R */ || metallic.channel === 2 /* TextureOutputChannel.B */) &&
                    metallic.descriptor.bias[index] === 0;
                material.metallicTexture = direct ? metallic.descriptor.texture : await processScalarTextureAsync(`${material.name} metallic`, metallic);
                material.useRoughnessFromMetallicTextureAlpha = false;
                material.useRoughnessFromMetallicTextureGreen = false;
                material.useMetallnessFromMetallicTextureBlue = direct && metallic.channel === 2 /* TextureOutputChannel.B */;
                material.metallic = direct ? (material.metallic ?? 1) * metallic.descriptor.scale[index] : 1;
            }
            if (roughness) {
                const index = channelIndex(roughness.channel);
                const direct = scalarTextureIsLinear(roughness) && roughness.channel === 0 /* TextureOutputChannel.R */ && roughness.descriptor.bias[index] === 0;
                material.microSurfaceTexture = direct ? roughness.descriptor.texture : await processScalarTextureAsync(`${material.name} roughness`, roughness);
                material.microSurfaceTexture.gammaSpace = direct ? roughness.descriptor.texture.gammaSpace : false;
                material.roughness = direct ? (material.roughness ?? 1) * roughness.descriptor.scale[index] : 1;
            }
        }
        if (occlusion && !packedOcclusion) {
            const index = channelIndex(occlusion.channel);
            const direct = scalarTextureIsLinear(occlusion) &&
                occlusion.channel === 0 /* TextureOutputChannel.R */ &&
                occlusion.descriptor.scale[index] === 1 &&
                occlusion.descriptor.bias[index] === 0;
            material.ambientTexture = direct ? occlusion.descriptor.texture : await processScalarTextureAsync(`${material.name} occlusion`, occlusion);
            material.useAmbientInGrayScale = true;
        }
        if (opacity) {
            if (base &&
                material.albedoTexture &&
                opacity.descriptor === base.descriptor &&
                opacity.channel === 3 /* TextureOutputChannel.A */ &&
                opacity.descriptor.scale[3 /* TextureOutputChannel.A */] === 1 &&
                opacity.descriptor.bias[3 /* TextureOutputChannel.A */] === 0) {
                material.albedoTexture.hasAlpha = true;
                material.useAlphaFromAlbedoTexture = true;
            }
            else {
                const direct = opacity.channel === 3 /* TextureOutputChannel.A */ && opacity.descriptor.scale[3 /* TextureOutputChannel.A */] === 1 && opacity.descriptor.bias[3 /* TextureOutputChannel.A */] === 0;
                material.opacityTexture = direct ? opacity.descriptor.texture : await processScalarTextureAsync(`${material.name} opacity`, opacity);
                material.opacityTexture.gammaSpace = direct ? opacity.descriptor.texture.gammaSpace : false;
                material.opacityTexture.getAlphaFromRGB = !direct;
            }
        }
        const doubleSidedVariant = doubleSidedMaterials.get(bindings.id);
        if (doubleSidedVariant) {
            doubleSidedVariant.albedoColor.copyFrom(material.albedoColor);
            doubleSidedVariant.albedoTexture = material.albedoTexture;
            doubleSidedVariant.emissiveColor.copyFrom(material.emissiveColor);
            doubleSidedVariant.emissiveTexture = material.emissiveTexture;
            doubleSidedVariant.bumpTexture = material.bumpTexture;
            doubleSidedVariant.metallic = material.metallic;
            doubleSidedVariant.roughness = material.roughness;
            doubleSidedVariant.metallicTexture = material.metallicTexture;
            doubleSidedVariant.microSurfaceTexture = material.microSurfaceTexture;
            doubleSidedVariant.ambientTexture = material.ambientTexture;
            doubleSidedVariant.opacityTexture = material.opacityTexture;
            doubleSidedVariant.alpha = material.alpha;
            doubleSidedVariant.useAlphaFromAlbedoTexture = material.useAlphaFromAlbedoTexture;
            doubleSidedVariant.useRoughnessFromMetallicTextureAlpha = material.useRoughnessFromMetallicTextureAlpha;
            doubleSidedVariant.useRoughnessFromMetallicTextureGreen = material.useRoughnessFromMetallicTextureGreen;
            doubleSidedVariant.useMetallnessFromMetallicTextureBlue = material.useMetallnessFromMetallicTextureBlue;
            doubleSidedVariant.useAmbientOcclusionFromMetallicTextureRed = material.useAmbientOcclusionFromMetallicTextureRed;
            doubleSidedVariant.useAmbientInGrayScale = material.useAmbientInGrayScale;
        }
    };
    try {
        const previousBlockEntityCollection = scene._blockEntityCollection;
        if (!addToScene) {
            scene._blockEntityCollection = true;
        }
        try {
            for (const command of commands) {
                const payload = new PayloadReader(commandBuffer, command.payloadOffset, command.payloadLength);
                switch (command.opcode) {
                    case 1 /* Command.Scene */: {
                        const zUp = payload.u32() === 1;
                        const metersPerUnit = payload.f32();
                        timeCodesPerSecond = payload.f32() || 24;
                        root = new TransformNode("USD Root", scene);
                        trackAsset(container.transformNodes, root);
                        container.rootNodes.push(root);
                        root.rotationQuaternion = zUp ? Quaternion.FromArray([-0.7071068, 0, 0, 0.7071068]) : Quaternion.Identity();
                        root.scaling.copyFrom(scene.useRightHandedSystem
                            ? new Vector3(metersPerUnit, metersPerUnit, metersPerUnit)
                            : zUp
                                ? new Vector3(metersPerUnit, -metersPerUnit, metersPerUnit)
                                : new Vector3(metersPerUnit, metersPerUnit, -metersPerUnit));
                        break;
                    }
                    case 2 /* Command.Texture */: {
                        const id = payload.u32();
                        if (textures.has(id)) {
                            throw new Error(`Duplicate USD texture ${id}.`);
                        }
                        const nameOffset = payload.u32();
                        const nameLength = payload.u32();
                        const mime = mimeType(payload.u32());
                        const imageOffset = payload.u32();
                        const imageLength = payload.u32();
                        const coordinatesIndex = payload.u32();
                        const transformOffset = payload.u32();
                        const wrapU = payload.u32();
                        const wrapV = payload.u32();
                        const sourceColorSpace = payload.u32();
                        const valueTransformOffset = payload.u32();
                        assertRange(dataBuffer, transformOffset, 5, 4, "texture transform");
                        assertRange(dataBuffer, valueTransformOffset, 8, 4, "texture value transform");
                        assertRange(dataBuffer, imageOffset, imageLength, 1, "texture image");
                        if (sourceColorSpace < 0 /* USDTextureColorSpace.Auto */ || sourceColorSpace > 2 /* USDTextureColorSpace.SRGB */) {
                            throw new Error(`Invalid USD texture color space ${sourceColorSpace}.`);
                        }
                        const transform = new Float32Array(dataBuffer, transformOffset, 5);
                        const valueTransform = new Float32Array(dataBuffer, valueTransformOffset, 8);
                        if (![...transform, ...valueTransform].every(Number.isFinite)) {
                            throw new Error(`USD texture ${id} has a non-finite transform.`);
                        }
                        const bytes = new Uint8Array(dataBuffer, imageOffset, imageLength);
                        const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
                        textureUrls.add(url);
                        let resolveLoad;
                        let rejectLoad;
                        const loaded = new Promise((resolve, reject) => {
                            resolveLoad = resolve;
                            rejectLoad = reject;
                        });
                        textureLoads.push(loaded);
                        const texture = new Texture(url, scene, false, false, Texture.TRILINEAR_SAMPLINGMODE, resolveLoad, (message, exception) => {
                            URL.revokeObjectURL(url);
                            rejectLoad(exception instanceof Error ? exception : new Error(message || `Could not load texture '${url}'.`));
                        });
                        trackAsset(container.textures, texture);
                        texture.onDisposeObservable.addOnce(() => URL.revokeObjectURL(url));
                        texture.name = stringAt(dataBuffer, nameOffset, nameLength);
                        texture.coordinatesIndex = coordinatesIndex;
                        texture.uScale = transform[0];
                        texture.vScale = transform[1];
                        texture.uRotationCenter = 0;
                        texture.vRotationCenter = 0;
                        texture.uOffset = transform[2] - transform[1] * Math.sin(transform[4]);
                        texture.vOffset = 1 - transform[1] * Math.cos(transform[4]) - transform[3];
                        texture.wAng = -transform[4];
                        texture.wrapU = wrapMode(wrapU);
                        texture.wrapV = wrapMode(wrapV);
                        texture.gammaSpace = sourceColorSpace !== 1 /* USDTextureColorSpace.Raw */;
                        textures.set(id, {
                            id,
                            texture,
                            sourceColorSpace,
                            scale: valueTransform.subarray(0, 4),
                            bias: valueTransform.subarray(4, 8),
                        });
                        break;
                    }
                    case 3 /* Command.Material */: {
                        const id = payload.u32();
                        const nameOffset = payload.u32();
                        const nameLength = payload.u32();
                        const baseOffset = payload.u32();
                        const emissiveOffset = payload.u32();
                        const metallic = payload.f32();
                        const roughness = payload.f32();
                        const normalScale = payload.f32();
                        const alphaCutoff = payload.f32();
                        const flags = payload.u32();
                        const textureIds = Array.from({ length: 7 }, () => payload.u32());
                        const textureChannels = Array.from({ length: 7 }, () => payload.u32());
                        assertRange(dataBuffer, baseOffset, 4, 4, "material base color");
                        assertRange(dataBuffer, emissiveOffset, 3, 4, "material emissive color");
                        const base = new Float32Array(dataBuffer, baseOffset, 4);
                        const emissive = new Float32Array(dataBuffer, emissiveOffset, 3);
                        const material = new PBRMaterial(stringAt(dataBuffer, nameOffset, nameLength), scene);
                        trackAsset(container.materials, material);
                        material.id = `usd-material-${id}`;
                        material.albedoColor = new Color3(base[0], base[1], base[2]);
                        material.alpha = base[3];
                        material.metallic = metallic;
                        material.roughness = roughness;
                        material.emissiveColor = new Color3(emissive[0], emissive[1], emissive[2]);
                        const doubleSided = Boolean(flags & 1 /* MaterialFlags.DoubleSided */);
                        material.backFaceCulling = !doubleSided;
                        material.twoSidedLighting = doubleSided;
                        material.unlit = Boolean(flags & 2 /* MaterialFlags.Unlit */);
                        if (flags & 4 /* MaterialFlags.AlphaBlend */) {
                            material.transparencyMode = 2;
                        }
                        if (alphaCutoff > 0) {
                            material.transparencyMode = 1;
                            material.alphaCutOff = alphaCutoff;
                        }
                        materialTextureBindings.push({
                            id,
                            material,
                            normalScale,
                            base: binding(textureIds[0], textureChannels[0], "base-color texture"),
                            opacity: binding(textureIds[1], textureChannels[1], "opacity texture"),
                            normal: binding(textureIds[2], textureChannels[2], "normal texture"),
                            metallic: binding(textureIds[3], textureChannels[3], "metallic texture"),
                            roughness: binding(textureIds[4], textureChannels[4], "roughness texture"),
                            occlusion: binding(textureIds[5], textureChannels[5], "occlusion texture"),
                            emissive: binding(textureIds[6], textureChannels[6], "emissive texture"),
                        });
                        materials.set(id, material);
                        break;
                    }
                    case 4 /* Command.TransformNode */: {
                        const id = payload.u32();
                        const parentId = payload.u32();
                        const nameOffset = payload.u32();
                        const nameLength = payload.u32();
                        const matrixOffset = payload.u32();
                        const node = new TransformNode(stringAt(dataBuffer, nameOffset, nameLength), scene);
                        trackAsset(container.transformNodes, node);
                        node.setPreTransformMatrix(matrixAt(dataBuffer, matrixOffset));
                        Object.defineProperty(node, NODE_MATRIX_PROPERTY, {
                            configurable: true,
                            get: () => node.getPivotMatrix(),
                            set: (matrix) => node.setPreTransformMatrix(matrix),
                        });
                        nodes.set(id, node);
                        if (parentId === MISSING_OFFSET) {
                            node.parent = root ?? null;
                        }
                        else {
                            pendingParents.push({ node, parentId });
                        }
                        break;
                    }
                    case 5 /* Command.Skeleton */: {
                        const id = payload.u32();
                        const nameOffset = payload.u32();
                        const nameLength = payload.u32();
                        const jointCount = payload.u32();
                        const jointsOffset = payload.u32();
                        const skeleton = new Skeleton(stringAt(dataBuffer, nameOffset, nameLength), `usd-skeleton-${id}`, scene);
                        trackAsset(container.skeletons, skeleton);
                        const jointView = new DataView(dataBuffer);
                        assertRange(dataBuffer, jointsOffset, jointCount * 6, 4, "skeleton joints");
                        const created = [];
                        for (let index = 0; index < jointCount; ++index) {
                            const offset = jointsOffset + index * 24;
                            const parentIndex = jointView.getUint32(offset, true);
                            const boneId = jointView.getUint32(offset + 4, true);
                            const jointNameOffset = jointView.getUint32(offset + 8, true);
                            const jointNameLength = jointView.getUint32(offset + 12, true);
                            const restMatrixOffset = jointView.getUint32(offset + 16, true);
                            const bindMatrixOffset = jointView.getUint32(offset + 20, true);
                            if (parentIndex !== MISSING_OFFSET && parentIndex >= index) {
                                throw new Error(`Skeleton ${id} has an invalid parent joint index.`);
                            }
                            const bone = new Bone(stringAt(dataBuffer, jointNameOffset, jointNameLength), skeleton, parentIndex === MISSING_OFFSET ? null : created[parentIndex], matrixAt(dataBuffer, restMatrixOffset), matrixAt(dataBuffer, restMatrixOffset), matrixAt(dataBuffer, bindMatrixOffset), index);
                            created.push(bone);
                            bones.set(boneId, bone);
                        }
                        skeletons.set(id, skeleton);
                        break;
                    }
                    case 6 /* Command.Geometry */: {
                        const id = payload.u32();
                        geometries.set(id, {
                            vertexCount: payload.u32(),
                            indexCount: payload.u32(),
                            flags: payload.u32(),
                            positions: payload.u32(),
                            normals: payload.u32(),
                            tangents: payload.u32(),
                            uv0: payload.u32(),
                            colors: payload.u32(),
                            joints0: payload.u32(),
                            weights0: payload.u32(),
                            joints1: payload.u32(),
                            weights1: payload.u32(),
                            indices: payload.u32(),
                            influences: payload.u32(),
                        });
                        break;
                    }
                    case 7 /* Command.Mesh */: {
                        const id = payload.u32();
                        const nodeId = payload.u32();
                        const geometryId = payload.u32();
                        const materialId = payload.u32();
                        const nameOffset = payload.u32();
                        const nameLength = payload.u32();
                        const flags = payload.u32();
                        const skeletonId = payload.u32();
                        const submeshesOffset = payload.u32();
                        const submeshCount = payload.u32();
                        const descriptor = geometries.get(geometryId);
                        if (!descriptor) {
                            throw new Error(`Mesh ${id} references missing geometry ${geometryId}.`);
                        }
                        const mesh = new Mesh(stringAt(dataBuffer, nameOffset, nameLength), scene);
                        trackAsset(container.meshes, mesh);
                        applyMeshOrientation(mesh, flags);
                        mesh.parent = nodes.get(nodeId) ?? root ?? null;
                        const vertexData = new VertexData();
                        assertRange(dataBuffer, descriptor.positions, descriptor.vertexCount * 3, 4, "positions");
                        vertexData.positions = new Float32Array(dataBuffer, descriptor.positions, descriptor.vertexCount * 3);
                        if (descriptor.flags & 1 /* GeometryFlags.Normals */) {
                            assertRange(dataBuffer, descriptor.normals, descriptor.vertexCount * 3, 4, "normals");
                            vertexData.normals = new Float32Array(dataBuffer, descriptor.normals, descriptor.vertexCount * 3);
                        }
                        if (descriptor.flags & 2 /* GeometryFlags.Tangents */) {
                            assertRange(dataBuffer, descriptor.tangents, descriptor.vertexCount * 4, 4, "tangents");
                            vertexData.tangents = new Float32Array(dataBuffer, descriptor.tangents, descriptor.vertexCount * 4);
                        }
                        if (descriptor.flags & 4 /* GeometryFlags.Uv0 */) {
                            assertRange(dataBuffer, descriptor.uv0, descriptor.vertexCount * 2, 4, "texture coordinates");
                            vertexData.uvs = new Float32Array(dataBuffer, descriptor.uv0, descriptor.vertexCount * 2);
                        }
                        if (descriptor.flags & 8 /* GeometryFlags.Colors */) {
                            assertRange(dataBuffer, descriptor.colors, descriptor.vertexCount * 4, 4, "vertex colors");
                            vertexData.colors = new Float32Array(dataBuffer, descriptor.colors, descriptor.vertexCount * 4);
                        }
                        if (descriptor.flags & 16 /* GeometryFlags.Skin0 */) {
                            assertRange(dataBuffer, descriptor.joints0, descriptor.vertexCount * 4, 2, "joint indices");
                            assertRange(dataBuffer, descriptor.weights0, descriptor.vertexCount * 4, 4, "joint weights");
                            vertexData.matricesIndices = Float32Array.from(new Uint16Array(dataBuffer, descriptor.joints0, descriptor.vertexCount * 4));
                            vertexData.matricesWeights = new Float32Array(dataBuffer, descriptor.weights0, descriptor.vertexCount * 4);
                        }
                        if (descriptor.flags & 32 /* GeometryFlags.Skin1 */) {
                            assertRange(dataBuffer, descriptor.joints1, descriptor.vertexCount * 4, 2, "extra joint indices");
                            assertRange(dataBuffer, descriptor.weights1, descriptor.vertexCount * 4, 4, "extra joint weights");
                            vertexData.matricesIndicesExtra = Float32Array.from(new Uint16Array(dataBuffer, descriptor.joints1, descriptor.vertexCount * 4));
                            vertexData.matricesWeightsExtra = new Float32Array(dataBuffer, descriptor.weights1, descriptor.vertexCount * 4);
                        }
                        assertRange(dataBuffer, descriptor.indices, descriptor.indexCount, 4, "indices");
                        vertexData.indices = new Uint32Array(dataBuffer, descriptor.indices, descriptor.indexCount);
                        vertexData.applyToMesh(mesh, true);
                        if (mesh.geometry) {
                            trackAsset(container.geometries, mesh.geometry);
                        }
                        mesh.numBoneInfluencers = Math.min(descriptor.influences, 8);
                        if (skeletonId !== MISSING_OFFSET) {
                            mesh.skeleton = skeletons.get(skeletonId) ?? null;
                        }
                        const submeshView = new DataView(dataBuffer);
                        assertRange(dataBuffer, submeshesOffset, submeshCount * 5, 4, "submeshes");
                        const doubleSided = Boolean(flags & 1 /* MeshFlags.DoubleSided */);
                        if (submeshCount === 1 && materialId !== MISSING_OFFSET) {
                            mesh.material = materialForMesh(materialId, doubleSided);
                        }
                        else {
                            const multi = new MultiMaterial(`${mesh.name} materials`, scene);
                            trackAsset(container.multiMaterials, multi);
                            for (let index = 0; index < submeshCount; ++index) {
                                const offset = submeshesOffset + index * 20;
                                multi.subMaterials.push(materialForMesh(submeshView.getUint32(offset, true), doubleSided));
                            }
                            mesh.material = multi;
                        }
                        mesh.releaseSubMeshes();
                        for (let index = 0; index < submeshCount; ++index) {
                            const offset = submeshesOffset + index * 20;
                            new SubMesh(index, submeshView.getUint32(offset + 12, true), submeshView.getUint32(offset + 16, true), submeshView.getUint32(offset + 4, true), submeshView.getUint32(offset + 8, true), mesh);
                        }
                        meshes.set(id, mesh);
                        break;
                    }
                    case 12 /* Command.MorphTarget */: {
                        const id = payload.u32();
                        const meshId = payload.u32();
                        const nameOffset = payload.u32();
                        const nameLength = payload.u32();
                        const vertexCount = payload.u32();
                        const positionsOffset = payload.u32();
                        const normalsOffset = payload.u32();
                        const influence = payload.f32();
                        const mesh = meshes.get(meshId);
                        if (!mesh) {
                            throw new Error(`Morph target references missing mesh ${meshId}.`);
                        }
                        if (morphTargets.has(id) || vertexCount !== mesh.getTotalVertices() || !Number.isFinite(influence)) {
                            throw new Error(`Morph target ${id} has invalid metadata.`);
                        }
                        assertRange(dataBuffer, positionsOffset, vertexCount * 3, 4, "morph target positions");
                        let manager = morphTargetManagers.get(meshId);
                        if (!manager) {
                            manager = new MorphTargetManager(scene, mesh.name);
                            manager.areUpdatesFrozen = true;
                            trackAsset(container.morphTargetManagers, manager);
                            morphTargetManagers.set(meshId, manager);
                        }
                        const target = new MorphTarget(stringAt(dataBuffer, nameOffset, nameLength), influence, scene, manager);
                        target.id = `usd-morph-target-${id}`;
                        target.setPositions(new Float32Array(dataBuffer, positionsOffset, vertexCount * 3));
                        if (normalsOffset !== MISSING_OFFSET) {
                            assertRange(dataBuffer, normalsOffset, vertexCount * 3, 4, "morph target normals");
                            target.setNormals(new Float32Array(dataBuffer, normalsOffset, vertexCount * 3));
                        }
                        manager.addTarget(target);
                        morphTargets.set(id, target);
                        break;
                    }
                    case 10 /* Command.AnalyticPrimitive */: {
                        const id = payload.u32();
                        const nodeId = payload.u32();
                        const type = payload.u32();
                        const materialId = payload.u32();
                        const nameOffset = payload.u32();
                        const nameLength = payload.u32();
                        const flags = payload.u32();
                        const axis = payload.u32();
                        const sizeOrRadius = payload.f32();
                        const height = payload.f32();
                        const tessellation = payload.u32();
                        const name = stringAt(dataBuffer, nameOffset, nameLength);
                        if (!Number.isFinite(sizeOrRadius) || sizeOrRadius <= 0) {
                            throw new Error(`Analytic primitive ${id} has an invalid size or radius.`);
                        }
                        if ((type === 2 /* AnalyticPrimitiveType.Cylinder */ || type === 3 /* AnalyticPrimitiveType.Cone */) && (!Number.isFinite(height) || height <= 0)) {
                            throw new Error(`Analytic primitive ${id} has an invalid height.`);
                        }
                        if (type !== 0 /* AnalyticPrimitiveType.Cube */ && (!Number.isInteger(tessellation) || tessellation < 3 || tessellation > 512)) {
                            throw new Error(`Analytic primitive ${id} has invalid tessellation.`);
                        }
                        let mesh;
                        switch (type) {
                            case 0 /* AnalyticPrimitiveType.Cube */:
                                mesh = CreateBox(name, { size: sizeOrRadius }, scene);
                                break;
                            case 1 /* AnalyticPrimitiveType.Sphere */:
                                mesh = CreateSphere(name, {
                                    diameter: sizeOrRadius * 2,
                                    segments: tessellation,
                                }, scene);
                                break;
                            case 2 /* AnalyticPrimitiveType.Cylinder */:
                            case 3 /* AnalyticPrimitiveType.Cone */:
                                mesh = CreateCylinder(name, {
                                    height,
                                    diameterTop: type === 3 /* AnalyticPrimitiveType.Cone */ ? 0 : sizeOrRadius * 2,
                                    diameterBottom: sizeOrRadius * 2,
                                    tessellation,
                                }, scene);
                                break;
                            default:
                                throw new Error(`Unsupported analytic primitive type ${type}.`);
                        }
                        trackAsset(container.meshes, mesh);
                        if (mesh.geometry) {
                            trackAsset(container.geometries, mesh.geometry);
                        }
                        // Babylon builders emit left-handed local winding. Reverse only for USD's
                        // default right-handed convention; normals already point outward.
                        if (!(flags & 2 /* MeshFlags.LeftHanded */)) {
                            const sourceIndices = mesh.getIndices();
                            if (!sourceIndices) {
                                throw new Error(`Analytic primitive ${id} has no generated indices.`);
                            }
                            const reversed = Array.from(sourceIndices);
                            for (let index = 0; index < reversed.length; index += 3) {
                                [reversed[index], reversed[index + 2]] = [reversed[index + 2], reversed[index]];
                            }
                            mesh.setIndices(reversed);
                        }
                        if (axis === 0 /* PrimitiveAxis.X */) {
                            mesh.rotationQuaternion = Quaternion.RotationAxis(new Vector3(0, 0, 1), -Math.PI / 2);
                        }
                        else if (axis === 2 /* PrimitiveAxis.Z */) {
                            mesh.rotationQuaternion = Quaternion.RotationAxis(new Vector3(1, 0, 0), Math.PI / 2);
                        }
                        else if (axis !== 1 /* PrimitiveAxis.Y */) {
                            throw new Error(`Unsupported analytic primitive axis ${axis}.`);
                        }
                        applyMeshOrientation(mesh, flags);
                        mesh.parent = nodes.get(nodeId) ?? root ?? null;
                        mesh.material = materialForMesh(materialId, Boolean(flags & 1 /* MeshFlags.DoubleSided */));
                        meshes.set(id, mesh);
                        break;
                    }
                    case 8 /* Command.Instance */: {
                        const sourceId = payload.u32();
                        const nodeId = payload.u32();
                        const nameOffset = payload.u32();
                        const nameLength = payload.u32();
                        const source = meshes.get(sourceId);
                        if (!source) {
                            throw new Error(`Instance references missing mesh ${sourceId}.`);
                        }
                        if (thinInstanceSources.has(sourceId)) {
                            throw new Error(`Mesh ${sourceId} cannot mix classic and thin instances.`);
                        }
                        classicInstanceSources.add(sourceId);
                        const instance = source.createInstance(stringAt(dataBuffer, nameOffset, nameLength));
                        trackAsset(container.meshes, instance);
                        instance.parent = nodes.get(nodeId) ?? root ?? null;
                        break;
                    }
                    case 11 /* Command.ThinInstances */: {
                        const sourceId = payload.u32();
                        const transformsOffset = payload.u32();
                        const instanceCount = payload.u32();
                        const source = meshes.get(sourceId);
                        if (!source) {
                            throw new Error(`Thin instances reference missing mesh ${sourceId}.`);
                        }
                        if (thinInstanceSources.has(sourceId) || classicInstanceSources.has(sourceId)) {
                            throw new Error(`Mesh ${sourceId} has duplicate or mixed thin instances.`);
                        }
                        assertRange(dataBuffer, transformsOffset, instanceCount * 16, 4, "thin instance transforms");
                        source.thinInstanceSetBuffer("matrix", new Float32Array(dataBuffer, transformsOffset, instanceCount * 16), 16, true);
                        source.thinInstanceEnablePicking = true;
                        thinInstanceSources.add(sourceId);
                        break;
                    }
                    case 9 /* Command.Animation */: {
                        const targetKind = payload.u32();
                        const targetId = payload.u32();
                        const property = payload.u32();
                        const trackIndex = payload.u32();
                        const keyCount = payload.u32();
                        const timesOffset = payload.u32();
                        const valuesOffset = payload.u32();
                        const stride = payload.u32();
                        if (targetKind !== 0 /* AnimationTarget.Node */ && targetKind !== 1 /* AnimationTarget.Bone */ && targetKind !== 2 /* AnimationTarget.MorphTarget */) {
                            throw new Error(`Invalid animation target kind ${targetKind}.`);
                        }
                        if ((targetKind === 2 /* AnimationTarget.MorphTarget */) !== (property === 4 /* AnimationProperty.Influence */)) {
                            throw new Error(`Invalid animation property ${property} for target kind ${targetKind}.`);
                        }
                        const expectedStride = property === 4 /* AnimationProperty.Influence */
                            ? 1
                            : property === 0 /* AnimationProperty.Position */ || property === 2 /* AnimationProperty.Scaling */
                                ? 3
                                : property === 1 /* AnimationProperty.RotationQuaternion */
                                    ? 4
                                    : property === 3 /* AnimationProperty.Matrix */
                                        ? 16
                                        : 0;
                        if (stride !== expectedStride) {
                            throw new Error(`Invalid animation value stride ${stride} for property ${property}.`);
                        }
                        const target = targetKind === 0 /* AnimationTarget.Node */ ? nodes.get(targetId) : targetKind === 1 /* AnimationTarget.Bone */ ? bones.get(targetId) : morphTargets.get(targetId);
                        if (!target) {
                            break;
                        }
                        const propertyName = property === 0 /* AnimationProperty.Position */
                            ? "position"
                            : property === 1 /* AnimationProperty.RotationQuaternion */
                                ? "rotationQuaternion"
                                : property === 2 /* AnimationProperty.Scaling */
                                    ? "scaling"
                                    : property === 4 /* AnimationProperty.Influence */
                                        ? "influence"
                                        : targetKind === 0 /* AnimationTarget.Node */
                                            ? NODE_MATRIX_PROPERTY
                                            : "_matrix";
                        const dataType = property === 4 /* AnimationProperty.Influence */
                            ? Animation.ANIMATIONTYPE_FLOAT
                            : property === 1 /* AnimationProperty.RotationQuaternion */
                                ? Animation.ANIMATIONTYPE_QUATERNION
                                : property === 3 /* AnimationProperty.Matrix */
                                    ? Animation.ANIMATIONTYPE_MATRIX
                                    : Animation.ANIMATIONTYPE_VECTOR3;
                        const animation = new Animation(`USD ${propertyName}`, propertyName, timeCodesPerSecond, dataType, Animation.ANIMATIONLOOPMODE_CYCLE);
                        assertRange(dataBuffer, timesOffset, keyCount, 4, "animation times");
                        assertRange(dataBuffer, valuesOffset, keyCount * stride, 4, "animation values");
                        const times = new Float32Array(dataBuffer, timesOffset, keyCount);
                        const values = new Float32Array(dataBuffer, valuesOffset, keyCount * stride);
                        animation.setKeys(Array.from({ length: keyCount }, (_, index) => ({
                            frame: times[index],
                            value: dataType === Animation.ANIMATIONTYPE_QUATERNION
                                ? Quaternion.FromArray(values, index * stride)
                                : dataType === Animation.ANIMATIONTYPE_MATRIX
                                    ? Matrix.FromArray(values, index * stride)
                                    : dataType === Animation.ANIMATIONTYPE_FLOAT
                                        ? values[index * stride]
                                        : Vector3.FromArray(values, index * stride),
                        })));
                        let group = animationGroups.get(trackIndex);
                        if (!group) {
                            group = new AnimationGroup(`USD Animation ${trackIndex + 1}`, scene);
                            animationGroups.set(trackIndex, group);
                            trackAsset(container.animationGroups, group);
                        }
                        group.addTargetedAnimation(animation, target);
                        break;
                    }
                }
            }
            for (const [meshId, manager] of morphTargetManagers) {
                manager.areUpdatesFrozen = false;
                if (!manager.isUsingTextureForTargets && manager.numTargets <= MorphTargetManager.MaxActiveMorphTargetsInVertexAttributeMode) {
                    manager.optimizeInfluencers = false;
                    manager.numMaxInfluencers = manager.numTargets;
                }
                meshes.get(meshId).morphTargetManager = manager;
            }
        }
        finally {
            if (!addToScene) {
                scene._blockEntityCollection = previousBlockEntityCollection;
            }
        }
        await awaitAbortableAsync(Promise.all(textureLoads), signal);
        await awaitAbortableAsync(Promise.all(materialTextureBindings.map(async (bindings) => {
            await applyMaterialTextureBindingsAsync(bindings);
        })), signal);
        for (const { node, parentId } of pendingParents) {
            node.parent = nodes.get(parentId) ?? root ?? null;
        }
        return { container, materializeMs: performance.now() - started };
    }
    catch (error) {
        rollingBack = true;
        // Decode callbacks can arrive after rollback; observe their rejections without
        // delaying cancellation on an image load that may never finish.
        void Promise.allSettled(textureLoads);
        void Promise.allSettled(processedTextures.values());
        container.dispose();
        for (const url of textureUrls) {
            URL.revokeObjectURL(url);
        }
        throw error;
    }
}

/** This file must only contain pure code and pure imports */
/* eslint-disable @typescript-eslint/naming-convention */
const _DefaultAssetRootUrl = `${Tools._DefaultCdnUrl}/babylonUsdImporter/${PROTOCOL_VERSION}/`;
const _SupportedExtension = /\.(?:usd|usda|usdc|usdz)$/i;
function _toBytes(input) {
    if (input instanceof Uint8Array) {
        return input.slice();
    }
    if (input instanceof ArrayBuffer) {
        return new Uint8Array(input.slice(0));
    }
    return new Uint8Array(input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength));
}
function _normalizeFiles(files) {
    if (!files) {
        return undefined;
    }
    const normalized = {};
    for (const [path, input] of Object.entries(files)) {
        normalized[path] = _toBytes(input);
    }
    return normalized;
}
function _stagedFileName(fileName, bytes, preserveUrlCharacters) {
    const normalizedFileName = fileName?.replace(/\\/g, "/").replace(/^\.\/+/, "");
    const cleanFileName = preserveUrlCharacters ? normalizedFileName : normalizedFileName?.split(/[?#]/, 1)[0];
    const pathParts = cleanFileName?.split("/").filter(Boolean);
    if (cleanFileName && !cleanFileName.startsWith("/") && pathParts?.length && !pathParts.includes("..") && _SupportedExtension.test(cleanFileName)) {
        return pathParts.join("/");
    }
    const isZip = bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    return isZip ? "scene.usdz" : "scene.usd";
}
function _toAsyncResult(container) {
    return {
        meshes: container.meshes,
        particleSystems: container.particleSystems,
        skeletons: container.skeletons,
        animationGroups: container.animationGroups,
        transformNodes: container.transformNodes,
        geometries: container.geometries,
        lights: container.lights,
        spriteManagers: container.spriteManagers,
    };
}
/**
 * OpenUSD scene loader backed by a WebAssembly command-buffer extractor.
 */
class USDFileLoader {
    /**
     * Creates a USD loader.
     * @param options Options controlling worker assets, supporting files, and diagnostics.
     */
    constructor(options = {}) {
        /**
         * Defines the name of the plugin.
         */
        this.name = USDFileLoaderMetadata.name;
        /**
         * Defines the extensions the plugin can load.
         */
        this.extensions = USDFileLoaderMetadata.extensions;
        this._nextRequestId = 1;
        this._pending = new Map();
        this._activeLoads = new Set();
        this._options = {
            ...options,
            resolveByFileName: options.resolveByFileName ?? true,
            glueUrl: options.glueUrl ?? USDFileLoader.DefaultConfiguration.glueUrl,
            wasmUrl: options.wasmUrl ?? USDFileLoader.DefaultConfiguration.wasmUrl,
            dataUrl: options.dataUrl ?? USDFileLoader.DefaultConfiguration.dataUrl,
            workerUrl: options.workerUrl ?? USDFileLoader.DefaultConfiguration.workerUrl,
        };
    }
    /**
     * Creates a configured plugin instance for a SceneLoader operation.
     * @param options SceneLoader plugin options.
     * @returns The configured USD loader.
     */
    createPlugin(options) {
        _RegisterUSDLoaderDependencies();
        return new USDFileLoader(options[USDFileLoaderMetadata.name]);
    }
    /**
     * Imports all objects from a USD stage into a scene.
     * @param _meshesNames Mesh name filtering is not currently supported.
     * @param scene The scene receiving the imported objects.
     * @param data The USD, USDA, USDC, or USDZ bytes.
     * @param rootUrl The source root URL.
     * @param onProgress SceneLoader progress callback.
     * @param fileName Name of the root USD layer.
     * @returns The imported Babylon.js objects.
     */
    async importMeshAsync(_meshesNames, scene, data, rootUrl, onProgress, fileName) {
        const result = await this._loadAsync(scene, data, rootUrl, onProgress, fileName, true);
        return _toAsyncResult(result.container);
    }
    /**
     * Loads a USD stage into a scene.
     * @param scene The scene receiving the imported objects.
     * @param data The USD, USDA, USDC, or USDZ bytes.
     * @param rootUrl The source root URL.
     * @param onProgress SceneLoader progress callback.
     * @param fileName Name of the root USD layer.
     */
    async loadAsync(scene, data, rootUrl, onProgress, fileName) {
        await this._loadAsync(scene, data, rootUrl, onProgress, fileName, true);
    }
    /**
     * Loads a USD stage into an asset container.
     * @param scene The scene used to create imported objects.
     * @param data The USD, USDA, USDC, or USDZ bytes.
     * @param rootUrl The source root URL.
     * @param onProgress SceneLoader progress callback.
     * @param fileName Name of the root USD layer.
     * @returns The populated asset container.
     */
    async loadAssetContainerAsync(scene, data, rootUrl, onProgress, fileName) {
        const container = (await this._loadAsync(scene, data, rootUrl, onProgress, fileName, false)).container;
        if (!(container instanceof AssetContainer)) {
            throw new Error("USDFileLoader failed to create an asset container.");
        }
        return container;
    }
    /**
     * Releases the worker and rejects pending loads.
     */
    dispose() {
        this._terminateWorker();
        const error = new Error("USDFileLoader was disposed.");
        for (const controller of this._activeLoads) {
            controller.abort(error);
        }
        for (const request of this._pending.values()) {
            request.reject(error);
        }
        this._pending.clear();
    }
    async _loadAsync(scene, data, _rootUrl, onProgress, fileName, addToScene) {
        if (!(data instanceof ArrayBuffer) && !ArrayBuffer.isView(data)) {
            throw new Error("USDFileLoader expects binary USD data.");
        }
        const bytes = _toBytes(data);
        const files = _normalizeFiles(this._options.files);
        const requestId = this._nextRequestId++;
        const request = {
            type: "extract",
            requestId,
            asset: {
                bytes,
                files,
                fileName: _stagedFileName(this._options.rootFileName ?? fileName, bytes, this._options.rootFileName !== undefined),
                resolveByFileName: this._options.resolveByFileName ?? true,
                glueUrl: this._options.glueUrl,
                wasmUrl: this._options.wasmUrl,
                dataUrl: this._options.dataUrl,
            },
        };
        const transfer = [...new Set([bytes.buffer, ...Object.values(files ?? {}).map((file) => file.buffer)])];
        const controller = new AbortController();
        const signal = controller.signal;
        this._activeLoads.add(controller);
        try {
            const worker = this._getWorker(this._options.workerUrl);
            const response = await new Promise((resolve, reject) => {
                this._pending.set(requestId, {
                    resolve,
                    reject,
                    onProgress: (progress) => {
                        this._options.onProgress?.(progress);
                        onProgress?.({
                            lengthComputable: false,
                            loaded: _ProgressPhaseIndex[progress.phase],
                            total: 4,
                        });
                    },
                    onLog: this._options.onLog,
                });
                try {
                    worker.postMessage(request, transfer);
                }
                catch (error) {
                    this._pending.delete(requestId);
                    reject(error instanceof Error ? error : new Error(String(error)));
                }
            });
            const materializingProgress = {
                phase: "materializing",
                message: "Creating Babylon.js objects...",
            };
            this._options.onProgress?.(materializingProgress);
            onProgress?.({ lengthComputable: false, loaded: 4, total: 4 });
            signal.throwIfAborted();
            const materialized = await materializeCommandBuffers(scene, response.commands, response.data, addToScene, signal);
            const result = {
                container: materialized.container,
                timings: {
                    ...response.timings,
                    materializeMs: materialized.materializeMs,
                },
                statistics: response.statistics,
                missingAssets: response.missingAssets,
            };
            try {
                signal.throwIfAborted();
                this._options.onComplete?.({
                    timings: result.timings,
                    statistics: result.statistics,
                    missingAssets: result.missingAssets,
                });
                signal.throwIfAborted();
            }
            catch (error) {
                materialized.container.dispose();
                throw error;
            }
            return result;
        }
        finally {
            this._activeLoads.delete(controller);
            if (this._pending.size === 0) {
                this._terminateWorker();
            }
        }
    }
    _getWorker(workerUrl) {
        if (!workerUrl) {
            throw new Error("The USD worker URL was not configured.");
        }
        const currentLocation = globalThis.location;
        const resolvedUrl = new URL(String(workerUrl), currentLocation?.href ?? "http://localhost/").href;
        if (this._worker && this._workerUrl !== resolvedUrl) {
            if (this._pending.size > 0) {
                throw new Error("Cannot change the USD worker URL while requests are pending.");
            }
            this._terminateWorker();
        }
        if (this._worker) {
            return this._worker;
        }
        this._workerUrl = resolvedUrl;
        if (!currentLocation || new URL(resolvedUrl).origin === currentLocation.origin) {
            this._worker = new Worker(resolvedUrl, { type: "module" });
        }
        else {
            this._workerBlobUrl = URL.createObjectURL(new Blob([`import ${JSON.stringify(resolvedUrl)};`], { type: "application/javascript" }));
            this._worker = new Worker(this._workerBlobUrl, { type: "module" });
        }
        this._worker.addEventListener("message", (event) => {
            const response = event.data;
            const pending = this._pending.get(response.requestId);
            if (!pending) {
                return;
            }
            if (response.type === "progress") {
                pending.onProgress?.(response.progress);
                return;
            }
            if (response.type === "log") {
                pending.onLog?.(response.level >= 2 ? "error" : response.level === 1 ? "warning" : "info", response.message);
                return;
            }
            this._pending.delete(response.requestId);
            if (response.type === "error") {
                const error = new Error(response.message);
                error.stack = response.stack;
                pending.reject(error);
            }
            else {
                pending.resolve(response);
            }
        });
        const fail = (error) => {
            this._terminateWorker();
            for (const request of this._pending.values()) {
                request.reject(error);
            }
            this._pending.clear();
        };
        this._worker.addEventListener("error", (event) => {
            fail(event.error ?? new Error(event.message || `Could not load the USD worker from '${resolvedUrl}'.`));
        });
        this._worker.addEventListener("messageerror", () => {
            fail(new Error("The USD worker returned a message that could not be deserialized."));
        });
        return this._worker;
    }
    _terminateWorker() {
        this._worker?.terminate();
        this._worker = undefined;
        this._workerUrl = undefined;
        if (this._workerBlobUrl) {
            URL.revokeObjectURL(this._workerBlobUrl);
            this._workerBlobUrl = undefined;
        }
    }
}
/**
 * Default URLs for the prebuilt OpenUSD importer assets.
 */
USDFileLoader.DefaultConfiguration = {
    glueUrl: `${_DefaultAssetRootUrl}babylon-usd-importer.js`,
    wasmUrl: `${_DefaultAssetRootUrl}babylon-usd-importer.wasm`,
    dataUrl: `${_DefaultAssetRootUrl}babylon-usd-importer.data`,
    workerUrl: `${_DefaultAssetRootUrl}babylon-usd-importer.worker.js`,
};
const _ProgressPhaseIndex = {
    initializing: 1,
    staging: 2,
    extracting: 3,
    materializing: 4,
};
/** @internal */
function _RegisterUSDLoaderDependencies() {
    RegisterPbrMaterial();
    RegisterInstancedMesh();
    RegisterThinInstanceMesh();
}

export { USDFileLoader, _RegisterUSDLoaderDependencies };
//# sourceMappingURL=usdFileLoader.pure-CD3Fx6_r.esm.js.map
