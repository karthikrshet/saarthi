<div align="center">

<img src="assets/logo.png" width="110" alt="Saarthi" />

# सारथी (Saarthi)

**आपके AI कोडिंग एजेंट्स का सारथी।**

[English](README.md) · हिन्दी · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [ಕನ್ನಡ](README.kn.md) · [தமிழ்](README.ta.md)

</div>

```text
योजना → टेस्ट → कोड → समीक्षा → सत्यापन → याद रखना → सुधार
```

महाभारत में श्रीकृष्ण ने युद्ध नहीं लड़ा — वे अर्जुन के **सारथी** थे। उन्होंने रास्ता दिखाया, खतरे से सावधान किया और रथ को सही दिशा में रखा।
मॉडल योद्धा है, Saarthi उसका सारथी।

## इसमें क्या है

| घटक | संख्या |
|---|---|
| एजेंट्स (agents) | <!--count:agents-->81<!--/count--> |
| स्किल्स (skills) | <!--count:skills-->174<!--/count--> |
| कमांड्स (commands) | <!--count:commands-->102<!--/count--> |
| हुक्स (hooks) | <!--count:hooks-->17<!--/count--> |
| नियम (rules) | <!--count:rules-->26<!--/count--> |
| समर्थित टूल्स (harnesses) | <!--count:harnesses-->20<!--/count--> |

- **सुरक्षा हुक्स:** `rm -rf /`, `main` पर force-push, फ़ाइलों में API keys लिखना — सब रोका जाता है।
- **मेमोरी:** हर सेशन का सारांश सेव होता है; बार-बार दी गई सलाह "instinct" बनकर याद रहती है।
- **Saarthi Shield:** आपके एजेंट कॉन्फ़िगरेशन में लीक हुई keys, जोखिम भरी permissions और prompt injection की जाँच।
- **लागत नियंत्रण:** `saarthi budget` और `saarthi cost` से टोकन और खर्च देखें।
- **भारत के लिए:** Razorpay/PhonePe/Stripe, UPI AutoPay, GST इनवॉइसिंग, Sarvam जैसी भारतीय भाषाओं की AI स्किल्स।

## शुरू करें

```bash
npx github:karthikrshet/saarthi setup
```

Claude Code प्लगइन:

```text
/plugin marketplace add karthikrshet/saarthi
/plugin install saarthi@saarthi
```

पूरी जानकारी के लिए [English README](README.md) देखें। अनुवाद में सुधार के लिए PR का स्वागत है।

## लाइसेंस

[MIT](LICENSE) © कार्तिक राजेश शेट
