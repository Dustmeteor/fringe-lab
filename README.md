# Fringe Lab · 杨氏双缝干涉

一个单文件、无依赖的双缝干涉模拟器：调节波长、双缝中心间距和屏距，观察条纹、归一化光强与亮暗纹的理论位置。所有计算在本地完成，不收集数据。

**English:** An offline, single-file Young’s double-slit explorer. Open `index.html` directly, adjust the three parameters, probe the intensity curve and export simulated samples as CSV. The user interface is in Simplified Chinese.

## 30 秒上手

1. 解压后双击 **index.html**，用现代浏览器打开。不需要服务器、npm 或账号。手机若只显示文件预览，请改用支持 JavaScript 的浏览器。
2. 默认波长 **632.8 nm**、双缝间距 **0.50 mm**、屏距 **1.00 m**。相邻亮纹间距是 **1.2656 mm**。
3. 只把双缝间距改为 **1.00 mm**，亮纹间距应变为 **0.6328 mm**。试试把屏距改到 **2.00 m**，看看是否回到初始值。
4. 点击图表，或用 Tab 聚焦探针滑块、方向键微调。切换 ±2 / ±4 / ±8 mm 视野只改变显示范围，不改变物理参数。
5. 需要作图时点 **导出 CSV**。下载文件含表头和 1601 个等距采样点，含两端点及中心。请勿将模拟数据当作实验实测值。

## 模型与单位

假设单色光在两理想窄缝处等强、同相且相干，观察方向满足远场小角度近似，忽略单缝衍射包络、噪声和设备响应。这里的 `d` 是两缝中心间距，不是单缝宽度。屏上位置 `x` 以中心为零，向右为正。

$$
\Delta x = \frac{\lambda D}{d}, \qquad
\frac{I(x)}{I_{\max}} = \cos^2\!\left(\frac{\pi x}{\Delta x}\right).
$$

亮纹位于 $x=k\Delta x$，暗纹位于 $x=(k+\frac{1}{2})\Delta x$，其中 $k$ 取整数，$k=0$ 的亮纹为中央亮纹。图中色彩和屏幕明暗映射仅作示意；探针、曲线和 CSV 使用同一归一化光强公式，位置表不受视野裁剪。

| CSV 列 | 含义 |
| --- | --- |
| x_mm | 屏上有符号位置（mm） |
| relative_intensity | 相对光强，范围 0 到 1 |
| wavelength_nm | 真空或近似空气中波长（nm） |
| slit_gap_mm | 双缝中心间距（mm） |
| distance_m | 屏距（m） |
| spacing_mm | 相邻亮纹间距（mm） |

## 开发与复核

`fringe.js` 可在 CommonJS 中直接 require，也可在浏览器里通过 `window.FringeLab` 使用。参数须为有限数值；除位置外均须为正数。错误参数抛出 RangeError。

```js
const { fringeSpacingMm, relativeIntensity } = require('./fringe.js');
const spacing = fringeSpacingMm(632.8, 0.5, 1);
console.log(spacing.toFixed(4)); // 1.2656 mm
console.log(relativeIntensity(spacing / 2, spacing).toFixed(4)); // 0.0000
```

用 Node.js 18+ 运行 `node --test test-fringe.cjs` 检查单位、参数、对称性、归一化、明暗纹以及离线资源。改动 `fringe.js` 时，请将它原样复制到 `index.html` 中 id 为 `fringe-math` 的脚本块；测试会核对一致性。

人工回归：先做上面的参数加倍实验；把间距清空，验证错误提示且禁止导出；再恢复默认值，确认探针归零、中心强度为 1、CSV 包含 1601 条数据。首次验证覆盖 Node 测试，浏览器实际展示及真机兼容性仍需复核。

## 贡献与许可

欢迎提交可复现的参数组合、设备与浏览器版本，详见 [贡献指南](CONTRIBUTING.md)。项目采用 [MIT](LICENSE) 许可。
