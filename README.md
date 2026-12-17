# 长郡 · 放学后

![骑车经过登仁桥巷，坡顶是长郡中学校门](docs/screens/cover.jpg)

七点零四分，郡园电台要播出一期放学特辑。骑车上坡，在巷口拿到录音笔，再去一教 102 的讲台取磁带。把篮球进网、跑道上的脚步、澄池的水声和地下一场球赛带回校门，就能听见今晚的节目。

这是一款以长沙南门口长郡中学本部为原型的单人 3D 校园游戏。可以从故事开始，也可以选「自由探索」，切换校服、骑车、爬楼、打球、在城南街巷开车计时。校歌由钢琴、吉他、弦乐与钟琴重新编配。

所有建模都是网图拟合出来的，所以存在一些 AI 鬼点子生成中的情况（笑），所以欢迎大家提供校园素材~

联系方式：misteriouszero@gmail.com

## 下载即玩

| 版本 | 打开方式 |
| --- | --- |
| [Windows x64](https://github.com/baylorinf/Changjun/releases/download/v1.0.0/Changjun-Windows-x64.exe) | 双击运行，使用系统 WebView2。若电脑没有该运行时，可用下方网页。 |
| [单文件离线网页版](https://github.com/baylorinf/Changjun/releases/download/v1.0.0/Changjun.html) | 保存 HTML，直接用开了图形加速的 Chrome 或 Edge 打开。无需安装 Node.js。 |
| [实景索引](https://github.com/baylorinf/Changjun/releases/download/v1.0.0/Changjun-Reference.html) | 下载后能按地点、年代和资料类型筛选。打开外部实拍链接需要联网。 |

进度、收集和设置存在本机，网页版和 Windows 版各自保存。网页版建议一直从同一文件位置打开。两版都内置模型、纹理和音乐。

## 实机短片

| 片段 | 时长 | 可以看什么 |
| --- | ---: | --- |
| [长郡 · 放学后](https://github.com/baylorinf/Changjun/releases/download/v1.0.0/Changjun-After-School.mp4) | 1:12 | 上坡进校、院士路、二教字牌、四教走廊、球场、澄池、地下乒乓球和日落环线 |
| [四教到三教](https://github.com/baylorinf/Changjun/releases/download/v1.0.0/Changjun-Classrooms.mp4) | 0:45 | 连续步行。从澄池一侧进入四教，转上三楼，经过连廊共用洗手间，走到三教办公室 |
| [学生公寓双梯](https://github.com/baylorinf/Changjun/releases/download/v1.0.0/Changjun-Dorm.mp4) | 0:27 | 从院士路进公寓，在六楼换乘，去十二楼寝室 |

三段均为游戏引擎画面，1080p、30 帧。短片包含自由镜头和游戏操作录制，四教步行段全程使用同一套移动与碰撞控制。

## 先走一圈

| 沿院士路看二教 | 沿四教看三教 |
| --- | --- |
| ![二教东端墙面的十二块字牌](docs/screens/dushi.jpg) | ![四教走廊和对面三教的窗户](docs/screens/hongyi.jpg) |
| **四教西侧楼梯** | **三四教共用洗手间** |
| ![沿扶手登楼](docs/screens/stairs.jpg) | ![连廊上的男女洗手间](docs/screens/link.jpg) |

- 从登仁桥巷走上坡，穿过校门。沿左侧通廊经觉园走到二教，从北侧的小台阶和花圃去篮球场。「爱生活、善求知、忧天下、有作为」分成十二块字牌，挂在二教东端朝院士路的一面。
- 一到四教各六层。直接步行穿过走廊，沿七座折返楼梯上楼。三四教西端逐层相通，洗手间在连廊。四教走廊朝三教窗户，三教走廊朝球场。两组教学楼合计有 75 间教室和 12 间办公室。
- 从澄池看求真楼，桥头是几级正面矮阶。从长沙府中学堂前往右看，「朴实沉毅」蓝字下的小门左右各有一段楼梯。求真楼一楼可以从操场侧、澄池侧和牌坊侧进出。
- 院士路尽头和体育馆旁的两条通道连接同一个地下停车区。铁丝网内成排布置球桌，旁边有跑道和高台。走进球室按 E 开始五分赛。
- 在办公楼、科学馆、体育馆、食堂、宿舍等建筑的入口按 E。走进电梯后再按 E 选楼层。进教学楼、上楼梯和穿过连廊都不用按键。

[更多游戏画面](docs/校园巡游.md) · [按地点查阅实拍和航拍时间点](docs/实景索引.md) · [校歌曲谱与编配](tools/anthem/README.md)

## 操作

| 按键 | 功能 |
| --- | --- |
| WASD · Shift · L | 移动或驾驶，按住 Shift 加速，按住 L 慢走 |
| 移动鼠标或按方向键 · 滚轮 | 环顾和调整镜头距离 |
| V · 按住 Z | 切换第一或第三人称，回头看 |
| E · F | 交互、进入其他室内场景或选楼层，F 上下车 |
| R · G · Q | 叫自行车、叫汽车、按铃或鸣笛 |
| 空格 · X | 跳跃、刹车、投篮或击球，X 退出挑战、返回室外或取消导航 |
| M · Tab | 打开地图，在楼层图与校园图之间切换 |
| 地图内 1–6 · Enter · F | 预览教学楼楼层，确认导航，快速到达 |
| C · T · B | 换夏季校服、熊猫服或冬季校服，换时段，开关校歌 |
| H · P · F11 · Esc | 隐藏界面、保存无界面照片、全屏、暂停 |

进入游戏后自动隐藏鼠标，直接移动就能转动视角。按 Esc 暂停、打开地图或选择电梯楼层时显示指针。浏览器若暂时不允许锁定指针，点击游戏画面可以重新锁定。

触屏设备建议横屏，拖动左侧摇杆行走，右侧拖动转向。若帧率偏低，在设置里调低画质。

## 实景依据

参考范围是学院街一带的南门口本部。校门坡道、院士路、教学楼、觉园、敏园、老校门和澄池以公开实拍、校区示意图、航拍与现场描述交叉核对。具体楼层内的房间用途、家具、女洗手间、地下区排布和部分楼梯尺寸有推定。街区做了缩尺和取舍，人物、剧情及室内陈设为游戏创作。不同年代的照片及采用依据见[实景索引](docs/实景索引.md)。

## 从源码运行

安装新版 Node.js 和 npm，在项目根目录执行以下命令。

```sh
npm ci
npm run build
npm run dev
```

构建输出在 `dist/长郡放学后.html`，开发预览为 [127.0.0.1:1904](http://127.0.0.1:1904)。Windows x64 可以在生成网页后使用 PowerShell 7 打包。构建脚本自动下载并校验指定版本的 WebView2 SDK。

```powershell
pwsh -NoProfile -File tools/windows/build.ps1
pwsh -NoProfile -File tools/windows/test.ps1 -Game
```

`npm test` 运行物理、上下楼、地图、故事、驾驶及室内可达性测试。浏览器测试使用本机 Chrome 或 Edge，其他安装路径可用 `CHROME_PATH` 指定。无硬件加速时可设置 `GPU=0` 进行软件渲染测试。

录制实机画面需有 FFmpeg。以下以主片为例，将 `trailer` 换成 `walk` 或 `dorm` 即可重录其他片段。可用环境变量 `FFMPEG` 指定可执行文件，`ANTHEM_WAV` 指定另行渲染的校歌母带。

```sh
node tools/reel/record.mjs trailer --full
node tools/reel/encode.mjs trailer
```

[素材与软件署名](THIRD_PARTY_NOTICES.md) · [版本发布页](https://github.com/baylorinf/Changjun/releases/tag/v1.0.0) · [SHA-256 校验值](https://github.com/baylorinf/Changjun/releases/download/v1.0.0/SHA256SUMS.txt)
