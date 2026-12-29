<div align="center">

<img src="assets/logo.png" width="110" alt="Saarthi" />

# Saarthi

**ನಿಮ್ಮ AI ಕೋಡಿಂಗ್ ಏಜೆಂಟ್‌ಗಳ ಸಾರಥಿ.**

[English](README.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · ಕನ್ನಡ · [தமிழ்](README.ta.md)

</div>

```text
plan → test → implement → review → verify → remember → improve
```

ಮಹಾಭಾರತದಲ್ಲಿ ಶ್ರೀಕೃಷ್ಣ ಯುದ್ಧ ಮಾಡಲಿಲ್ಲ — ಅವನು ಅರ್ಜುನನ **ಸಾರಥಿ**ಯಾಗಿ ದಾರಿ ತೋರಿಸಿದ, ಅಪಾಯದ ಬಗ್ಗೆ ಎಚ್ಚರಿಸಿದ ಮತ್ತು ರಥವನ್ನು ಸರಿಯಾದ ದಿಕ್ಕಿನಲ್ಲಿ ಇಟ್ಟ. ಮಾಡೆಲ್ ಯೋಧ, Saarthi ಅದರ ಸಾರಥಿ.

| | |
|---|---|
| ಏಜೆಂಟ್‌ಗಳು | <!--count:agents-->81<!--/count--> |
| ಸ್ಕಿಲ್‌ಗಳು | <!--count:skills-->174<!--/count--> |
| ಕಮಾಂಡ್‌ಗಳು | <!--count:commands-->102<!--/count--> |
| ಹುಕ್‌ಗಳು | <!--count:hooks-->17<!--/count--> |
| ನಿಯಮಗಳು | <!--count:rules-->26<!--/count--> |
| ಬೆಂಬಲಿತ ಟೂಲ್‌ಗಳು | <!--count:harnesses-->20<!--/count--> |

- **ಸುರಕ್ಷತಾ ಹುಕ್‌ಗಳು:** `rm -rf /`, `main` ಗೆ force-push, ಫೈಲ್‌ಗಳಲ್ಲಿ API key ಬರೆಯುವುದನ್ನು ತಡೆಯುತ್ತವೆ.
- **ನೆನಪು:** ಪ್ರತಿ ಸೆಷನ್‌ನ ಸಾರಾಂಶ ಉಳಿಯುತ್ತದೆ; ಮತ್ತೆ ಮತ್ತೆ ಕೊಟ್ಟ ತಿದ್ದುಪಡಿಗಳು "instinct" ಆಗಿ ನೆನಪಿನಲ್ಲಿರುತ್ತವೆ.
- **Saarthi Shield:** ಸೋರಿಕೆಯಾದ keys, ಅಪಾಯಕಾರಿ permissions ಮತ್ತು prompt injection ಪರಿಶೀಲಿಸಿ A–F ಗ್ರೇಡ್ ನೀಡುತ್ತದೆ.
- **ವೆಚ್ಚ ನಿಯಂತ್ರಣ:** `saarthi budget` ಮತ್ತು `saarthi cost`.
- **ಭಾರತಕ್ಕಾಗಿ:** Razorpay/PhonePe, UPI AutoPay, GST ಇನ್‌ವಾಯ್ಸ್, ಭಾರತೀಯ ಭಾಷೆಗಳ AI ಸ್ಕಿಲ್‌ಗಳು.

## ಪ್ರಾರಂಭಿಸಿ

```bash
npx github:karthikrshet/saarthi setup
```

Claude Code ಪ್ಲಗಿನ್:

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

ಸಂಪೂರ್ಣ ಮಾಹಿತಿಗಾಗಿ [English README](README.md) ನೋಡಿ. ಅನುವಾದ ಸುಧಾರಣೆಗೆ PR ಸ್ವಾಗತ.

## ಪರವಾನಗಿ

[MIT](LICENSE) © Karthik Rajesh Shet
