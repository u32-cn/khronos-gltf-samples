# khronos-gltf-samples

非官方镜像，与 Khronos Group 无关联。**只取 KhronosGroup/glTF-Sample-Assets 中可免费商用的模型并整理，该仓库用来给 u32-earth 提供 glTF 资源。**

固定上游 commit：`e124e8d8`（2026-11-20）。上游 153 个模型目录中 144 个许可合规；其中 28 个没有 `glTF-Binary` 变体，按「仅 .glb」不收录，实际收录 **116** 个 `.glb`。

## 快速使用

```text
GET https://khronos-gltf-samples.u32.cn/assets/.u32-dir.json
→ 逐级取子目录的 .u32-dir.json 下钻（assets/default/gltfs/ 下每个子目录 = 一个资源）
→ 子目录内 .u32-earth-assets.json 给出挂接对象（type: CzmModelPrimitive，objJson.url 指向 .glb）
→ 资源 URL：https://khronos-gltf-samples.u32.cn/assets/default/gltfs/<资源名>/<资源名>.glb
```

格式规范全文：u32-earth `docs/dev/data-formats/asset-library.md`。

## 特性

- **无索引文件**：目录发现走标准清单 `.u32-dir.json`（`u32-ls gen-dir-listing docs/assets --deep` 生成）；模型是普通目录 + .glb 文件，读取端按扩展名判型（CzmModelPrimitive），**不需要任何自述文件**
- 仅收录 `CC0-1.0` / `CC-BY-4.0`（可附带 `LicenseRef-LegalMark-*` 商标声明）的模型，不含 NC / ND / EULA / 自定义限制许可
- 逐资源保留上游 `README.md` 与对应许可证文本；上游来源在自述文件的 `meta.description`，许可为 SPDX 表达式在 entry 的 `description`
- 站点零 CDN、零构建、无后端；资源按原路径静态发布

## 目录规则

```text
docs/assets/
├── .u32-dir.json                # 静态目录清单（u32-ls gen-dir-listing 生成）
└── default/
    ├── .u32-dir.json
    └── gltfs/
        ├── .u32-dir.json
        └── <模型名>/            # 普通目录
            ├── .u32-dir.json
            ├── <模型名>.glb
            ├── README.md
            └── LICENSE-*.txt
```

- 新增模型后必须重新执行 `u32-ls gen-dir-listing docs/assets --deep`
- 模型目录无自述文件（`.u32-earth-assets.json` 只用于地形/影像/3dtiles）；来源与许可信息只保留在各模型目录的 `README.md` 与 `LICENSE-*.txt`

## 资源概览

| 资源类型 | 资源数 | 文件数 | 体积 |
|---|---:|---:|---:|
| gltfs | 116 | 384 | 413,326,024 B（394.2 MiB） |

许可构成：CC0 38 · CC-BY 43 · CC0+商标声明 17 · CC-BY+商标声明 13 · CC0+CC-BY 5。

## 站点

- `/` —— glTF 工作台（搜索 + Babylon Viewer 预览 + Inspector 调试；资源清单内嵌自自述文件重生成）
- `/assets/.u32-dir.json` —— 根目录清单，逐级下钻入口
- `/llms.txt` —— AI 使用入口

## 与 u32-earth 的对接

u32-earth 资源库直接浏览本站目录清单并按自述文件载入模型，无需改动 `u32-earth-official-assets`。

## License

本仓库自身（脚本、文档、站点）为 MIT，详见 [LICENSE](LICENSE)。该 MIT 许可**不适用于** `docs/assets/**` 内的 glTF 资源；资源许可见各模型目录的 `LICENSE-*.txt`。商标声明随资源保留，不构成 Khronos / Cesium 标识的使用授权。
