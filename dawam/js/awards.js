// الألقاب. الصيغة {مذكر|مؤنث}. كل الألقاب عن عادات الشغل فقط: لا شكل ولا جنس ولا أصل ولا دين.
(function (root) {
  var AR = [
    // id, emoji, cat, title, desc
    ['meet-email', '🗓️', 'meet', 'بطل{|ة} الاجتماع اللي كان ممكن يكون إيميل', 'حضر{|ت} كل الاجتماعات بشجاعة، {وما زال يسأل|وما زالت تسأل}: «طيب شو المطلوب مني؟»'],
    ['mute', '🔇', 'meet', 'صاحب{|ة} أطول خطبة على الميوت', 'تكلّم{|ت} ثلاث دقائق كاملة بإبداع، ولا أحد سمع كلمة واحدة.'],
    ['share-screen', '🖥️', 'meet', 'سفير{|ة} «شايفين الشاشة؟»', 'سأل{|ت} السؤال ١٤٠٠ مرة هذا العام، والجواب كان دائمًا: لأ.'],
    ['five-min', '⏱️', 'meet', 'وزير{|ة} «بس خمس دقايق»', 'حوّل{|ت} الخمس دقائق إلى ساعة ونص بمهارة لا يمكن تدريسها.'],
    ['camera', '📷', 'meet', 'الكاميرا المعطلة أبديًا', 'سنة كاملة والكاميرا «خربانة». نحن نصدّقك، تقريبًا.'],
    ['reply-all', '📧', 'mail', 'قنّاص{|ة} «الرد على الجميع»', 'ردّ{|ت} على ٣٠٠ شخص بكلمة واحدة: «تم».'],
    ['seen', '👀', 'mail', 'أسطورة «شفتها وما رديت»', 'علامتان زرقاوان وصمت مهيب. الانتظار جزء من التجربة.'],
    ['voice', '🎙️', 'mail', 'إذاعة الرسائل الصوتية', 'أرسل{|ت} بودكاست من سبع دقائق للسؤال عن كلمة سر الواي فاي.'],
    ['as-discussed', '📎', 'mail', 'عميد{|ة} «حسب ما تم الاتفاق»', '{يملك|تملك} أرشيفًا لكل وعد قلته، ومعه التاريخ والساعة.'],
    ['attach', '🗂️', 'mail', 'مكتشف{|ة} المرفق المنسي', '«مرفق لكم الملف»… ولا يوجد ملف. ثم إيميل ثانٍ: «عذرًا، المرفق هنا».'],
    ['gm', '🌷', 'mail', 'راعي{|ة} «صباح الخير» في القروب', 'لم {يفوّت|تفوّت} صباحًا واحدًا، مع وردة، حتى يوم الإجازة.'],
    ['coffee', '☕', 'food', 'حارس{|ة} ماكينة القهوة', 'القهوة تعرفه{|ا} بالاسم، والإنتاجية تبدأ بعد الكوب الرابع.'],
    ['snack', '🍪', 'food', 'رادار السناكات', '{يشمّ|تشمّ} علبة المعمول من الطابق الثالث خلال ثوانٍ.'],
    ['lunch', '🍱', 'food', 'خبير{|ة} «شو نطلب غدا؟»', '{يفتح|تفتح} النقاش الساعة ١٠ صباحًا {ويغلقه|وتغلقه} الساعة ٣ العصر.'],
    ['cake', '🎂', 'food', 'أول {الواصلين|الواصلات} للكيك', 'لا {يعرف|تعرف} من صاحب العيد ميلاد، {لكنه|لكنها} هنا من البداية.'],
    ['restart', '🔌', 'tech', 'عالِم{|ة} «طفّيه وشغّله»', 'حلّ{|ت} ٩٠٪ من مشاكل الشركة بزر واحد وثقة عالية.'],
    ['works', '💻', 'tech', 'صاحب{|ة} «عندي شغّال»', 'الكود يعمل على جهازه{|ا} فقط. الجهاز الآن مرشح للتكريم أيضًا.'],
    ['tabs', '🧭', 'tech', 'ملك{|ة} التبويبات المفتوحة', '١٤٧ تبويب مفتوح، وكلها «مهمة»، والمروحة تطلب النجدة.'],
    ['friday', '🚀', 'tech', 'مغامر{|ة} نشر التحديث الخميس العصر', 'ضغط{|ت} الزر {ومشى|ومشت}. نحن ما زلنا هنا.'],
    ['password', '🔑', 'tech', 'ناسي{|ة} كلمة السر الرسمي{|ة}', 'أعاد{|ت} تعيينها كل يوم أحد بانتظام يستحق الاحترام.'],
    ['ticket', '🎫', 'tech', 'منقذ{|ة} التذاكر المستعجلة', 'كل التذاكر «عاجل جدًا»، وأنت{|ِ} الوحيد{|ة} اللي {يصدّق|تصدّق} {ويشتغل|وتشتغل}.'],
    ['printer', '🖨️', 'tech', 'مروّض{|ة} الطابعة', 'الوحيد{|ة} {الذي|التي} تطيعه{|ا} الطابعة. لا نعرف السر ولا نريد إغضابه{|ا}.'],
    ['deal', '🤝', 'sales', 'صاحب{|ة} «الصفقة شبه مقفولة»', 'مقفولة بنسبة ٩٩٪ منذ شهر آذار.'],
    ['crm', '📊', 'sales', 'مُحدّث{|ة} النظام ليلة المراجعة', 'أدخل{|ت} بيانات سنة كاملة في ليلة واحدة. معجزة إدارية.'],
    ['discount', '🏷️', 'sales', 'سلطان{|ة} الخصومات', '{أعطى|أعطت} خصمًا قبل أن يطلبه العميل، وشكره{|ا} العميل وبكى المحاسب.'],
    ['excel', '📈', 'sales', 'ساحر{|ة} الإكسل', '{يحلّ|تحلّ} أزمة الشركة بمعادلة لا يفهمها أحد، ولا حتى {هو|هي}.'],
    ['manager', '🧠', 'mgmt', 'صاحب{|ة} «خلينا نعمل ورشة عمل»', 'لكل مشكلة ورشة، ولكل ورشة ورشة متابعة.'],
    ['urgent', '🔥', 'mgmt', 'مولّد{|ة} «ضروري اليوم»', 'طلب{|ت} التقرير «ضروري اليوم»، {وفتحه|وفتحته} بعد ثلاثة أسابيع.'],
    ['late', '🏃', 'day', 'بطل{|ة} «الطريق كان زحمة»', 'الزحمة تختاره{|ا} شخصيًا كل صباح.'],
    ['out', '🚪', 'day', 'أسرع{|} خروج آخر الدوام', 'تمام الساعة الخامسة: كرسي فارغ وما زال يدور.'],
    ['ac', '❄️', 'day', 'قائد{|ة} حرب المكيّف', 'الريموت تحت حمايته{|ا}، والمفاوضات مستمرة.'],
    ['charger', '🔋', 'day', 'مستعير{|ة} الشواحن الأكبر', 'استعار{|ت} ١٢ شاحنًا هذا العام. عاد منها صفر.'],
    ['mood', '🌞', 'day', 'بطارية الفريق', '{يرفع|ترفع} المزاج حتى يوم الأحد. هذا لقب حقيقي ومستحق.'],
    ['fixer', '🦸', 'day', 'منقذ{|ة} اللحظة الأخيرة', 'عندما ينهار كل شيء قبل التسليم بساعة، نعرف بمن نتصل.']
  ];
  var EN = [
    ['meet-email', '🗓️', 'meet', 'This Meeting Could Have Been an Email', 'Attended every single one. Still asking what the action item was.'],
    ['mute', '🔇', 'meet', 'Best Speech Delivered on Mute', 'Three passionate minutes. Zero audible words.'],
    ['share-screen', '🖥️', 'meet', 'Ambassador of "Can You See My Screen?"', 'Asked 1,400 times this year. The answer was always no.'],
    ['five-min', '⏱️', 'meet', 'Minister of "Just Five Minutes"', 'Turns five minutes into ninety with a skill that cannot be taught.'],
    ['camera', '📷', 'meet', 'Permanently Broken Camera', 'A full year of "my camera is not working". We believe you. Mostly.'],
    ['reply-all', '📧', 'mail', 'Reply-All Champion', 'Sent "Thanks!" to 300 people. Twice.'],
    ['seen', '👀', 'mail', 'Read, Never Replied', 'Two blue ticks and a majestic silence.'],
    ['voice', '🎙️', 'mail', 'Voice Note Podcaster', 'Recorded a seven-minute episode to ask for the Wi-Fi password.'],
    ['as-discussed', '📎', 'mail', 'Keeper of "As Per My Last Email"', 'Has receipts for everything you ever promised, with timestamps.'],
    ['attach', '🗂️', 'mail', 'The Forgotten Attachment', '"Please find attached." There was nothing attached.'],
    ['coffee', '☕', 'food', 'Guardian of the Coffee Machine', 'The machine knows them by name. Work begins after cup four.'],
    ['snack', '🍪', 'food', 'Human Snack Radar', 'Can detect an opened box of cookies from three floors away.'],
    ['lunch', '🍱', 'food', 'Director of "What Are We Ordering?"', 'Opens the debate at 10 a.m. and closes it at 3 p.m.'],
    ['cake', '🎂', 'food', 'First to the Birthday Cake', 'No idea whose birthday it is. Present from the start.'],
    ['restart', '🔌', 'tech', 'Doctor of "Turn It Off and On"', 'Solved 90% of company problems with one button and great confidence.'],
    ['works', '💻', 'tech', '"Works on My Machine"', 'It only works there. The machine is also nominated.'],
    ['tabs', '🧭', 'tech', 'Collector of Open Tabs', '147 tabs, all "important". The laptop fan is asking for help.'],
    ['friday', '🚀', 'tech', 'Friday Afternoon Deployer', 'Pressed the button and went home. We are still here.'],
    ['password', '🔑', 'tech', 'Official Password Forgetter', 'Resets it every Monday with admirable consistency.'],
    ['printer', '🖨️', 'tech', 'The Printer Whisperer', 'The only human the printer obeys. We do not ask how.'],
    ['deal', '🤝', 'sales', '"The Deal Is Basically Closed"', '99% closed since March.'],
    ['crm', '📊', 'sales', 'Night-Before-Review CRM Hero', 'Entered a full year of data in one evening. A miracle.'],
    ['excel', '📈', 'sales', 'Spreadsheet Wizard', 'Saves the company with a formula nobody understands, including them.'],
    ['manager', '🧠', 'mgmt', '"Let\'s Workshop That"', 'Every problem gets a workshop. Every workshop gets a follow-up.'],
    ['urgent', '🔥', 'mgmt', 'Generator of "I Need This Today"', 'Needed the report today. Opened it three weeks later.'],
    ['late', '🏃', 'day', 'Traffic Was Terrible', 'Traffic personally chooses them every morning.'],
    ['out', '🚪', 'day', 'Fastest Exit at 5 PM', 'Five o\'clock sharp: an empty chair, still spinning.'],
    ['charger', '🔋', 'day', 'Charger Borrower of the Year', 'Borrowed 12 chargers. Returned: zero.'],
    ['mood', '🌞', 'day', 'The Team Battery', 'Lifts the mood even on Mondays. A real and deserved award.'],
    ['fixer', '🦸', 'day', 'Last-Minute Lifesaver', 'When everything breaks an hour before the deadline, we know who to call.']
  ];
  function toObj(r) { return { id: r[0], emoji: r[1], cat: r[2], title: r[3], desc: r[4] }; }
  function gender(text, female) {
    return text.replace(/\{([^{}|]*)\|([^{}]*)\}/g, function (_, m, f) { return female ? f : m; });
  }
  var api = { ar: AR.map(toObj), en: EN.map(toObj), gender: gender };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AWARDS = api;
})(typeof window !== 'undefined' ? window : globalThis);
