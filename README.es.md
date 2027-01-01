<div align="center">

<img src="assets/logo.png" width="110" alt="Saarthi" />

# Saarthi

**El auriga de tus agentes de programación con IA.**

[English](README.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · Español · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [ಕನ್ನಡ](README.kn.md) · [தமிழ்](README.ta.md)

</div>

```text
plan → test → implement → review → verify → remember → improve
```

En el Mahabharata, Krishna no luchó: fue el **saarthi** (auriga) de Arjuna, quien guiaba, advertía del peligro y mantenía el carro en su rumbo. El modelo es el guerrero; Saarthi es el auriga.

| | |
|---|---|
| Agentes | <!--count:agents-->81<!--/count--> |
| Skills | <!--count:skills-->174<!--/count--> |
| Comandos | <!--count:commands-->102<!--/count--> |
| Hooks | <!--count:hooks-->17<!--/count--> |
| Reglas | <!--count:rules-->26<!--/count--> |
| Herramientas compatibles | <!--count:harnesses-->20<!--/count--> |

- **Hooks de seguridad:** bloquean `rm -rf /`, force-push a `main` y claves de API escritas en archivos.
- **Memoria:** resúmenes de sesión automáticos; las correcciones repetidas se vuelven "instincts" con nivel de confianza.
- **Saarthi Shield:** analiza tu configuración de agentes en busca de claves filtradas, permisos peligrosos e inyección de prompts, con nota de A a F.
- **Control de costes:** `saarthi budget` y `saarthi cost`.
- **Revisión multi-modelo:** `/multi-review` pide una segunda opinión a Codex, Gemini o Claude.

## Inicio rápido

```bash
npx github:karthikrshet/saarthi setup
```

Plugin de Claude Code:

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

Documentación completa en el [README en inglés](README.md). Se agradecen PRs para mejorar la traducción.

## Licencia

[MIT](LICENSE) © Karthik Rajesh Shet
