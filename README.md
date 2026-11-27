# khronos-gltf-samples

非官方镜像，与 Khronos Group 无关联。**只取 KhronosGroup/glTF-Sample-Assets 中可免费商用的模型并整理，该仓库用来给 u32-earth 提供 glTF 资源。**

固定上游 commit：`e124e8d8`（2026-11-20）。上游 153 个模型目录中 144 个许可合规；其中 28 个没有 `glTF-Binary` 变体，按「仅 .glb」不收录，实际收录 **116** 个 `.glb`。

## 快速使用

```text
GET https://khronos-gltf-samples.u32.cn/assets/index.json
→ 按 index 字段逐级下钻到 assets/default/gltfs/index.json
→ 资源 URL：
  https://khronos-gltf-samples.u32.cn/assets/default/gltfs/<资源名>/<资源名>.glb
```

本地可直接双击 `docs/index.html` 打开浏览页（索引数据已内嵌，不依赖网络）。

## 特性

- **三级索引**：系列 → 资源类型 → 资源，每级目录各存一份 `index.json`，不合并成总表
- 仅收录 `CC0-1.0` / `CC-BY-4.0`（可附带 `LicenseRef-LegalMark-*` 商标声明）的模型，不含 NC / ND / EULA / 自定义限制许可
- 逐资源保留上游 `README.md` 与对应许可证文本，第 3 级索引的 `source` 含作者、`license` 为 SPDX 表达式
- 站点零 CDN、零构建、无后端；资源按原路径静态发布

## 层级规则

```text
docs/assets/
├── index.json                 # 第1级：系列清单
└── default/
    ├── index.json             # 第2级：资源类型清单
    └── gltfs/
        ├── index.json         # 第3级：资源清单
        └── <模型名>/
            ├── <模型名>.glb
            ├── README.md
            └── LICENSE-*.txt
```

- `files` / `bytes` 从磁盘实算，**不含任何 `index.json` 文件本身**
- `entry` 指向目录内 `.glb`；`path` 为相对目录名
- `source` 无法确证的写 `"未标注"`；本仓库所有资源均标注了上游来源

## 资源概览

| 资源类型 | 资源数 | 文件数 | 体积 |
|---|---:|---:|---:|
| gltfs | 116 | 384 | 413,326,024 B（394.2 MiB） |

许可构成：CC0 38 · CC-BY 43 · CC0+商标声明 17 · CC-BY+商标声明 13 · CC0+CC-BY 5。

## 索引格式

第 1 级 `docs/assets/index.json`：

```json
{"schema": 1,"updated": "2026-11-27","counting": "files/bytes 从磁盘实算，不含各级 index.json","files": 384,"bytes": 413326024,"series": [{"name": "default","path": "default/","index": "default/index.json","types": 1,"files": 384,"bytes": 413326024}]}
```

第 2 级 `docs/assets/default/index.json`：

```json
{"schema": 1,"updated": "2026-11-27","series": "default","counting": "files/bytes 从磁盘实算，不含各级 index.json","files": 384,"bytes": 413326024,"types": [{"name": "gltfs","path": "gltfs/","index": "gltfs/index.json","resources": 116,"files": 384,"bytes": 413326024}]}
```

第 3 级 `docs/assets/default/gltfs/index.json`（示例条目）：

```json
{"name": "Box","kind": "dir","path": "Box/","entry": "Box.glb","files": 3,"bytes": 15596,"source": "Khronos glTF-Sample-Assets@e124e8d8 / Box / 2017 Cesium","license": "CC-BY-4.0"}
```

所有路径均为相对路径，不含域名；切换分发域名时索引无需改动。

## 站点

- `/` —— 资源浏览页，三级逐级展开（单文件 HTML，数据内嵌）
- `/assets/index.json` —— 第 1 级索引
- `/assets/default/index.json` —— 第 2 级索引
- `/assets/default/gltfs/index.json` —— 第 3 级索引
- `/llms.txt` —— AI 使用入口

## 与 u32-earth 的对接

u32-earth 直接请求 `https://khronos-gltf-samples.u32.cn/assets/default/gltfs/<资源名>/<资源名>.glb`，无需改动 `u32-earth-official-assets`。本仓库只提供资源与索引，不修改 u32-earth 代码。

## License

本仓库自身（脚本、文档、站点）为 MIT，详见 [LICENSE](LICENSE)。该 MIT 许可**不适用于** `docs/assets/**` 内的 glTF 资源；资源许可见各资源目录的 `LICENSE-*.txt` 与第 3 级索引的 `license` 字段。商标声明随资源保留，不构成 Khronos / Cesium 标识的使用授权。
