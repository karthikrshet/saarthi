<div align="center">

<img src="assets/logo.png" width="110" alt="Saarthi" />

# Saarthi

**O cocheiro dos seus agentes de programação com IA.**

[English](README.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md) · Português (Brasil) · [Deutsch](README.de.md) · [ಕನ್ನಡ](README.kn.md) · [தமிழ்](README.ta.md)

</div>

```text
plan → test → implement → review → verify → remember → improve
```

No Mahabharata, Krishna não lutou: foi o **saarthi** (cocheiro) de Arjuna — guiou, alertou sobre os perigos e manteve a carruagem no rumo. O modelo é o guerreiro; o Saarthi é o cocheiro.

| | |
|---|---|
| Agentes | <!--count:agents-->81<!--/count--> |
| Skills | <!--count:skills-->174<!--/count--> |
| Comandos | <!--count:commands-->102<!--/count--> |
| Hooks | <!--count:hooks-->17<!--/count--> |
| Regras | <!--count:rules-->26<!--/count--> |
| Ferramentas suportadas | <!--count:harnesses-->20<!--/count--> |

- **Hooks de segurança:** bloqueiam `rm -rf /`, force-push na `main` e chaves de API gravadas em arquivos.
- **Memória:** resumos de sessão automáticos; correções repetidas viram "instincts" com nível de confiança.
- **Saarthi Shield:** verifica sua configuração de agentes contra chaves vazadas, permissões perigosas e prompt injection, com nota de A a F.
- **Controle de custos:** `saarthi budget` e `saarthi cost`.
- **Revisão entre modelos:** `/multi-review` pede uma segunda opinião ao Codex, Gemini ou Claude.

## Começo rápido

```bash
npx github:karthikrshet/saarthi setup
```

Plugin do Claude Code:

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

Documentação completa no [README em inglês](README.md). PRs para melhorar a tradução são bem-vindos.

## Licença

[MIT](LICENSE) © Karthik Rajesh Shet
