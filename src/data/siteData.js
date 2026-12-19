export const FIRM = {
  name: "עו״ד דוד בניטה",
  fullName: "משרד עו״ד דוד בניטה",
  tagline: "משרד עורכי דין • דיני נזיקין וביטוח",
  address: "הרב קוק 19, ירושלים",
  phoneDisplay: "050-624-7777",
  phoneHref: "tel:+972506247777",
  whatsappShortUrl: "https://wa.me/972506247777",
  whatsappDefaultText:
    "שלום עו״ד דוד בניטה, אשמח לתאם ייעוץ ראשוני ללא עלות בנושא תביעת נזיקין.",
  email: "davidbenita.adv@gmail.com",
  emailHref: "mailto:davidbenita.adv@gmail.com",
  formSubmitEndpoint: "https://formsubmit.co/ajax/davidbenita.adv@gmail.com",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=%D7%94%D7%A8%D7%91%20%D7%A7%D7%95%D7%A7%2019%2C%20%D7%99%D7%A8%D7%95%D7%A9%D7%9C%D7%99%D7%9D&t=&z=16&ie=UTF8&iwloc=&output=embed",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=%D7%94%D7%A8%D7%91+%D7%A7%D7%95%D7%A7+19+%D7%99%D7%A8%D7%95%D7%A9%D7%9C%D7%99%D7%9D",
  wazeUrl:
    "https://waze.com/ul?q=%D7%94%D7%A8%D7%91%20%D7%A7%D7%95%D7%A7%2019%20%D7%99%D7%A8%D7%95%D7%A9%D7%9C%D7%99%D7%9D&navigate=yes",
};

export function truncateForUrl(rawText, maxEncodedLength = 1750) {
  const clean = String(rawText || "").trim();
  if (encodeURIComponent(clean).length <= maxEncodedLength) {
    return clean;
  }
  const suffix = "...";
  const suffixEncodedLen = encodeURIComponent(suffix).length;
  let result = "";
  let encodedLen = 0;

  for (const ch of clean) {
    const chLen = encodeURIComponent(ch).length;
    if (encodedLen + chLen + suffixEncodedLen > maxEncodedLength) {
      break;
    }
    result += ch;
    encodedLen += chLen;
  }
  return result.trimEnd() + suffix;
}

export function buildWhatsAppUrl(message) {
  const raw = (message && message.trim()) || FIRM.whatsappDefaultText;
  const text = truncateForUrl(raw, 1750);
  return `${FIRM.whatsappShortUrl}?text=${encodeURIComponent(text)}`;
}

export function isValidIsraeliPhone(rawPhone) {
  const normalized = String(rawPhone || "").replace(
    /[\s().\-\u200E\u200F\u202A-\u202E\u2066-\u2069\u2010-\u2015\u2212]/g,
    ""
  );
  return /^(?:(?:\+|00)?9720?|0)(?:5\d|7\d|[23489])\d{7}$|^1[78]00\d{6}$/.test(
    normalized
  );
}

export function isValidEmail(rawEmail) {
  const trimmed = String(rawEmail || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export const NAV_LINKS = [
  { href: "#practice-areas", label: "תחומי התמחות" },
  { href: "#about", label: "אודות המשרד" },
  { href: "#process", label: "איך התהליך עובד" },
  { href: "#testimonials", label: "המלצות לקוחות" },
  { href: "#faq", label: "שאלות נפוצות" },
  { href: "#contact", label: "צרו קשר" },
];

export const HERO = {
  promise: "ייעוץ ראשוני ללא עלות והתחייבות",
  eyebrow: "עו״ד דוד בניטה • הרב קוק 19, ירושלים",
  headline: "משרד עו״ד דוד בניטה מטפל בכל סוגי תביעות הנזיקין ונזקי הגוף",
  description:
    "ייצוג מהיר, מקצועי ונחוש מול ביטוח לאומי, חברות הביטוח ומעסיקים, עם זמינות מיידית ובחינת זכאות מלאה כבר בשיחה הראשונה.",
  photoCaption: "עו״ד דוד בניטה • בית המשפט העליון, ירושלים",
};

export const PRACTICE_AREAS = [
  {
    id: "work-accidents",
    title: "תאונות עבודה",
    icon: "hardhat",
    summary:
      "טיפול במקרים של פגיעות גופניות כתוצאה מעבודה, לרבות תביעות מול ביטוח לאומי, המעסיק וחברות הביטוח.",
  },
  {
    id: "road-accidents",
    title: "תאונות דרכים",
    icon: "car",
    summary:
      "ייצוג נפגעי תאונות דרכים במגוון מקרים, כולל תביעות לפיצויים ונזקי גוף לפי חוק הפלת״ד.",
  },
  {
    id: "bituach-leumi",
    title: "תביעות כנגד ביטוח לאומי",
    icon: "landmark",
    summary:
      "ייצוג בוועדות רפואיות של ביטוח לאומי, תביעות לקבלת קצבאות נכות, אובדן כושר עבודה וערעורים.",
  },
  {
    id: "insurance-claims",
    title: "תביעות כנגד חברות ביטוח",
    icon: "shield",
    summary:
      "טיפול במגוון תביעות כנגד חברות ביטוח, כולל תביעות לנזקים, אובדן כושר עבודה ודחיית תביעות.",
  },
  {
    id: "tort-claims",
    title: "תביעות נזיקין",
    icon: "scale",
    summary:
      "ייצוג נפגעים בתביעות נזיקין בגין פגיעות גופניות במרחב הציבורי, מפגעים, נפילות ורשלנות.",
  },
  {
    id: "bodily-injury",
    title: "נזקי גוף",
    icon: "heart",
    summary:
      "ייצוג נפגעים בתביעות בגין נזקי גוף כתוצאה מתאונות במרחב הציבורי, תאונות עבודה ותאונות דרכים.",
  },
];

export const ABOUT = {
  eyebrow: "משרד עו״ד דוד בניטה • ירושלים",
  title: "אודות המשרד",
  paragraphs: [
    "משרד עורכי הדין דוד בניטה בירושלים מתמחה במתן שירותים משפטיים בתחום תאונות עבודה, תאונות דרכים, תביעות נזיקין, תביעות כנגד ביטוח לאומי, ותביעות כנגד חברות ביטוח.",
    "עו״ד דוד בניטה, בעל ניסיון רב בנזקי גוף, מעניק ליווי משפטי אישי ומקצועי לכל לקוח, במטרה למקסם את הפיצויים המגיעים להם.",
  ],
  closingParagraph:
    "משרדנו מחויב להעניק יחס אישי ושירות מקצועי ללקוחותינו, תוך שקיפות ושיתוף פעולה מלא לאורך כל הדרך. אנו כאן כדי להילחם על זכויותיכם.",
  values: [
    { label: "ניסיון רב", icon: "award" },
    { label: "מקצועיות גבוהה", icon: "badgeCheck" },
    { label: "יחס אישי", icon: "handshake" },
    { label: "הצלחות מוכחות", icon: "trendingUp" },
    { label: "זמינות מיידית", icon: "clock" },
    { label: "ליווי מקיף", icon: "shield" },
    { label: "אמינות גבוהה", icon: "fileCheck" },
    { label: "שירות איכותי", icon: "star" },
  ],
};

export const PROCESS_STEPS = [
  {
    number: "1",
    title: "שיחת ייעוץ ובחינת המקרה",
    description: "ייעוץ ראשוני ללא עלות וללא התחייבות לבדיקת זכאות.",
  },
  {
    number: "2",
    title: "איסוף תיעוד ובניית התיק",
    description: "ריכוז מסמכים רפואיים וחוות דעת מומחים.",
  },
  {
    number: "3",
    title: "ייצוג נחוש",
    description:
      "ניהול מו״מ מול חברות הביטוח, ועדות ביטוח לאומי או תביעה בבית המשפט.",
  },
  {
    number: "4",
    title: "מיצוי זכויות וקבלת הפיצוי",
    description: "ליווי עד לקבלת הפיצוי המרבי המגיע לכם.",
  },
];

export const TESTIMONIALS = [
  {
    name: "יונתן רוזן",
    initials: "יר",
    text: "תמחור שקוף ותקשורת אמינה לאורך כל ההליך המשפטי. בהחלט הבחירה שלי לכל עניין משפטי.",
  },
  {
    name: "נועם מזרחי",
    initials: "נמ",
    text: "מקצועיות חסרת פשרות ושירות אישי לכל אורך הדרך. עורך דין מומלץ ביותר!",
  },
  {
    name: "איתן שפירא",
    initials: "אש",
    text: "זמינות מיידית ויחס אישי. תמיד מרגישים שאתה בידיים טובות.",
  },
  {
    name: "יעל פרידמן",
    initials: "יפ",
    text: "ידע רחב וניסיון רב בתחום. בהחלט שווה את ההשקעה עבור התוצאות.",
  },
  {
    name: "עומר סויסה",
    initials: "עס",
    text: "ליווי צמוד והסבר מפורט על כל שלב בתהליך. אין ספק שזה המשרד בשבילי.",
  },
  {
    name: "מאיה כהן",
    initials: "מכ",
    text: "שירות מסור ויחס חם ואנושי. מומלץ בחום לכל מי שצריך ייצוג משפטי.",
  },
];

export const FAQ_ITEMS = [
  {
    question: "כמה עולה פגישת הייעוץ הראשונית?",
    answer:
      "פגישת הייעוץ הראשונית ובחינת סיכויי התביעה ניתנות ללא עלות וללא התחייבות.",
  },
  {
    question: "מה חשוב לעשות מיד לאחר תאונת עבודה או תאונת דרכים?",
    answer:
      "לפנות בהקדם לטיפול רפואי ולוודא שנסיבות האירוע נרשמות במדויק במסמכים הרפואיים, לתעד את מקום האירוע ולשמור קבלות, ולהתייעץ עם עורך דין לפני מסירת גרסה לחוקר מטעם חברת הביטוח.",
  },
  {
    question: "האם אפשר לתבוע גם את ביטוח לאומי וגם את חברת הביטוח?",
    answer:
      "כן, במקרים רבים ניתן ומומלץ לנהל תביעות מקבילות מול המוסד לביטוח לאומי ומול חברות הביטוח, למשל בתאונת דרכים בדרך לעבודה או כאשר קיימת פוליסת ביטוח פרטית לצד פגיעה בעבודה.",
  },
  {
    question: "קיבלתי הצעת פשרה מחברת הביטוח, האם כדאי לחתום עליה?",
    answer:
      "מומלץ שלא לחתום על כתב ויתור או הצעת פשרה לפני בדיקה משפטית מקצועית, מאחר שלאחר החתימה על כתב סילוק לא ניתן בדרך כלל לתבוע סכומים נוספים בעתיד.",
  },
  {
    question: "תוך כמה זמן מתיישנת תביעת נזיקין או ביטוח?",
    answer:
      "תביעת נזיקין כללית מתיישנת לרוב תוך 7 שנים ממועד האירוע, ותביעת ביטוח פרטית מתיישנת לרוב תוך 3 שנים בלבד. בביטוח לאומי מומלץ להגיש תביעה בתוך 12 חודשים מהפגיעה כדי לא לאבד זכאות רטרואקטיבית.",
  },
];

export const CASE_TYPE_OPTIONS = [
  "תאונות עבודה",
  "תאונות דרכים",
  "תביעות כנגד ביטוח לאומי",
  "תביעות כנגד חברות ביטוח",
  "תביעות נזיקין",
  "נזקי גוף",
];
