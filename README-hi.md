# dsh-provider-params

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness के लिए क्रॉस-वेंडर LLM पैरामीटर मैपिंग और नियतात्मक JSON रिपेयर — 11 वेंडरों में 13 कैनोनिकल फ़ील्ड मैप करता है और पूर्ण संपादन ऑडिटेबिलिटी के साथ टूटे हुए JSON टूल आउटपुट की मरम्मत करता है।**

> **विलय स्थिति**: वेंडर पैरामीटर रिपेयर लॉजिक को [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair) में विलय किया जाना निर्धारित है; यह स्टैंडअलोन रिपॉजिटरी नई सुविधाओं के लिए बंद है।

![dsh-provider-params real tool card rendered in the DeepSeek Harness Web UI](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Local read-only (R0)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **2,688** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-provider-params); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-provider-params` OpenAI, Claude, Gemini, ERNIE, Qwen, DeepSeek, Mistral, Cohere, xAI, Groq, और Azure OpenAI को कवर करने वाली 11-वेंडर × 13-कैनोनिकल-फ़ील्ड मैपिंग तालिका बनाए रखता है। यह `mapped`, `dropped`, `added`, `adjusted`, और `unknown` फ़ील्ड की स्पष्ट रिपोर्टिंग करते हुए अनुरोध पैरामीटर को स्रोत वायर नामों से लक्ष्य वायर नामों में अनुवाद करता है।

यह किसी मॉडल को कॉल किए बिना या व्यावसायिक मान गढ़े बिना टूल आउटपुट में कच्ची नई पंक्तियों, ट्रेलिंग कॉमा, कटे हुए कंटेनरों और अनुपस्थित आवश्यक फ़ील्ड को नियतात्मक रूप से ठीक करने के लिए `json_repair` भी प्रदान करता है।

## त्वरित शुरुआत

अपने DeepSeek Harness प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

पंजीकरण सत्यापित करें और बंडल किया गया नमूना चलाएँ (OpenAI → Anthropic मैपिंग + टूटे JSON की मरम्मत):

```bash
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

## मुख्य क्षमताएँ

- **क्रॉस-वेंडर पैरामीटर मैपिंग (`params_map`)**: स्रोत वायर नाम या कैनोनिकल नाम (नेस्टेड या डॉटेड Google `generationConfig` सहित) स्वीकार करता है और `mapped`, `dropped`, `added` (कोई मनगढ़ंत मान नहीं), `adjusted` (केवल प्रलेखित क्लैंप, जैसे ERNIE और Anthropic `temperature`), और `unknown` आउटपुट करता है।
- **13-पंक्ति सिमैंटिक डिफ़ (`params_compare`)**: किसी भी दो वेंडरों की सभी 13 फ़ील्ड में `same`, `renamed`, `removed`, `added`, या `absent` के रूप में तुलना करता है।
- **वेंडर कैटलॉग (`params_vendors`)**: समर्थन फ़्लैग, आवश्यक फ़्लैग, सीमा और नोट्स के साथ सभी 11 वेंडरों और उनके 13 फ़ील्ड को सूचीबद्ध करता है।
- **नियतात्मक 4-रणनीति JSON रिपेयर (`json_repair`)**: वैकल्पिक सबसेट JSON Schema सत्यापन और पूर्ण `actions` ऑडिट लॉग के साथ निश्चित क्रम (`1`–`64` सीमित चरण) में `escapeRepair`, `trailingComma`, `truncationClosure`, और `fieldCompletion` चलाता है।
- **शुद्ध इन-मेमोरी केवल-पठन (`R0`)**: शून्य नेटवर्क कॉल, शून्य फ़ाइल लेखन और शून्य LLM कॉल।

## यह कैसे काम करता है

![dsh-provider-params mapping and JSON repair flow](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **मैपिंग गेट्स**: उपनाम टकराव (`E_PARAMS_CONFLICT`) की जाँच करता है, लक्ष्य वायर नाम हल करता है (असमर्थित होने पर `dropped`), प्रलेखित सीमा क्लैंप (`adjusted`) लागू करता है, और अनुपस्थित लक्ष्य-आवश्यक कुंजियों को `added` में सूचीबद्ध करता है।
2. **सीमित JSON रिपेयर लूप**: Markdown फ़ेंस हटाता है, पार्स करता है, और विफलता पर `max_steps` (`8` डिफ़ॉल्ट) तक नियतात्मक टेक्स्ट/संरचनात्मक सुधार चलाता है जिसके बाद वैकल्पिक सबसेट स्कीमा सत्यापन होता है।
3. **ऑडिट योग्य परिणाम**: डिस्क को छुए बिना हर मैपिंग निर्णय और रिपेयर संपादन को इनलाइन लौटाता है।

![dsh-provider-params real test output](docs/assets/quickstart.png)

## कमांड, टूल और UI

`dsh-provider-params` चार केवल-पठन (`R0`) एजेंट टूल पंजीकृत करता है:

| टूल | जोखिम | उद्देश्य |
| --- | --- | --- |
| `params_map` | R0 | दो वेंडरों के बीच अनुरोध पैरामीटर ऑब्जेक्ट मैप करें (`mapped`/`dropped`/`added`/`adjusted`/`unknown`) |
| `params_compare` | R0 | दो वेंडरों के बीच 13 कैनोनिकल फ़ील्ड की तुलना करें |
| `params_vendors` | R0 | सभी 11 वेंडरों और फ़ील्ड परिभाषाओं को सूचीबद्ध करें |
| `json_repair` | R0 | पूर्ण एक्शन लॉग और प्लेसहोल्डर के साथ विकृत JSON को नियतात्मक रूप से सुधारें |

सभी 10 पैरामीटर और रणनीति नियम [docs/configuration.md](docs/configuration.md) में प्रलेखित हैं।

## कॉन्फ़िगरेशन

किसी Schemastery प्लगइन कॉन्फ़िगरेशन कुंजी की आवश्यकता नहीं है; `cordis.patch.yml` एक पंक्ति जोड़ता है और सभी विकल्प प्रति टूल कॉल पास किए जाते हैं। [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **शुद्ध इन-मेमोरी (`R0`)**: शून्य डिस्क I/O, शून्य नेटवर्क एक्सेस और शून्य मॉडल कॉल।
- **कोई मनगढ़ंत मान नहीं**: अनुपस्थित लक्ष्य-आवश्यक कुंजियाँ (जैसे Anthropic `max_tokens`) बिना किसी गढ़े हुए मान के `added` में रिपोर्ट की जाती हैं; `fieldCompletion` केवल मौजूदा ऑब्जेक्ट पर `null` प्लेसहोल्डर लिखता है।
- **सबसेट JSON Schema गार्ड**: केवल `{` या `[` रूट (`E_JSON_NOT_CONTAINER`) स्वीकार करता है और असमर्थित स्कीमा कीवर्ड (`E_JSON_SCHEMA_UNSUPPORTED`) को अस्वीकार करता है।
- **विलय स्थिति**: चूँकि लॉजिक `dsh-param-repair` में समेकित हो रहा है, यह स्टैंडअलोन रिपॉजिटरी नई सुविधाओं के लिए बंद है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **रनटाइम निर्भरताएँ**: शून्य

## एक्सटेंशन और उन्नत उपयोग

- **सख्त पैरामीटर ऑडिटिंग**: `params_map` को `strict: true` पास करें ताकि अपरिचित कुंजियाँ `E_PARAMS_UNKNOWN_PARAM` के साथ विफल हों।
- **समस्या निवारण और गेट्स**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md) देखें या सभी 36 परीक्षणों और `ACCEPTANCE.csv` को सत्यापित करने के लिए स्थानीय रूप से `pnpm run check` चलाएँ।

## अक्सर पूछे जाने वाले प्रश्न

**क्या `params_map` सीधे वेंडर API को कॉल करता है?**
नहीं। यह केवल ऑफ़लाइन इन-मेमोरी पैरामीटर मैपिंग और JSON रिपेयर करता है।

**केवल ERNIE और Anthropic के `temperature` मान ही क्यों क्लैंप किए जाते हैं?**
क्लैंपिंग सख्ती से वहीं लागू की जाती है जहाँ वेंडर दस्तावेज़ीकरण कठोर सीमाएँ निर्दिष्ट करता है (ERNIE के लिए `0.01..1`, Anthropic के लिए `0..1`) ताकि अप्रतिबंधित मान चुपचाप न बदलें।

**क्या नए प्रोजेक्ट्स को `dsh-provider-params` या `dsh-param-repair` अपनाना चाहिए?**
नए प्रोजेक्ट्स को [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair) का उपयोग करना चाहिए, जिसमें यह स्टैंडअलोन पैकेज समेकित किया जा रहा है।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-provider-params` PerryLink DeepSeek Harness प्लगइन परिवार का हिस्सा है और `dsh-param-repair` में विलय हो रहा है। पूर्ण PerryLink प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```bash
pnpm install --frozen-lockfile
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
