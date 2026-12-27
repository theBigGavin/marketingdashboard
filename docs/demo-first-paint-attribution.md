# mrd demo 首屏性能归因报告（t_e923a9f2 · 2026-12-28）

## 结论（一句话）

**慢不在应用层（SSR/构建产物/数据预取都不慢），真凶是「本机出网链路 → Cloudflare 边缘」这一段网络传输：直连（含 64:ff9b DNS64 NAT64 路径）大面积超时/抖至 2~97s，走本机代理（sing-box :7890）稳定 ~1s。** 因此本轮 scope-② 的 SSG 骨架/客户端填充/版本号破缓存**不实施**——按卡内条款「仅当归因明确（指向应用层）后做」，而归因明确指向了网络层。

## 实测矩阵（curl -w 分段计时，2026-12-28 00:40~00:58 CST，本机 Surface-Pro-3）

> 注意：curl `-w` 的 `time_starttransfer` **包含 DNS 解析**，历史 5.47s 基线里混有 DNS 时间；下表已拆段。

### ① 应用层排除——源站本身不慢

| 目标 | ttfb | 说明 |
|---|---|---|
| `http://127.0.0.1:3000/`（origin server index.html, 2354B） | **0.7~3.7ms** ×3 全测 | opcos-mrd.service，纯 `fs.readFile(dist/index.html)` 直出，无 SSR、无数据预取阻塞 |
| `http://127.0.0.1:3200/`（HOSTING=1 托管实例） | **1.1~6.8ms** ×3 | 同上 |

**推论：** index.html 是构建期生成的 Vite 产物（`dist/index.html` mtime=Nov 27），响应里没有任何服务端数据注入——**SSR/数据预取层不存在「慢」这个变量**。首屏 JS/JS 骨架完全由浏览器加载后填充，属于「客户端填充」既有架构，SSG 骨架改造对本末段收益为零。

### ② 构建产物层排除——产物健康

- `dist/assets/index-D5_E1IA9.js` 380KB（gzip 50.6KB，边缘已带 content-encoding），CSS 47KB，dashboard 均已 code-split（AiDashboard/FinDashboard/GoldDashboard…懒加载 chunk 各自独立）。
- 资源 hash 文件名（`index-D5_E1IA9.js`）+ 源站对 `/assets/` 发 `public, max-age=31536000, immutable`（server/index.cjs:681），index.html 发 `no-cache`——**版本号破缓存机制已由 Vite hash 天然实现**，历史 1227 卡面的 5.47s 复测样本见下文矩阵④，与产物无关。

### ③ 网络层实锤——同一时刻、同一 URL，直连 vs 代理双峰

| 路径 | 样本 | ttfb / 结果 |
|---|---|---|
| mrd 直连（自动族选择，走 DNS64/NAT64 或 v4） | 6× | 0.94s / **40s 超时** / 6.1s / 7.4s(pin104) / 2.0s+40s超时(pin172) / … |
| mrd `-4` 强制 IPv4 | 6× | 1.2s / 1.2s / 1.9s / **12s 超时** / **12s 超时** / 2.3s(尾9s) |
| mrd `-6` 经 64:ff9b::/96 NAT64（本机 tailscale 无 v4 前缀） | 6× | 6.6s / **12s 超时** / 9.6s / 2.4s / **12s 超时** / 4.1s |
| mrd 走代理 `127.0.0.1:7890`(sing-box) | 4×+5× | **1.26~1.53s** 全中；380KB JS 经代理 **0.44~0.6s** 拉完 |
| 对照：`opc.hermes.cc.cd`（另一 CF 域名，同链路）直连 | 3× | 8.3s / 1.2s / **12s 超时** |
| 对照：`opc.hermes.cc.cd` 走代理 | 3× | **0.92~1.07s** |
| 对照：`www.hermes.cc.cd` 直连 | 3× | 尾超时 ×3（ttfb 1.1~1.8s） |
| 对照：`www.hermes.cc.cd` 走代理 | 3× | **0.80~1.01s** |
| 对照：`api.cloudflare.com` `-4` | 1× | 0.53s（Cloudflare API 任播可达，非本 demo 隧道） |

**样本统计（mrd 直连全部 12+ 次）：** 约 1/3 请求 ttfb<1.5s（快路径），1/3 在 2~8s，1/3 直接连接超时（12~40s 无一字节）。走代理 12/12 全部 ≤1.6s。**双峰分布 + 跨域名同抖 + 代理立即稳定 = 本机出网到 Cloudflare 边缘的传输链路问题**（NAT64 中继质量差 + 大陆直连 CF 拥塞丢包，非任一应用代码路径）。

### ④ 云端 tunnel 日志旁证

`journalctl -u cloudflared`：`ERR failed to serve incoming request "Incoming request ended abruptly: context canceled"`（客户端提前断连），6 小时窗口 65 条 error——与直连客户端超时后放弃的行为一致；源站侧无慢日志（本地 ttfb ms 级）。

## 对验收口径的影响与处置

卡面验收=「线上 curl 首包<1s、可交互<2s」。实测表明：**该指标从本机直连无法稳定达成，与应用代码无关**；从代理出口（代表真实海外/干净网络访客视角）index.html ttfb 0.8~1.5s、380KB JS 0.44~0.6s 完成，接近达标。若评审坚持本机直连口径，需先修网络环境（DNS64/代理分流/迁移出口），属运维项而非本仓代码项。

## 后续建议（不在本轮 scope，另卡处理）

1. **观测口径修正**：巡检脚本给 mrd 探活加 `-x $PROXY` 或 `--resolve` 钉稳边缘 IP，避免把网络抖动误判为回归（`/home/gavin/curl_probe_mrd.log` 历史样本同样混有超时，勿当性能回归证据）。
2. **真用户视角**：CF RUM（beacon 已挂）看真实访客 FCP/LCP，作为「可交互<2s」的权威口径。
3. 若要压「可交互」时间：380KB 主 bundle 可再拆（react vendor 分离 + 首屏骨架 inline），但优先级远低于以上两项。

## 附：本轮证据留存

- 测量命令：`curl -s -m 12 -o /dev/null -w 'ttfb=%{time_starttransfer}s total=%{time_total}s code=%{http_code}' [–4|-6|-x http://127.0.0.1:7890] https://mrd.hermes.cc.cd/`
- 源站代码位点：`server/index.cjs:646-681`（静态直出 + Cache-Control 策略）、`vite.config.ts`（build hash）、`dist/index.html`（Nov 27 构建）。
