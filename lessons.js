// Lesson data. who: "client" = US/UK client line, "you" = freelancer line (the user practises these).
// ur = Urdu meaning, say = simple Urdu-script pronunciation hint.
const LESSONS = [
  {
    id: "hello",
    title: "پہلی ملاقات: ہیلو",
    en: "First hello",
    lines: [
      { who: "client", en: "Hi, can you hear me?", ur: "ہیلو، کیا آپ مجھے سن سکتے ہیں؟", say: "ہائے، کین یو ہیئر می؟" },
      { who: "you", en: "Yes, I can hear you clearly.", ur: "جی، میں آپ کو صاف سن رہا ہوں۔", say: "یس، آئی کین ہیئر یو کلیئرلی" },
      { who: "client", en: "Great. How are you today?", ur: "بہت اچھا۔ آج آپ کیسے ہیں؟", say: "گریٹ۔ ہاؤ آر یو ٹوڈے؟" },
      { who: "you", en: "I am fine, thank you. How are you?", ur: "میں ٹھیک ہوں، شکریہ۔ آپ کیسے ہیں؟", say: "آئی ایم فائن، تھینک یو۔ ہاؤ آر یو؟" },
      { who: "client", en: "I'm good, thanks.", ur: "میں ٹھیک ہوں، شکریہ۔", say: "آئم گُڈ، تھینکس" },
      { who: "you", en: "Thank you for this opportunity.", ur: "اس موقع کے لیے آپ کا شکریہ۔", say: "تھینک یو فار دِس آپرچونٹی" },
      { who: "you", en: "My English is slow, so please speak slowly.", ur: "میری انگریزی آہستہ ہے، اس لیے مہربانی کر کے آہستہ بولیں۔", say: "مائی انگلش اِز سلو، سو پلیز اسپیک سلولی" },
      { who: "client", en: "No problem at all.", ur: "بالکل کوئی مسئلہ نہیں۔", say: "نو پرابلم ایٹ آل" }
    ]
  },
  {
    id: "task",
    title: "کام سمجھنا",
    en: "Understanding the task",
    lines: [
      { who: "client", en: "I need an automation for my leads.", ur: "مجھے اپنے لیڈز کے لیے ایک آٹومیشن چاہیے۔", say: "آئی نیڈ این آٹومیشن فار مائی لیڈز" },
      { who: "you", en: "Sure. Can you tell me more about your process?", ur: "ضرور۔ کیا آپ اپنے طریقۂ کار کے بارے میں مزید بتا سکتے ہیں؟", say: "شیور۔ کین یو ٹیل می مور اباؤٹ یور پراسیس؟" },
      { who: "client", en: "Leads come from a form on my website.", ur: "لیڈز میری ویب سائٹ کے ایک فارم سے آتی ہیں۔", say: "لیڈز کم فرام اے فارم آن مائی ویب سائٹ" },
      { who: "you", en: "Where do you want to save the leads?", ur: "آپ لیڈز کو کہاں محفوظ کرنا چاہتے ہیں؟", say: "ویئر ڈو یو وانٹ ٹو سیو دی لیڈز؟" },
      { who: "client", en: "In my CRM, and send me an email.", ur: "میرے CRM میں، اور مجھے ایک ای میل بھیج دیں۔", say: "اِن مائی سی آر ایم، اینڈ سینڈ می این ای میل" },
      { who: "you", en: "Let me repeat to make sure I understand.", ur: "میں دہرا دیتا ہوں تاکہ یقین ہو جائے کہ میں سمجھ گیا۔", say: "لیٹ می رپیٹ ٹو میک شیور آئی انڈرسٹینڈ" },
      { who: "you", en: "A new lead goes to your CRM, and you get an email.", ur: "نئی لیڈ آپ کے CRM میں جاتی ہے، اور آپ کو ای میل ملتی ہے۔", say: "اے نیو لیڈ گوز ٹو یور سی آر ایم، اینڈ یو گیٹ این ای میل" },
      { who: "client", en: "Yes, exactly.", ur: "جی، بالکل ٹھیک۔", say: "یس، ایگزیکٹلی" }
    ]
  },
  {
    id: "questions",
    title: "سوال پوچھنا",
    en: "Asking questions",
    lines: [
      { who: "you", en: "I have a few questions, if that is okay.", ur: "اگر ٹھیک ہو تو میرے چند سوال ہیں۔", say: "آئی ہیو اے فیو کویسچنز، اِف دیٹ اِز اوکے" },
      { who: "client", en: "Of course, go ahead.", ur: "ضرور، پوچھیں۔", say: "آف کورس، گو اَہیڈ" },
      { who: "you", en: "Which tools are you using right now?", ur: "آپ ابھی کون سے ٹولز استعمال کر رہے ہیں؟", say: "وِچ ٹولز آر یو یوزنگ رائٹ ناؤ؟" },
      { who: "client", en: "We use HubSpot and Gmail.", ur: "ہم HubSpot اور Gmail استعمال کرتے ہیں۔", say: "وی یوز ہب اسپاٹ اینڈ جی میل" },
      { who: "you", en: "Can you give me access to a test account?", ur: "کیا آپ مجھے ایک ٹیسٹ اکاؤنٹ کی رسائی دے سکتے ہیں؟", say: "کین یو گیو می ایکسیس ٹو اے ٹیسٹ اکاؤنٹ؟" },
      { who: "you", en: "When do you need this finished?", ur: "آپ کو یہ کب تک مکمل چاہیے؟", say: "وین ڈو یو نیڈ دِس فِنشڈ؟" },
      { who: "client", en: "By the end of next week.", ur: "اگلے ہفتے کے آخر تک۔", say: "بائی دی اینڈ آف نیکسٹ ویک" },
      { who: "you", en: "Sorry, could you say that again, please?", ur: "معاف کیجیے، کیا آپ دوبارہ کہہ سکتے ہیں؟", say: "ساری، کُڈ یو سے دیٹ اَگین، پلیز؟" }
    ]
  },
  {
    id: "price",
    title: "قیمت بتانا",
    en: "Giving a price",
    lines: [
      { who: "client", en: "How much will this cost?", ur: "اس پر کتنا خرچ آئے گا؟", say: "ہاؤ مچ وِل دِس کاسٹ؟" },
      { who: "you", en: "For this project, my price is three hundred dollars.", ur: "اس پروجیکٹ کے لیے میری قیمت تین سو ڈالر ہے۔", say: "فار دِس پراجیکٹ، مائی پرائس اِز تھری ہنڈرڈ ڈالرز" },
      { who: "you", en: "This includes setup, testing and one week of support.", ur: "اس میں سیٹ اپ، ٹیسٹنگ اور ایک ہفتے کی سپورٹ شامل ہے۔", say: "دِس اِنکلوڈز سیٹ اپ، ٹیسٹنگ اینڈ وَن ویک آف سپورٹ" },
      { who: "client", en: "Can you do it for less?", ur: "کیا آپ یہ کم میں کر سکتے ہیں؟", say: "کین یو ڈو اِٹ فار لیس؟" },
      { who: "you", en: "I can remove one feature to lower the price.", ur: "قیمت کم کرنے کے لیے میں ایک فیچر نکال سکتا ہوں۔", say: "آئی کین ریموو وَن فیچر ٹو لوئر دی پرائس" },
      { who: "you", en: "I will finish it in five days.", ur: "میں اسے پانچ دن میں مکمل کر دوں گا۔", say: "آئی وِل فِنش اِٹ اِن فائیو ڈیز" },
      { who: "client", en: "Okay, that sounds fair.", ur: "ٹھیک ہے، یہ مناسب لگتا ہے۔", say: "اوکے، دیٹ ساؤنڈز فیئر" }
    ]
  },
  {
    id: "demo",
    title: "اسکرین شیئر پر ڈیمو",
    en: "Demo on screen share",
    lines: [
      { who: "you", en: "Let me share my screen.", ur: "میں اپنی اسکرین شیئر کرتا ہوں۔", say: "لیٹ می شیئر مائی اسکرین" },
      { who: "you", en: "Can you see my screen now?", ur: "کیا اب آپ کو میری اسکرین نظر آ رہی ہے؟", say: "کین یو سی مائی اسکرین ناؤ؟" },
      { who: "client", en: "Yes, I can see it.", ur: "جی، مجھے نظر آ رہی ہے۔", say: "یس، آئی کین سی اِٹ" },
      { who: "you", en: "Here, a new lead fills the form.", ur: "یہاں، ایک نئی لیڈ فارم بھرتی ہے۔", say: "ہیئر، اے نیو لیڈ فِلز دی فارم" },
      { who: "you", en: "Now the workflow starts automatically.", ur: "اب ورک فلو خود بخود شروع ہو جاتا ہے۔", say: "ناؤ دی ورک فلو اسٹارٹس آٹومیٹکلی" },
      { who: "you", en: "As you can see, the lead is in your CRM.", ur: "جیسا کہ آپ دیکھ سکتے ہیں، لیڈ آپ کے CRM میں آ گئی ہے۔", say: "ایز یو کین سی، دی لیڈ اِز اِن یور سی آر ایم" },
      { who: "client", en: "Wow, that was fast.", ur: "واہ، یہ تو بہت تیز تھا۔", say: "واؤ، دیٹ واز فاسٹ" },
      { who: "you", en: "Do you have any questions so far?", ur: "کیا اب تک آپ کا کوئی سوال ہے؟", say: "ڈو یو ہیو اینی کویسچنز سو فار؟" }
    ]
  },
  {
    id: "update",
    title: "کام کی رپورٹ دینا",
    en: "Progress update",
    lines: [
      { who: "client", en: "How is the project going?", ur: "پروجیکٹ کیسا چل رہا ہے؟", say: "ہاؤ اِز دی پراجیکٹ گوئنگ؟" },
      { who: "you", en: "It is going well.", ur: "اچھا چل رہا ہے۔", say: "اِٹ اِز گوئنگ ویل" },
      { who: "you", en: "I have finished the first part.", ur: "میں نے پہلا حصہ مکمل کر لیا ہے۔", say: "آئی ہیو فِنشڈ دی فرسٹ پارٹ" },
      { who: "you", en: "Today I am working on the email step.", ur: "آج میں ای میل والے مرحلے پر کام کر رہا ہوں۔", say: "ٹوڈے آئی ایم ورکنگ آن دی ای میل اسٹیپ" },
      { who: "you", en: "I will send you a video tomorrow.", ur: "میں کل آپ کو ایک ویڈیو بھیجوں گا۔", say: "آئی وِل سینڈ یو اے ویڈیو ٹومارو" },
      { who: "client", en: "Perfect, thank you.", ur: "بہترین، شکریہ۔", say: "پرفیکٹ، تھینک یو" }
    ]
  },
  {
    id: "delay",
    title: "تاخیر کی بات",
    en: "Handling a delay",
    lines: [
      { who: "you", en: "I need to tell you something.", ur: "مجھے آپ کو ایک بات بتانی ہے۔", say: "آئی نیڈ ٹو ٹیل یو سمتھنگ" },
      { who: "you", en: "I found a problem with the API.", ur: "مجھے API میں ایک مسئلہ ملا ہے۔", say: "آئی فاؤنڈ اے پرابلم وِد دی اے پی آئی" },
      { who: "you", en: "I need one more day to fix it.", ur: "اسے ٹھیک کرنے کے لیے مجھے ایک دن اور چاہیے۔", say: "آئی نیڈ وَن مور ڈے ٹو فِکس اِٹ" },
      { who: "client", en: "Okay. Will it be ready on Friday?", ur: "ٹھیک ہے۔ کیا یہ جمعہ تک تیار ہو جائے گا؟", say: "اوکے۔ وِل اِٹ بی ریڈی آن فرائیڈے؟" },
      { who: "you", en: "Yes, it will be ready on Friday.", ur: "جی، یہ جمعہ تک تیار ہو جائے گا۔", say: "یس، اِٹ وِل بی ریڈی آن فرائیڈے" },
      { who: "you", en: "Sorry for the delay, and thank you for your patience.", ur: "تاخیر کے لیے معذرت، اور آپ کے صبر کا شکریہ۔", say: "ساری فار دی ڈیلے، اینڈ تھینک یو فار یور پیشنس" }
    ]
  },
  {
    id: "end",
    title: "کال ختم کرنا",
    en: "Ending the call",
    lines: [
      { who: "you", en: "So, the next step is to start the work.", ur: "تو، اگلا قدم کام شروع کرنا ہے۔", say: "سو، دی نیکسٹ اسٹیپ اِز ٹو اسٹارٹ دی ورک" },
      { who: "you", en: "I will send you a summary in the chat.", ur: "میں آپ کو چیٹ میں ایک خلاصہ بھیج دوں گا۔", say: "آئی وِل سینڈ یو اے سمری اِن دی چیٹ" },
      { who: "client", en: "Sounds good.", ur: "ٹھیک لگتا ہے۔", say: "ساؤنڈز گُڈ" },
      { who: "you", en: "Thank you for your time.", ur: "آپ کے وقت کا شکریہ۔", say: "تھینک یو فار یور ٹائم" },
      { who: "client", en: "Thank you too. Talk soon.", ur: "آپ کا بھی شکریہ۔ جلد بات ہوگی۔", say: "تھینک یو ٹو۔ ٹاک سون" },
      { who: "you", en: "Have a great day. Bye.", ur: "آپ کا دن اچھا گزرے۔ خدا حافظ۔", say: "ہیو اے گریٹ ڈے۔ بائے" }
    ]
  }
];
