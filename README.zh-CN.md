<div align="center">

<img src="assets/logo.png" width="110" alt="Saarthi" />

# Saarthi

**你的 AI 编程智能体的“御者”。**

[English](README.md) · [हिन्दी](README.hi.md) · 简体中文 · [日本語](README.ja.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [ಕನ್ನಡ](README.kn.md) · [தமிழ்](README.ta.md)

</div>

```text
plan → test → implement → review → verify → remember → improve
```

在《摩诃婆罗多》中，黑天（Krishna）没有亲自参战，而是做了阿周那的 **saarthi（御者）**——指引方向、提醒危险、让战车保持正轨。模型是战士，Saarthi 是御者。

| | |
|---|---|
| 智能体 | <!--count:agents-->81<!--/count--> |
| 技能 | <!--count:skills-->174<!--/count--> |
| 斜杠命令 | <!--count:commands-->102<!--/count--> |
| 钩子 | <!--count:hooks-->17<!--/count--> |
| 规则 | <!--count:rules-->26<!--/count--> |
| 支持的工具 | <!--count:harnesses-->20<!--/count--> |

- **安全钩子：** 阻止 `rm -rf /`、强制推送到 `main`、把 API 密钥写进文件。
- **记忆：** 每次会话自动保存摘要；重复的纠正会变成带置信度的 “instinct”。
- **Saarthi Shield：** 扫描智能体配置中的泄露密钥、危险权限和提示注入，给出 A–F 评级。
- **成本控制：** `saarthi budget` 和 `saarthi cost` 查看上下文与花费。
- **跨模型评审：** `/multi-review` 让 Codex、Gemini 或 Claude 给出第二意见。

## 快速开始

```bash
npx github:karthikrshet/saarthi setup
```

Claude Code 插件：

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

完整文档请见 [English README](README.md)。欢迎提交 PR 改进翻译。

## 许可证

[MIT](LICENSE) © Karthik Rajesh Shet
