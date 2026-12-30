# 测试图片（10 张）

这些图片来自 Wikimedia Commons，均为自由许可（CC BY / CC BY-SA / 公有领域），仅用于本地功能测试。图片为 Wikimedia 提供的 1920px 缩略图；再次分发或商用请遵循各自的许可条款并保留署名。

| 文件 | 类型 | 尺寸 | 作者 | 许可 | 来源 |
| --- | --- | --- | --- | --- | --- |
| `portrait-woman.jpg` | 单人（女性） | 1920×2888 | Дар Ветер | [CC BY-SA 4.0](<https://creativecommons.org/licenses/by-sa/4.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:000_Galina_Ch.jpg>) |
| `portrait-man-long-hair.jpg` | 单人（男性） | 1920×2879 | Mostafameraji | [CC BY-SA 4.0](<https://creativecommons.org/licenses/by-sa/4.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:%22A_young_Iranian_man_with_long_hair%22_01.jpg>) |
| `portrait-musician.jpg` | 单人（男性） | 1920×2880 | Mostafameraji | [CC BY-SA 4.0](<https://creativecommons.org/licenses/by-sa/4.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:%22A_bass_guitar_player_in_nature_-_Iranian_bassist_-_Performer_Aydin_Karbalaei-_Photographer_Mostafa_Meraji_%D9%80_Alamut_Mountains_in_Iran%22_03.jpg>) |
| `portrait-woman-color.jpg` | 单人（女性） | 1920×1818 | Pedro Ribeiro Simões from Lisboa, Portugal | [CC BY 2.0](<https://creativecommons.org/licenses/by/2.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:%22Are_you_really_catching_Me%3F%22_(147038811).jpg>) |
| `group-seven.jpg` | 合照（7 人） | 1920×1376 | Idris2022 | [CC BY 4.0](<https://creativecommons.org/licenses/by/4.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:%2BAP482564_%D0%BA%D0%BE%D0%BF%D0%B8%D1%8F.jpg>) |
| `cat-chartreux.jpg` | 猫 | 1920×1371 | Stephanemartin | [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Chartreux-cat-edouard-marie.jpg>) |
| `cat-kitten.jpg` | 猫 | 1920×1354 | Nickolas Titkov from Moscow, Russian Federation | [CC BY-SA 2.0](<https://creativecommons.org/licenses/by-sa/2.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:BEN_Bengalian_kitten_(4492540155).jpg>) |
| `dog-white-shepherd.jpg` | 狗 | 1920×2880 | Ildar Sagdejev (Specious) | [CC BY-SA 4.0](<https://creativecommons.org/licenses/by-sa/4.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:2008-08-28_White_German_Shepherd_ready.jpg>) |
| `dog-bagan.jpg` | 狗 | 1920×1272 | Jakub Hałun | [CC BY-SA 4.0](<https://creativecommons.org/licenses/by-sa/4.0>) | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:20160801_pies_Bagan_6550.jpg>) |
| `person-with-dog.jpg` | 人物 + 狗 | 1920×1278 | U.S. Department of Defense Current Photos | Public domain | [Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:140409-F-GY869-006_(13913644864).jpg>) |

## 建议测试组合

- 单人肖像：`portrait-woman.jpg`、`portrait-man-long-hair.jpg`、`portrait-musician.jpg`、`portrait-woman-color.jpg`（人物模式）
- 合照：`group-seven.jpg`（人物模式，检查多人是否都能选中）
- 猫：`cat-chartreux.jpg`、`cat-kitten.jpg`（宠物模式）
- 狗：`dog-white-shepherd.jpg`、`dog-bagan.jpg`（宠物模式）
- 人物 + 狗：`person-with-dog.jpg`（人物+宠物模式）

> 宠物模式会先用 DeepLab-V3 定位，再用 MagicTouch 细化边缘；复杂背景、遮挡或多只宠物仍可能漏选/误选，可用「抠图」面板里的画笔擦除或保留修整。
