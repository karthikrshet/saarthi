<div align="center">

<img src="assets/logo.png" width="110" alt="Saarthi" />

# Saarthi

**AI コーディングエージェントのための「御者」。**

[English](README.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · 日本語 · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [ಕನ್ನಡ](README.kn.md) · [தமிழ்](README.ta.md)

</div>

```text
plan → test → implement → review → verify → remember → improve
```

マハーバーラタで、クリシュナは自ら戦わず、アルジュナの **saarthi（御者）** として道を示し、危険を告げ、戦車を正しい進路に保ちました。モデルが戦士、Saarthi が御者です。

| | |
|---|---|
| エージェント | <!--count:agents-->81<!--/count--> |
| スキル | <!--count:skills-->174<!--/count--> |
| スラッシュコマンド | <!--count:commands-->102<!--/count--> |
| フック | <!--count:hooks-->17<!--/count--> |
| ルール | <!--count:rules-->26<!--/count--> |
| 対応ツール | <!--count:harnesses-->20<!--/count--> |

- **安全フック：** `rm -rf /`、`main` への force-push、ファイルへの API キー書き込みをブロック。
- **メモリ：** セッション要約を自動保存し、繰り返された指摘は信頼度付きの「instinct」になります。
- **Saarthi Shield：** エージェント設定の漏えいキー、危険な権限、プロンプトインジェクションを検査し A–F で評価。
- **コスト管理：** `saarthi budget` と `saarthi cost` でコンテキストと費用を可視化。
- **クロスモデルレビュー：** `/multi-review` で Codex・Gemini・Claude にセカンドオピニオンを依頼。

## はじめに

```bash
npx github:karthikrshet/saarthi setup
```

Claude Code プラグイン：

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

詳細は [English README](README.md) をご覧ください。翻訳の改善 PR を歓迎します。

## ライセンス

[MIT](LICENSE) © Karthik Rajesh Shet
