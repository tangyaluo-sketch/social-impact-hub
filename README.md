# 🧭 Social Impact & Admissions Atlas v2.0
**社会事件全景库 × 哈耶普斯麻 & SSHI 行动孵化台（全栈 10 大拓展模块旗舰版）**

## 🌐 浏览器直接打开
- **GitHub Pages 线上地址**：https://tangyaluo-sketch.github.io/social-impact-hub/
- **本地离线打开**：直接双击项目根目录下的 `index.html` 即可在 Chrome / Safari / Edge 浏览器中离线运行全部功能。

## 🚀 核心数据库与 10 大功能模块
1. **⚡ 痛点 × 14大专业跨界碰撞生成器**：勾选任一真实社会痛点 + 14 大目标专业赛道（或随机抽取低曝光痛点），自动生成可落地的跨学科课题名称、可验证交付物、执行路线图与匹配录取先例。
2. **🗺️ 中国省市 & 全球区域「身边痛点地理雷达」**：419 起事件已完成全量地理标签映射，点击所在省份/城市或海外热点区域即可查看身边真实痛点。
3. **🚫 招生官审美疲劳避坑榜（16 组 Before ➔ After 改造器）**：直观拆解支教、空壳公众号、水赛义卖等 16 类套路活动为何被刷，以及如何升级为藤校买单的硬核闭环项目。
4. **🏆 高含金量夏校·竞赛·青年公益奖截稿日历（23 项）**：涵盖 SSHI、TASP/TASS、Concord Review、Regeneron STS、ISEF、Diana Award、Rise 等全年时间窗口与产出要求。
5. **🤝 一线正规 NGO + 免费公开权威数据源黄页（18 项）**：可直接对接的合规公益机构与零成本高规格公开数据库（裁判文书、排污监测、ACLED、WHO 等）。
6. **📖 SSHI & 藤校「理论升华武器库」（14 套）**：为社会事件直接匹配福柯、斯科特、阿玛蒂亚·森、奥斯特罗姆等核心学术概念、原典书单与文书破题金句。
7. **🧰 标准化执行 SOP 模板中心 + 12 周倒排排期表（8 套）**：涵盖 IRB 知情同意书、口述史访谈提纲、政府信息公开申请、NGO 合作冷启动邮件、GitHub 开源 README 等可填空导出模板，以及输入启动日自动计算精确到天的 12 周里程碑排期器。
8. **🛡️ 敏感议题「红黄绿灯安全合规转化指南」（8 大场景）**：针对劳工、性别、校园霸凌、动物反虐待、污染、残障等议题，划清红线并给出合规高含金量的学术/技术切入路径。
9. **✍️ 网页随手记新事件 + 批注笔记 + JSON 备份导入/导出**：支持直接在页面内新增 2026.12 及未来任意月份事件、随时给任意事件/案例写批注笔记，并一键导出/恢复全量 JSON 备份或生成 Markdown 策划案。
10. **🤖 每周自动追踪更新引擎**：内置零依赖 Python RSS 增量抓取去重脚本 `scripts/auto_update_events.py` 与 GitHub Actions 定时工作流模板 `docs/auto-update-workflow.yml`。

## 📁 目录结构
- `index.html` / `app.js` — 六大主导航交互式单页工作台（支持深浅色主题切换）
- `data/events.json` & `data/events.js` — 544 起大中小社会事件（含全网沸腾热搜 + 低曝光盲区、大中小量级与省市/全球地理映射）与 7 条跨月暗流
- `data/cases.json` & `data/cases.js` — 561 例 SSHI & HYPSM 14 大专业录取活动库
- `data/ecosystem.json` & `data/ecosystem.js` — 避坑榜(16) + 出口日历(23) + NGO与数据源(18) + 理论武器库(14) + SOP模板(8) + 合规红绿灯(8)
- `scripts/auto_update_events.py` & `docs/auto-update-workflow.yml` — 自动追踪更新脚本与定时部署配置模板
- `docs/social_events_2025_2026_report.md` & `docs/hypsm_sshi_activities_by_major.md` — 完整文字研究报告
