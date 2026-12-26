# LearnHarness for DeepSeek Harness

这是 [LearnHarness](https://github.com/amosblomqvist/learnharness) 的原生 DSH 移植，位于 fork [`KingDariaDu/learnharness`](https://github.com/KingDariaDu/learnharness) 的 `dsh-port` 分支。移植基于上游 **v0.9.2 / 36068401**；教学法、提示词和核心题目规则来自原项目，运行时、工具协议、持久化与界面改接 DeepSeek Harness。

> 状态：**0.1.0，已验证的移植版**（支持 DSH 0.3.0-rc.4 与 0.4.0-alpha.1），不是上游官方发布，也没有发布到 npm。许可沿用上游 **AGPL-3.0-only**，见 [LICENSE](LICENSE) 与 [NOTICE.md](NOTICE.md)。

## 它提供什么

- **学习模式（`learnharness`）**：`探底 → 计划 → 教学`。模型先探明理解边界，再给出可交互依赖图，学习者接受后逐节点教学；每个阶段由宿主按 phase 切换提示词与工具集。
- **真实题卡**：`probe` / `recall` / `quiz` / `explain` / `ask_user_question` 通过阻塞工具提交给学习者。答案键只保存在宿主，浏览器状态不提前暴露正确项、解释或参考承诺；提交后由宿主评分并揭示，工具返回轻量答案给模型继续教学。
- **模式开关**：选择题（`choice`，probe/recall+quiz/explain）或自由回忆（`free`）；多选、Other 文本、思考过程、阅读时思考、置信度、`dontKnow`、解释题先承诺后揭示。
- **挂起题与晚到答案**：题目、callId、回答和阶段落盘。网页刷新、DSH 重启后答案仍可提交；当前回合的等待者不在时，答案会通过 DSH 会话自动唤醒模型继续。
- **计划图**：`plan_init` 接收 Mermaid `graph TD`，严格解析为节点/边并拒绝非法图；学习台用原生 SVG 展示，现有前置节点未理解时可要求修改。
- **练习模式（`learnharness-practice`）**：`problem` 发起问题时隐藏 `modelSolution`，学习者先写完整思路；`conclude` 后展示判定、提示层级、错误分类、参考解答并保存历史。练习模式在独立 preset 中运行，同时仍可从工作台“练习”页查看/提交。
- **持久知识图谱**：每次模型评分后可从学习记录自动抽取命题与推理链；`list_sessions` / `list_propositions` 提供图谱读者，工作台可查看并手动触发抽取或导入 findings。节点、别名、推理链与来源去重合并。
- **提示词工作台**：原样迁入上游 24 段提示词到 `prompts/`；学习台逐段查看默认内容、启用/禁用覆盖、编辑并保存覆盖，运行时按 `\n\n---\n\n` 组合。`18-saved-session-evidence.md` 因没有原 SQLite 会话搜索而排除。
- **辅助能力**：DSH 内置文件/搜索/网页工具；`research`（联网搜索+阅读来源）、`pdf`（真实 pdfjs 文本抽取）、`demo`（离线单文件交互 HTML）、`visual`（SVG）。生成物落盘并通过工作台展示。
- **原生界面**：会话里的「学习」标签页（`conversation.view`），内分 学习 / 练习 / 知识图谱 / 提示词 / 设置；六类教学工具的自定义安全题卡（`tool.call.toolview`）。
- **仅 LearnHarness 模式激活**：学习台、待作答题卡、答题记录侧栏和头部快捷入口只在当前会话的 `agentPreset` 投影为 `learnharness`（LearnHarness 学习）或 `learnharness-practice`（LearnHarness 练习）时显示。其他模式（标准 / 聊天 / PTC / 极简 / 创造）不注册顶层的「学习」标签页、不挂载任何 LearnHarness 状态组件，也不发 `/api/learnharness/*` 请求；宿主专属提示词与工具仍只由两个 LearnHarness preset 装载。DSH 的 `conversation.view` 与右侧栏页签类型是全局注册表，因此按当前主会话动态注册/卸载，所有会话槽位也各自 fail-closed。
- **作答区位置可选**：学习台「设置」→「作答区位置（`answerPlacement`）」可在**侧边作答**与**会话内作答**间切换，设置只作用于当前 LearnHarness 会话并立即生效。默认 **`sidebar`（侧边作答）**：交互式作答卡片显示在右侧边栏「答题记录」页签顶部，阅读对话时可直接作答；有新题时会自动展开侧栏，手动关闭后不会反复弹出，直到下一道新题或重新选择侧边模式。`inline`（会话内作答）：作答卡片位于输入框上方、与输入框同宽（`conversation.input.dock`），窗口较矮时卡片内部滚动，提交/跳过与校验信息固定在卡片底部。同一会话只在所选位置渲染一份作答表单。
- **侧栏答题记录**：DSH 右侧边栏的「答题记录」页签（`sidebarRightTabs` + `sidebar.right.pane.tab`）展示**当前会话**全部题卡，顶部汇总并可按「全部 / 待作答 / 正确 / 错误 / 我不知道 / 已跳过 / 未评分 / 未作答」筛选；点开题目可看题干、自己的作答与思考、正确答案和解析，随学习状态实时刷新。会话头部有「答题记录 N」快捷入口，学习页答题历史旁有「在侧栏查看」按钮，右侧栏引导页也提供该页签。
- **安装与数据隔离**：DSH bundle 补丁提供 `LearnHarness 学习` 与 `LearnHarness 练习` 两个 agent preset；状态按会话存于独立数据目录，不写入 DSH 会话 DB，也不带任何上游 golden-data/真实用户数据。

## 结构

| 路径 | 作用 |
| --- | --- |
| `dsh-plugin/src/host/index.ts` | DSH host 入口；注册 `/api/learnharness/*` 同源、需 DSH 登录态的路由 |
| `dsh-plugin/src/host/preset.ts` | 按学习阶段动态过滤工具并通过 `systemPrompt.section` 注入提示词 |
| `dsh-plugin/src/host/{tools,questions,practice,extract,graph,aux-tools,prompts,store,runtime}.ts` | 教学工具、题卡、练习、抽取、图谱、辅助能力、提示词、持久层 |
| `dsh-plugin/src/client/` | React 客户端：工作台、作答 dock、图形计划、练习/图谱/提示词/设置、安全 toolview |
| `dsh-plugin/prompts/` | 上游提示词片段副本 |
| `dsh-plugin/dist/` | 已构建的 `index.js`、`preset.js`、`client.js`（prebuilt，安装时不用先编译） |
| `dsh-plugin/tests/` | 宿主/辅助能力 `node:test` 测试 |

运行时只有一份 PDF 依赖 `pdfjs-dist ^6.3.289`；其他宿主能力由 DSH 提供。`build.mjs` 用仓库根目录的 esbuild 构建三个 bundle。

## 安装（在 DSH 0.3.0-rc.4 与 0.4.0-alpha.1 上实测）

测试环境：Windows、Node v26.14.0（构建/测试工具链）、DSH 0.3.0-rc.4 与 0.4.0-alpha.1、独立 `DSH_HOME`。`dsh-plugin/package.json` 的 `engines.dsh` 声明为 `^0.3.0-rc.4 || ^0.4.0-alpha.1`。

1. 获取 fork 与本分支：

   ```powershell
   git clone -b dsh-port https://github.com/KingDariaDu/learnharness.git
   cd learnharness
   npm.cmd ci --ignore-scripts
   ```

   仓库已提交 `dsh-plugin/dist`；修改源码后重新构建：

   ```powershell
   cd dsh-plugin
   node build.mjs
   ```

2. 为 DSH 建一个独立 profile（不要先用你的桌面 profile 试装）。在 `$env:DSH_HOME\profiles\<profile>\package.json` 中包含：

   ```json
   {
     "name": "dsh-profile-lh-test",
     "private": true,
     "dependencies": {
       "learnharness-dsh": "file:H:/DSH work/learnharness/dsh-plugin"
     },
     "dsh": {
       "profile": {
         "bundles": ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "learnharness-dsh"]
       }
     }
   }
   ```

   路径改成你的实际位置。本次隔离测试中该 profile 由默认 web profile 复制而来，并手动创建了 `node_modules\learnharness-dsh` → `dsh-plugin` 的 Junction；如果启动器没有自动链接依赖，可执行：

   ```powershell
   New-Item -ItemType Junction -Path "$env:DSH_HOME\profiles\lh-test\node_modules\learnharness-dsh" -Target "H:\DSH work\learnharness\dsh-plugin"
   ```

   再启动/重启 DSH，选择 `LearnHarness 学习` 或 `LearnHarness 练习` 新建会话。修改宿主 bundle 后必须完全重启 DSH 进程。

3. 建议继续使用隔离 DSH 数据目录：

   ```powershell
   $env:LEARNHARNESS_DSH_DATA_DIR = "D:\dsh-lh-data"
   ```

   默认数据目录为 `<DSH_HOME>\learnharness-dsh\`（未设 `DSH_HOME` 则 `~/.dsh/learnharness-dsh/`）。其中 `sessions/<sha1(sessionId)>.json` 存会话状态，`graph.json` 存图谱，`prompts/` 存提示词覆盖，`artifacts/` 存 demo/SVG 生成物。

## 工具与 DSH 适配

- 教学工具：`ask_user_question`、`probe`、`recall`、`quiz`、`explain`、`probe_done`、`plan_init`、`problem`、`conclude`、`list_sessions`、`list_propositions`。可见性由 `mode`、`phase`、设置控制；图谱工具可关，自动抽取可关。
- 辅助与 DSH 原生工具：`research`、`pdf`、`demo`、`visual`，以及内置 `glob`、`grep`、`read`、`read_image`、`web_search`、`web_fetch`。
- 上游提示词中的 `ls` / `find` 由适配说明改指 `glob`；`show_image` 改指 `read_image`。没有 `query_sessions` / `grep_sessions`；改用当前会话、图谱读者与内置文件/网页工具。
- 不使用 DSH 内置 `ask_user_question`（避免与本题卡冲突）；学习/练习 preset 没有挂 DSH 的 plan mode。上下文压缩用 DSH 的 `compaction-basic` / `compact` / tool-result-pruner，不搬上游自研压缩。

## 验证记录（2026-12-20/21/25/26）

- **类型与构建**：`tsc --noEmit` 通过；`node build.mjs` 生成 host/preset/client 三份 bundle。
- **自动测试**：`node ..\node_modules\tsx\dist\cli.mjs --test tests\*.test.ts` → **20/20 通过**。覆盖作答区位置默认值与 `inline`/`sidebar` 持久化、提示词组合/覆盖、评分与洗牌、非法出题拒绝、多选/Other/dontKnow/explain 承诺、自由回忆模式、阶段推进与 Mermaid 拒环、练习答案不泄露、图谱合并去重、research mock 服务、demo/visual 生成落盘、真实 3 页 PDF 文本抽取和扫描 PDF 无文本报告；另有 3 项纯函数测试覆盖答题状态分类、汇总和筛选（待作答/未作答/正确/错误/我不知道/已跳过/未评分）。
- **模式门控单测**：只接受两个精确的 LearnHarness preset id（拒绝空值、显示名和其他模式）；会话观察器跟随主会话选择及同一草稿内 `agentPreset` 的原位变化，不订阅非当前会话，切换时释放旧订阅，卸载后不再回调。
- **DSH 0.4.0-alpha.1 模式隔离与界面（2026-12-26，隔离 profile，headless Edge 1500×1050，本地确定性 OpenAI-compatible mock 模型）**：空白草稿的七种预设均可在选择器中切换；五个非 LearnHarness 模式（标准 / 聊天 / PTC / 极简 / 创造）选择及来回切换时不出现「学习」或「答题记录」、无 LearnHarness DOM、不发 `/api/learnharness/*`。逐一实际发送消息并完成模拟回复后，普通会话只显示「对话 / 轨迹」，数据目录未增状态文件、LearnHarness API 为零，模型的工具列表只有 DSH 内置工具，没有 `probe`/`quiz`/`plan_init`/`problem` 等 LearnHarness 工具。新建 LearnHarness 学习/练习会话发送同样模拟消息后，「学习」标签页与「答题记录」入口出现，分别收到专属工具（`probe`/`probe_done`、`problem`/`conclude`），宿主生成独立状态（mode `learn`/`practice`、phase `probe`），状态 API 从草稿期的 404 到激活期的 200。另在已有真实微积分题卡 fixture 与上述普通/新建 LearnHarness 会话间连续切换 12 次（包括右侧「答题记录」已打开且有待作答题卡），UI、状态请求按当前 preset 挂载/卸载，普通会话阶段仍零 LearnHarness 请求，全程无 pageerror。动态注册/卸载 `conversation.view` 延后到微任务执行，规避 DSH 0.4 `restoreView` 在切换瞬间同步刷新已失效 draft binding 的异常。这里的 mock 只验证 DSH 集成与模式门控，不评价模型教学质量；0.3 的真实 DeepSeek 教学/练习闭环记录保留在下方。
- **DSH 0.4.0-alpha.1 无模型兼容验证（2026-12-25，Windows / 独立 `DSH_HOME`）**：加宽 `engines.dsh` 后，DSH 0.4.0-alpha.1 在隔离 profile 中加载 bundle；桌面 profile 重新启用后 host 与学习/练习 preset 三行均为 `active`。隔离 Web 实例的 `GET /api/learnharness/health` 返回 200 `{ok:true, plugin:"learnharness-dsh", version:"0.1.0"}`；带旧状态 fixture 的会话正常打开学习台与答题记录，显示 2 题汇总和「全部 / 待作答 / 已跳过」筛选，筛选项可点击。默认侧边作答时唯一题卡在右侧栏；在 0.4 的设置面板中切到 `inline` 后，唯一题卡移到会话输入区上方，再切回 `sidebar` 恢复，状态持久化成功；页面无脚本错误。0.4 本轮未重跑真实模型教学/练习闭环，模型工具与提示词的调用面依据宿主源码契约核对。
- **真实模型端到端（DSH 0.3.0-rc.4，隔离 profile，DeepSeek-V4.1-Flash）**：学习会话完成开场探底→UI 答题/订正→自动连续追问→`probe_done`→13 节点/17 条边的 `plan_init`→接受计划进入教学→题卡问答；宿主重启后挂起题仍可答并唤醒模型。自动抽取后图谱达到 18 节点/12 条推理链。
- **真实练习端到端（DSH 0.3.0-rc.4）**：从 UI 创建练习会话并显示活动题；经作答窗提交思路后模型调用 `conclude`，落盘 `outcome=solved`、判定、作答记录与参考解答；活动期间 API 状态未暴露参考解答，结束后在练习面板展示。
- **真实界面（DSH 0.3.0-rc.4）**：headless Edge 加载 DSH Web GUI，检查学习台、计划图、答案卡、练习面板与自定义题卡，无页面脚本错误；在隔离 DSH 的已保存待作答题卡会话中验证侧栏入口显示「答题记录 2」，点击打开右侧页签，显示 2 题汇总与 3 个筛选项（全部 2 / 待作答 1 / 已跳过 1），筛选与展开历史详情正常；906×629 下页签宽度 449、无横向溢出，无脚本错误。另验证了作答区位置：旧状态文件缺省时自动落到侧边模式并展开侧栏，作答表单仅出现在侧栏内（4 个选项、1 个文本框）；调用设置切到 `inline` 后侧栏表单消失、输入框上方出现唯一表单；设置面板单选框同样可切到 `inline` 再切回 `sidebar`，非法值返回 400。以上界面与接口验证没有调用模型。同时验证各 `/api/learnharness/*` 路由的登录态访问。
- **辅助能力边界**：`research`、`demo`、`visual` 以 mock 的 `ctx.web` / `ctx.llm` 验证协议和落盘，本次没有用真实模型逐项跑这三个工具；`pdf` 用仓库真实 PDF fixture 调用了 pdfjs 文本抽取。自动图谱抽取、学习/练习闭环为真实模型验证。

## 与桌面版的已知差异

- 不包含 Electron/Next 独立桌面壳；它是 DSH 会话内的插件界面，不是独立应用。没有语音听写、侧聊、笔记编辑、桌面文件拖拽或 trace 查看器。
- 没有上游 SQLite 会话索引、`query_sessions` 或 `grep_sessions`；`18-saved-session-evidence.md` 提示词不启用。图谱/教学状态存 JSON 文件；提示词覆盖也存当前数据目录。
- `research`、`pdf`、`demo`、`visual` 在单次工具调用内同步完成并返回结果，不是后台 job，也没有后续主动消息。`research` 最多取 5 个搜索候选、读取前 3 个来源（整体约 24k 字符）；`pdf` 只做无 OCR 的文本抽取（最多 60 页、整体约 28k 字符），不渲染图像；`demo` / `visual` 为单次 LLM 生成（有 HTML/SVG 形状校验），没有上游的多轮渲染检查/审阅。
- 没有笔记导入 UI 或笔记向量/全文搜索；图谱手动导入目前是宿主 API（`POST /api/learnharness/graph/findings`），自动抽取来自已记录的学习问答。
- 仅验证 Windows：DSH 0.3.0-rc.4（含真实模型教学/练习端到端）与 DSH 0.4.0-alpha.1（无真实模型凭据；加载、界面、设置、宿主路由，以及本地 mock 模型下的实际消息与模式隔离验证）；工具链 Node 26.14.0。Linux/macOS 未测试。PDF 文本抽取可能输出 `standardFontDataUrl` 警告，实测不影响 fixture 文本读取。
- 包为 `private: true` 的本地/Git 分发源码包，未发布 npm；没有上游官方背书。

## 开发与测试

```powershell
cd dsh-plugin
node ..\node_modules\typescript\bin\tsc --noEmit -p tsconfig.json
node ..\node_modules\tsx\dist\cli.mjs --test tests\*.test.ts
node build.mjs
```

仅类型导入的上游 `src/agent/tools/mermaid-plan.ts` 被改为相对导入 `../../core/contracts/plan.ts`，以便新包在仓库中直接通过类型检查；其余移植代码与提示词在 `dsh-plugin/` 内。

## 许可与归属

LearnHarness 上游由 Amos Blomqvist 创建；移植保留上游提示词与移植/改编逻辑的归属说明。整个衍生包按 **AGPL-3.0-only** 分发。细节见 [NOTICE.md](NOTICE.md)、[LICENSE](LICENSE) 和仓库根 [LICENSE](../LICENSE)。
