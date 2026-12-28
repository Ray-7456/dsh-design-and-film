# Design & Film for DeepSeek Harness

**先把界面做对，再把最有用的一次操作拍给用户看。**

Two community skills for DeepSeek Harness. Design a working interface, then turn a single interaction into a product film.

[中文安装](#install) · [English](#english) · [下载全部版本 / Releases](https://github.com/Ray-7456/dsh-design-and-film/releases) · [验证与限制 / Checks](#checks)

| 前端设计实验室 · Frontend Design Lab | 产品宣传片 · Agent Launch Film |
| :--- | :--- |
| ![同一家蛋糕店的三种风格](docs/directions-ZH.png) | ![12 秒会议助手交互演示](docs/dsh-film.gif) |
| [下载前端 Skill](https://github.com/Ray-7456/dsh-design-and-film/releases/download/v1.3.0/frontend-design-lab-dsh.zip) · [看选定的设计](docs/shop-ZH.png) | [下载视频 Skill](https://github.com/Ray-7456/dsh-design-and-film/releases/download/v1.0.0/agent-launch-film-dsh.zip) · [中文 MP4](https://github.com/Ray-7456/dsh-design-and-film/releases/download/v1.0.0/demo-ZH.mp4) · [English MP4](https://github.com/Ray-7456/dsh-design-and-film/releases/download/v1.0.0/demo-EN.mp4) |

**v1.3.0** · 进入前端技能目录后，可用下列命令按状态和参数生成验收步骤。

选中「流式」，把每字间隔从 40 ms 改成 60 ms。输出里的 `selected` 记录本次选择，`task_prompt` 可直接交给编程助手，`checks` 列出应验证的画面变化、边界值、复位和减少动态效果模式。

```sh
python -X utf8 scripts/find.py --demo chatcn --set 聊天状态=流式 --set 流式速度=60ms
```

`--set` 支持唯一前缀，可重复指定不同字段。字段名含空格时给整个参数加引号。运行命令只生成要求，不会打开网页或代替视觉验收。

**Try a different interaction.** Run the command above from the frontend skill folder. Use repeatable `--set` fields to choose a state and valid slider values. The result includes a ready-to-use design prompt and observable checks. The command does not run a browser.

451 条前端资源都能按 ID 查看交互说明，涵盖 54 条专门设计的示例，以及 397 条按 59 种机制归类的示例。试试「查 chatcn 的审批状态，给出拒绝和重试的验收步骤」。5 条同源链接的 CSS 示例按主题调整，标为 adapted。视频技能不变。

Use the offline search below, then inspect one interaction by ID for state choices, ranges and design prompts. The original HTML demo engine is separate. The film skill is unchanged.

## 第一次用，试这两句话

**设计一页能下单的手机界面**

> 用 frontend-design-lab-dsh 帮我做一家蛋糕店的手机预订页。先给三种风格，解释价格、取货时间和预订按钮怎么排。等我选好再写代码。

选定后，可以追问「我选酒红色。顾客预约下午三点，回执要显示 15:00。请检查窄屏和提交失败后的状态」。[前端技能](skills/frontend-design-lab-dsh/SKILL.md)附有 13 类 451 条资源。上图取自原项目的概念演示，照片另行生成。

**把一句话拍成 12 秒产品演示**

> 用 agent-launch-film-dsh 给会议助手做一个 12 秒中文演示。用户输入会议记录，点击「谁做什么」，最后显示负责人和截止时间。没有生图和配音工具。请先给我看三个关键帧，等我确认再导出 MP4。

[视频技能](skills/agent-launch-film-dsh/SKILL.md)附带可编辑的 1080p、30 fps 双语横版模板，默认静音。预览中的会议内容、用户选择和回复均为编排的模拟交互。实录需要真实素材。也可以把两个技能串起来，为刚才的蛋糕店拍一段「选 15:00 → 确认预订 → 回执显示 15:00」的操作演示，按场景重新布局。

<a id="install"></a>
## 安装到 DSH

**方式一 · 单独安装 Skill**。下载上表中的一个或两个 ZIP，将包内同名目录解压到项目根目录的 `.dsh/skills/`，或用户目录 `$DSH_HOME/skills/`（默认 `~/.dsh/skills/`）。目录应当只有一层。

```text
.dsh/skills/
├── frontend-design-lab-dsh/SKILL.md
└── agent-launch-film-dsh/SKILL.md
```

**方式二 · 一起安装**。从 [v1.3.0](https://github.com/Ray-7456/dsh-design-and-film/releases/tag/v1.3.0) 下载插件压缩包 `dsh-design-and-film-1.3.0.tgz`。在下载目录运行一条与实际使用环境对应的命令。也可在支持本地路径的插件管理器中选择解压后包含 package.json 和 cordis.patch.yml 的目录。

```sh
# Desktop
dsh plugin --profile desktop add ./dsh-design-and-film-1.3.0.tgz
# 或 Web
dsh plugin --profile web add ./dsh-design-and-film-1.3.0.tgz
```

两种安装方式任选其一。重新载入对应环境，新建会话，输入完整技能名试用。已有通用版可以保留，明确点名可避免选错。包通过 DSH 自带的文件系统提供器注册独立目录，无需编辑原来的模型配置。安装时不自动执行渲染或安装视频依赖。

## 针对 DeepSeek 的调整

- **缩小上下文**。前端检索器默认返回四条带来源的候选。使用短关键词和技术栈加权，明确区分关键词命中、相关词和许可未知。没有匹配时返回空列表。
- **减少反复试错**。把视频数据的结构、文字长度、时间顺序和选中位置交给本地代码检查。改变 `selected` 可同步移动指针和高亮。选项与结果的语义仍需核对。
- **按当前能力交付**。只需要方案时可纯文本使用。脚本不会获知模型权限，请由当前会话确认截图、生图和语音工具。缺渲染环境时交付工程或分镜。需要保密时先脱敏，查看项目内容仍受当前 DSH 模型服务和权限设置影响。

从仓库根目录试运行，无需模型密钥。

```sh
python -X utf8 skills/frontend-design-lab-dsh/scripts/find.py "中文 排版" --limit 2
python -X utf8 skills/frontend-design-lab-dsh/scripts/find.py --demo chatcn
python -X utf8 skills/agent-launch-film-dsh/scripts/preflight.py
node skills/agent-launch-film-dsh/assets/starter/validate.cjs ZH,EN
```

检索和预检需要 Python 3.10+。渲染推荐 Node.js 22、npm 和 Chrome。第一次获取依赖可能联网，解码复核另需 FFmpeg、ffprobe、Pillow。见[从工程到样片](skills/agent-launch-film-dsh/references/starter.md)。

<a id="checks"></a>
## 验证范围

在 Windows、DSH CLI 0.1.0-rc.6 隔离配置中验证了技能发现、两次 skill 工具加载和返回内容。模型端使用本地模拟响应。两支样片均已实际渲染、完整解码并抽查画面。这里的优化范围为指令、上下文选取与本地工具。没有训练模型，也没有用真实 R1 或 V4.1 Flash 做质量、延迟或费用对照。不同 DSH 版本和模型提供方支持的工具可能不同。

```sh
python tests/test_skills.py
node tests/story.cjs
python tools/package.py
npm pack --ignore-scripts
```

<a id="english"></a>
## English

Install either ZIP by unpacking its named folder directly under your project's `.dsh/skills/` or the user's `$DSH_HOME/skills/`. To install both, use the release tarball with the appropriate DSH profile command above. Start a fresh session and ask for the skill by name.

- **frontend-design-lab-dsh** — “Design a mobile pickup page for a bakery. Compare three directions and wait for my choice before coding.” Local search returns up to four catalog matches by default, with attribution and license hints.
- **agent-launch-film-dsh** — “Show a meeting assistant turning notes into assigned tasks. Give me three frames before rendering a silent 12-second English demo.” The starter validates copy and timings and couples the pointer to the selected option.

The release includes two real renders of a scripted demo. Local DSH discovery and tool loading were tested with a simulated model endpoint. Live model quality, API cost and latency have not been benchmarked. This independent community project uses your current model and tools. No image generation or hosted rendering service is included.

## 来源与授权 · Credits

基于 [Frontend Design Lab](https://github.com/Ray-7456/frontend-design-lab/tree/2f07715016e351f76928510cd694abf2151e8b74) 和 [Agent Launch Film](https://github.com/Ray-7456/agent-launch-film/tree/3b4aad5af9f74b7750f7198459d53a1f988c2af8) 改编。感谢[资源作者和维护者](skills/frontend-design-lab-dsh/ACKNOWLEDGEMENTS.md)。[MIT](LICENSE) covers original contributions. See the [frontend](skills/frontend-design-lab-dsh/LICENSE) and [film](skills/agent-launch-film-dsh/LICENSE) notices. Third-party assets, [Remotion](https://www.remotion.dev/docs/license) and [Lucide](https://lucide.dev/license) retain their own terms.

[DeepSeek Harness](https://deepseek.com/zh/harness/) · [DSH filesystem skill provider](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/skill/skill-filesystem) · [反馈 / Issues](https://github.com/Ray-7456/dsh-design-and-film/issues)
