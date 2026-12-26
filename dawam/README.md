# جوائز الدوام ٢٠٢٦ — Office Awards 2026

الموقع: https://sakawawai.github.io/sakawawai/dawam/

## تفعيل البيع (دقيقة واحدة)
1. افتح `dawam/js/config.js` (فرع `gh-pages`) واكبس أيقونة القلم.
2. حط رابط الدفع في `payUrl`، مثلاً `https://paypal.me/USERNAME/1USD`.
3. اكبس Commit. بعد دقيقة تقريباً بيطلع زر «حزمة الحفلة» بسعر دولار.

## التعديل
- الألقاب: `dawam/js/awards.js` ثم `node tools/build.mjs`.
- صفحات HTML مولّدة من `tools/build.mjs`.

## الخطوط والمكتبات
Cairo و Lalezar (رخصة SIL OFL 1.1) — qrcode-generator © Kazuhiko Arase (MIT).
