# 长郡中学校歌 · 校园广播版

这首纯器乐配乐以钢琴为主，配有钢弦吉他、大提琴、中提琴、小提琴和钟琴。全曲 F 大调，按 4/4 拍编配，平均每分钟 80 拍。

| 时间 | 段落 |
| --- | --- |
| 00:00–00:12 | 四小节前奏取材于校歌的结尾乐句 |
| 00:12–00:21 | 钢琴奏出主题 |
| 00:21–00:45 | 吉他拨弦和弦乐声部逐渐加入 |
| 00:45–01:09 | 弦乐对旋律呼应钢琴，钟琴点出重拍 |
| 01:09–01:12 | 主和弦收束，混响尾音衔接下一轮 |

## 旋律依据

[长沙晚报对长郡校歌教学的报道](https://hbj.icswb.com/h/100104/20220822/778230.html)记载，黄铭功于 1912 年创作了这首校歌。

主旋律由[《各大高校校歌》收录的合唱版](https://music.163.com/song?id=1825688202)公开试听转录。分离声部后逐句核对频谱与节拍，量化了滑音和句尾呼吸。曲谱共 20 小节、88 个发音点，音域从 C4 到 D5。移调至 C 大调后，音域、平均音高和发音点数量与[阶印公开的 MIDI 说明](https://www.midishow.com/midi/262153.html)相符。成品只使用重新演奏的乐器声部，没有嵌入合唱录音。

`melody.json` 按小节存放主旋律。每个音为 `[MIDI 音高, 时值]`，时值以四分音符为单位，音高 0 表示休止。前奏、力度、和声与各个伴奏声部见 `score.py`。

## 采样署名

- 钢琴使用 Alexander Holm 的 [Salamander Grand Piano V3](https://github.com/sfzinstruments/SalamanderGrandPiano)，由 kinwie 整理为 FLAC，采用 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 授权。对所选 Yamaha C5 样本做了调音、移调、双麦时间校正、力度与阻尼包络、均衡、混响及混音。MP3 标签内保留署名及授权链接。
- 弦乐和钟琴来自 Versilian Studios 的 [VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/)，采样文件见 [VSCO-2-CE](https://github.com/sgossner/VSCO-2-CE)，采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。
- 吉他来自 [Meta Steel Guitar](https://github.com/facebookincubator/Meta-open-sound/tree/514c926efecdb3c7812bf00eedf8e5c8d61dd681/systems/instruments/meta-steel-guitar)，乐器样本采用 [CC0 1.0](https://github.com/facebookincubator/Meta-open-sound/blob/514c926efecdb3c7812bf00eedf8e5c8d61dd681/systems/instruments/meta-steel-guitar/LICENSE)。

## 重新渲染

在项目根目录执行以下命令。脚本在文件头固定了依赖版本，首次运行会获取 Python 依赖和约 103 MB 的原始乐器样本。游戏本身只读取本地 MP3。

```sh
uv run --python 3.13 tools/anthem/render.py
```

`samples.py` 按 `sources.json` 中固定的仓库提交下载 83 个样本，并核对文件长度与 Git 对象摘要。缓存位于 `.work/song-research/samples/`。重新渲染时可附加 `--stems` 输出独立声部，或附加 `--encode-only` 只重新编码现有 WAV。

`render.py` 对每个音做高质量重采样与包络控制，保留轻微的演奏时差。立体声混响由早期反射与三个频带的衰减构成。尾音折回开头，MP3 写入无缝播放标签。渲染结束后脚本重新解码并核对时长、综合响度、峰值、左右声道平衡与循环接缝。

| 文件 | 用途 |
| --- | --- |
| `assets/anthem.mp3` | 游戏内播放，48 kHz 双声道，256 kbps |
| `.work/song-research/anthem.wav` | 剪辑母带，48 kHz 双声道，24 位 PCM |
| `.work/song-research/anthem-check.json` | 本次渲染及解码检查结果 |
