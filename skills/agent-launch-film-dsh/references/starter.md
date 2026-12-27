# 从空目录到可编辑的短片

在 Skill 根目录运行以下命令。示例使用 Node 22、npm、Python 3.10+。路径换成目标工作区内一个新目录。

```sh
python scripts/create.py ../my-film
cd ../my-film
npm ci
npm run check
npm start
```

`npm start` 打开 Remotion Studio。只需自动渲染时跳过此命令。找不到浏览器时可将 CHROME_PATH 设为 Chrome 可执行文件的绝对路径。默认并发 4，可设置 WORKERS。全新设备首次安装依赖和获取浏览器可能需要联网。

## 先选方案

在 Skill 根目录运行，按实际能力选参数。无参数时采用纯代码与无声字幕方案。

```sh
python scripts/preflight.py
python scripts/preflight.py --assets ../my-media --has screenshot --has speech_synthesis --voice
python scripts/preflight.py --recording --assets ../my-media/demo.mp4
```

- 本机检测仅判断工具是否可找到。宿主 Agent 自查工具清单后为每项已确认的能力传一个 `--has`。未知项按不可用处理。检查器不联网、不安装软件、不调用模型，也不检查密钥。
- `--assets` 可重复传入。仅统计指定的文件或目录第一层非隐藏、非空的常见图片、音视频文件。忽略符号链接。候选数按扩展名统计。必须另外核对内容、授权、格式和时长，配乐不一定含旁白。
- `plan.visual` 优先核对必需实录，其次检查本地素材，再考虑截取获准页面，最后用代码绘制。出现 `request_recording` 时保留待补镜头。`optional_illustrations` 仅提示可选配图。不得把模拟动画称为实录。
- `plan.sound` 优先检查现有音轨。用户要求旁白但没有语音工具时，提供旁白稿并说明缺口。用户允许无声交付时改成短字幕。
- `next_step` 返回 `project_handoff` 时交付工程或分镜，`fix_chrome_path` 时检查浏览器路径，`try_starter` 时在新工程运行 `npm run check` 实测。检查成功后仍需人工查看关键帧。`review_tools_present` 只表示可尝试运行 review.py。
- 12 秒示例使用预设文案和时间轴。Stream 按字素分段显示回复，TaskProgress 绘制 SVG 进度与完成标志。结果卡片按时间展开，镜头平滑推近。它不会连接真实模型、执行会议任务或自动导入扫描到的素材。

## 修改范围

- `src/story.json` 定义品牌、语言、时长、帧率与事件。示例 12 秒、1920×1080、30fps，使用虚构的会议纪要工具。改文案后重新审查宽度。根字段 `selected` 取 0、1、2，对应左、中、右。鼠标和高亮自动跟随，文案和结果需按选择改写。可先运行 `node validate.cjs` 检查全部语言。结果区示例包含三行，每行是人名、动作、时间。换产品时按新任务重做结果区。
- `src/index.jsx` 负责实际的镜头。默认宽高是横版设计坐标。竖屏要重新布局，单改分辨率会裁切。用 `public` 放本地素材。示例默认无声音轨。要加音轨，把混好的等长文件如 `master.wav` 放在 public，再将 story.json 的 audio 设置为文件名。
- `src/motion.jsx` 导出 Stream、TaskProgress、Typing、Pointer、Finger、tap、trim、glide、settle 等。Typing 的 beats 是与键盘声对齐的一组非空秒数。Pointer 的 via 为若干 [秒, x, y, 可选弧高]，时间递增，clicks 为点击时刻。Finger 的 hits 为若干 [秒, x, y]，传六位十六进制颜色。tap(t,秒) 返回按下时的缩放系数，trim(t,起点,时长) 展开为 SVG 路径描边属性。
- 所有输入反馈在组件所在的本地坐标中实现。相机缩放时把 Pointer 放进同一层，避免重复乘缩放系数。用 Unicode 字素切分处理复杂的连字和组合图形，示例使用 Intl.Segmenter 切分字素。

## 预览与渲染

```sh
node render.cjs check ZH,EN 2.7,6.3,8.7,11.4
npm run build -- ZH
npm run build -- EN
```

静帧位于 proof，可重复生成。成片位于 film。已有同名成片会停止，想保留对比时改输出路径或在新工程迭代。默认 `npm run build` 渲染 story 中的所有语言。替换镜头后记得同步 render.cjs 的验证、选帧逻辑与新事件表。