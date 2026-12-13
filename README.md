# 远岸 · Far Shore

浏览器端太空飞行模拟游戏。支持舰内步行、星际航行、程序化行星探索和原地垂直着陆。

## 运行

使用 Node.js 22 或更新版本，在仓库根目录执行以下命令。

```sh
npm ci
npm run build
npm test
```

构建完成后，用支持 WebGL 2 的桌面版 Chrome 或 Edge 打开 index.html。无需本地服务器。操作说明见 [快速上手](快速上手.txt)。

## 代码与资源

- src 包含飞控、三维场景、GLSL、声音、后台地形线程及交互逻辑。
- lighting 包含 C++ 烘焙器和两份预烘焙缓存，普通构建无需 C++ 环境。
- materials 包含运行需要的 WebP 资源，其中有 22 张生成式贴图和 [扫描材质来源](materials/scans/README.md)。
- tools 包含离线打包脚本和仿真测试。
- [Three.js 许可](game/THREE-LICENSE.txt)。

默认动态分辨率以 60 帧为目标，实际帧率取决于硬件和场景。可在设置里切换为固定精度。
