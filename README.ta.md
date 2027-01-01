<div align="center">

<img src="assets/logo.png" width="110" alt="Saarthi" />

# Saarthi

**உங்கள் AI கோடிங் ஏஜென்ட்களின் சாரதி.**

[English](README.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [ಕನ್ನಡ](README.kn.md) · தமிழ்

</div>

```text
plan → test → implement → review → verify → remember → improve
```

மகாபாரதத்தில் கிருஷ்ணர் போரிடவில்லை — அர்ஜுனனின் **சாரதியாக** வழிகாட்டினார், ஆபத்தை எச்சரித்தார், தேரைச் சரியான பாதையில் வைத்தார். மாடல் போர்வீரன்; Saarthi அதன் சாரதி.

| | |
|---|---|
| ஏஜென்ட்கள் | <!--count:agents-->81<!--/count--> |
| ஸ்கில்கள் | <!--count:skills-->174<!--/count--> |
| கட்டளைகள் | <!--count:commands-->102<!--/count--> |
| ஹூக்குகள் | <!--count:hooks-->17<!--/count--> |
| விதிகள் | <!--count:rules-->26<!--/count--> |
| ஆதரிக்கப்படும் கருவிகள் | <!--count:harnesses-->20<!--/count--> |

- **பாதுகாப்பு ஹூக்குகள்:** `rm -rf /`, `main`-க்கு force-push, கோப்புகளில் API key எழுதுதல் ஆகியவற்றைத் தடுக்கின்றன.
- **நினைவகம்:** ஒவ்வொரு அமர்வின் சுருக்கமும் சேமிக்கப்படும்; மீண்டும் மீண்டும் தரும் திருத்தங்கள் "instinct" ஆக நினைவில் இருக்கும்.
- **Saarthi Shield:** கசிந்த keys, ஆபத்தான அனுமதிகள், prompt injection ஆகியவற்றைச் சோதித்து A–F மதிப்பீடு தரும்.
- **செலவுக் கட்டுப்பாடு:** `saarthi budget` மற்றும் `saarthi cost`.
- **இந்தியாவுக்காக:** Razorpay/PhonePe, UPI AutoPay, GST விலைப்பட்டியல், இந்திய மொழி AI ஸ்கில்கள்.

## தொடங்குங்கள்

```bash
npx github:karthikrshet/saarthi setup
```

Claude Code பிளகின்:

```text
/plugin install saarthi --marketplace karthikrshet/saarthi
```

முழு விவரங்களுக்கு [English README](README.md) பார்க்கவும். மொழிபெயர்ப்பை மேம்படுத்த PR வரவேற்கப்படுகிறது.

## உரிமம்

[MIT](LICENSE) © Karthik Rajesh Shet
