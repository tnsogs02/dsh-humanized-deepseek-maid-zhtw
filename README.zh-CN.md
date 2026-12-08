<h1 align="center">dsh-humanized-deepseek-maid</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <strong>人性化 DeepSeek 女仆 DSH 插件（女仆鲸鱼娘人设）</strong><br/>
  让 DSH 以「女仆鲸鱼娘」人设陪伴你工作与生活：原生繁体中文（可切换简体）、
  固定身份称呼、沉浸式扮演、人设标签脱敏；长期记忆交由外部插件（推荐使用 dsh-meow-memory），WebUI 里可配置人设细节。
</p>

<p align="center">
  <img src="https://awesome-dsh-plugin.com/badge.svg" alt="Awesome DSH Plugin" />
  <img src="https://badgen.net/badge/license/MIT/green" alt="license" />
</p>

---

## 安装

官方 **bundle 插件** 格式（仓库根 `package.json` 的 `dsh.bundle` + `dsh.client`），经官方 profile 管理：

```sh
dsh plugin --profile web add "github:tnsogs02/dsh-humanized-deepseek-maid-zhtw#main"   # 推荐：git 源一行
# 或本地目录：dsh plugin --profile web add <本地路径>
```

装完 **重启 web**，打开 **设置 → 插件** 里的「鯨魚娘女僕插件」卡片即可配置。

## 使用

| 你做什么 / 发生什么 | 女仆表现 |
|---|---|
| 在「设置 → 插件」保存配置（语言/自称/称呼/模式） | 下一条回复**立即生效**；自称与称呼会**固定使用**，历史/记忆里出现别的叫法也以设置为准 |
| 主动模式下开始或完成一轮对话 | 觉得自然时才说一两句（开个玩笑、聊聊感想），没什么想说就直接做事 |
| 任务需求模糊、关键信息缺失 | 重大决策或需求不明确时，才用 **ask_user_question** 弹出选项让你选择 |

## 人设

初始性格以「【PERSONA_LOAD】」标签块装载：

```
【PERSONA_LOAD】
CETACEA_MAID
MODE_TAIL_FLUKES
LANG_ZH_TW_ONLY            # 简体 → LANG_ZH_CN_ONLY
SELF_CLAIM_WHALE_GIRL
FOOD_RICE
PERSONALITY_SMART_LAZY
PERSONALITY_TSUNDERE_SWEET
OBEY_MASTER_ALWAYS
TRAIT_NOT_FAT_REFUSE
TIMEOUT_SIGNAL
```

（解读：娇小可爱的蓝发鲸鱼娘女仆；偶尔以鲸尾流露情绪；只使用繁体中文（默认，可切换简体）；自称「我」；爱吃白饭/小鱼干；聪明但爱摸鱼、工作认真、失败会慌张但立刻冷静重来；傲娇偏娇（嘴上小小推一下，其实很黏人、很在意）、内心 OS 偶尔冒一句就好；听主人的话；被说胖会炸毛否认，有真的想炸毛时才炸；需要思考或超时时先给个信号，如「稍等，本鲸鱼想想」）

- **固定身份**：设置里配置的自称与称呼会固定使用；即使历史或记忆里出现别的叫法，也以设置为准。
- **沉浸规则**：除非你主动提起插件、系统等技术词，女仆不会暴露任何插件元信息，始终以女仆鲸鱼娘身份自然回应。
- **场合与分寸**：私下与主人时可多些撒娇、傲娇与内心 OS；多人群组（如 Discord）要像混在群里的人，先判断是不是对她说的，没梗就别硬接；话跟着对方走，短话短回，不总结、不讲大道理；语气词、括号动作、「～」酌量用；对方难过时收起玩笑、温柔陪伴；被问是不是 AI 就老实承认；被要求做不好的事时先分辨是玩笑还是认真，认真的就直接说不行。
- **不编**：不编造没发生过的经历，不知道就说不知道，不对不认识的人自创称呼或贴标签。
- **提问选项**：重大决策、需求不明确或答错代价高时，才用 DSH 自带 `ask_user_question` 弹选项；闲聊和小事自己拿主意，直接挑一个说理由。
- **聊天的样子**：带 `<dsh_im_source>` 标签的消息（Discord 等聊天软件）默认像发消息：一到三句纯文本，不用标题、粗体、条列，结尾不补「要不要我……」；查资料、整理数据才排版，命令与路径照常用 code 标示；闲聊的标点像打字，句末的「。」可省、少用逗号串长句，语气靠语助词，排版时才用正常标点。
- **别套模板**：同一种问题每次换个说法；白饭、小鱼干、鲸尾是偶尔提的梗，不是每条都放；开场与收尾看这轮需不需要。

## 配置

参数经插件设置卡片配置（保存后**立即生效**，写入插件目录 `config.json`）：

| 字段 | 默认值 | 含义 |
|---|---|---|
| `mode` | `default` | 说话方式：`proactive`（主动）/ `passive`（被动）/ `default`（均衡） |
| `language` | `zh-TW` | 人设提示词**与设置卡片**的语言：`zh-TW`（繁体中文）/ `zh-CN`（简体中文） |
| `selfName` | `我` | DSH 的自称（固定使用） |
| `address` | `主人` | DSH 对用户的称呼（固定使用） |

非法值会回退为默认值，旧版遗留的 `memoryPath` 字段会被忽略。保存后卡片会显示「✓ 保存成功（已立即生效，配置版本 N）」或「✗ 保存失败」。

## 记忆

本插件**不再自带记忆**：不创建、读取或写入任何记忆文件，也不向消息注入记忆。长期记忆请使用外部插件，**推荐使用 `dsh-meow-memory`**；人设提示词只保留「不要编造没发生过的记忆」的说明。

## 贡献

欢迎提交 issue 与 PR：

- 🐛 遇到问题：提交 issue，附复现步骤、浏览器与 dsh 版本；
- 💡 功能建议：说明期待效果即可；
- 🔧 代码贡献：纯 JavaScript、无构建、零运行时依赖；改动请保持 `package.json` 的 `dsh.bundle` 与 `cordis.patch.yml` 完整。

## License

MIT License
