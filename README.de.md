<div align="center">

<img src="assets/logo.png" width="110" alt="Saarthi" />

# Saarthi

**Der Wagenlenker für deine KI-Coding-Agenten.**

[English](README.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · Deutsch · [ಕನ್ನಡ](README.kn.md) · [தமிழ்](README.ta.md)

</div>

```text
plan → test → implement → review → verify → remember → improve
```

Im Mahabharata kämpfte Krishna nicht selbst – er war Arjunas **Saarthi**, der Wagenlenker, der den Weg wies, vor Gefahren warnte und den Streitwagen auf Kurs hielt. Das Modell ist der Krieger, Saarthi der Wagenlenker.

| | |
|---|---|
| Agenten | <!--count:agents-->68<!--/count--> |
| Skills | <!--count:skills-->149<!--/count--> |
| Befehle | <!--count:commands-->86<!--/count--> |
| Hooks | <!--count:hooks-->13<!--/count--> |
| Regeln | <!--count:rules-->21<!--/count--> |
| Unterstützte Tools | <!--count:harnesses-->20<!--/count--> |

- **Sicherheits-Hooks:** blockieren `rm -rf /`, Force-Push auf `main` und API-Schlüssel in Dateien.
- **Gedächtnis:** automatische Sitzungszusammenfassungen; wiederholte Korrekturen werden zu „Instincts“ mit Konfidenzwert.
- **Saarthi Shield:** prüft deine Agent-Konfiguration auf geleakte Schlüssel, riskante Berechtigungen und Prompt-Injection – mit Note A–F.
- **Kostenkontrolle:** `saarthi budget` und `saarthi cost`.
- **Modellübergreifendes Review:** `/multi-review` holt eine Zweitmeinung von Codex, Gemini oder Claude.

## Schnellstart

```bash
npx saarthi-harness setup
```

Claude-Code-Plugin:

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

Vollständige Doku im [englischen README](README.md). PRs zur Verbesserung der Übersetzung sind willkommen.

## Lizenz

[MIT](LICENSE) © Karthik Rajesh Shet
