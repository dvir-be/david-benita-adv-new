export const FIRM = {
  name: "עו״ד דוד בניטה",
  fullName: "דוד בניטה - משרד עורכי דין",
  tagline: "משרד עורכי דין • ירושלים",
  address: "הרב קוק 8, ירושלים",
  phoneDisplay: "050-624-7777",
  phoneHref: "tel:+972506247777",
  whatsappShortUrl: "https://wa.me/972506247777",
  whatsappDefaultText:
    "שלום עו״ד דוד בניטה, אשמח לתאם פגישת ייעוץ ולקבל פרטים נוספים.",
  email: "davidbenita.adv@gmail.com",
  emailHref: "mailto:davidbenita.adv@gmail.com",
  formSubmitEndpoint: "https://formsubmit.co/ajax/davidbenita.adv@gmail.com",
  postalCode: "9422608",
  geo: { latitude: 31.7826115, longitude: 35.2201487 },
  officeDays: "ראשון עד חמישי",
  opens: "09:00",
  closes: "17:00",
  // Direct place link and embed supplied by the office's Google Maps listing.
  googleMapsUrl:
    "https://www.google.com/maps/place/%D7%9E%D7%A9%D7%A8%D7%93+%D7%A2%D7%95%D7%A8%D7%9B%D7%99+%D7%93%D7%99%D7%9F+%D7%93%D7%95%D7%93+%D7%91%D7%A0%D7%99%D7%98%D7%94%E2%80%AD/@31.7826115,35.2201487,17z/data=!3m1!4b1!4m6!3m5!1s0x150329d2ee717097:0x96c242eaa23b745e!8m2!3d31.7826115!4d35.2201487!16s%2Fg%2F11p7x_0n5b",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3391.5553483836097!2d35.22014869999999!3d31.78261149999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x150329d2ee717097%3A0x96c242eaa23b745e!2z157Xqdeo15Mg16LXldeo15vXmSDXk9eZ158g15PXldeTINeR16DXmdeY15Q!5e0!3m2!1she!2sil!4v1798052831046!5m2!1she!2sil",
  wazeUrl: "https://waze.com/ul?ll=31.7826115,35.2201487&navigate=yes",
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

export function buildWhatsAppUrl(
  message,
  fallbackText = FIRM.whatsappDefaultText
) {
  const raw = (message && message.trim()) || fallbackText;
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
  { href: "/guides/", label: "מדריכים" },
  { href: "#about", label: "אודות" },
  { href: "#process", label: "איך זה עובד" },
  { href: "#testimonials", label: "המלצות" },
  { href: "#faq", label: "שאלות נפוצות" },
  { href: "#contact", label: "צרו קשר" },
];

export const HERO = {
  promise: "ייעוץ בעברית ובערבית",
  eyebrow: "עו״ד דוד בניטה • הרב קוק 8, ירושלים",
  headline: "רישום קבלנים, הסדרת מעמד וייפוי כוח מתמשך בירושלים",
  description: "אנחנו מלווים קבלנים בהוצאת רישיון ובהעלאת סיווג, מסייעים למשפחות מול משרד הפנים ומכינים ייפוי כוח מתמשך. המשרד מייצג גם נפגעי תאונות בתביעות נזיקין וביטוח.",
  photoCaption: "עו״ד דוד בניטה • בית המשפט העליון, ירושלים",
};

export const DEPARTMENT_AREAS = [
  {
    id: "contractors-registration",
    group: "departments",
    title: "מחלקת רישום קבלנים",
    pillLabel: "רישום קבלנים",
    subtitle: "הדרך שלכם לקבלת רישיון קבלן מתחילה אצלנו",
    icon: "hardhat",
    summary:
      "רישיון קבלן, העלאת סיווג, רישום חברות וייצוג מול רשם הקבלנים.",
    highlights: [
      "רישום קבלנים וחברות בפנקס הקבלנים",
      "העלאת סיווג קבלני והוספת ענפים",
      "קבלת מעמד קבלן מוכר (כוכבית)",
      "ייצוג בפני הוועדה המייעצת, שימוע ועררים",
    ],
    serviceCountLabel: "9 תחומי פעילות",
  },
  {
    id: "interior-ministry",
    group: "departments",
    title: "מחלקת משרד הפנים - מזרח ירושלים",
    pillLabel: "משרד הפנים - מזרח ירושלים",
    subtitle: "ליווי וייצוג משפטי מול רשות האוכלוסין וההגירה",
    icon: "landmark",
    summary: "איחוד משפחות, אזרחות, תעודות זהות והסדרת מעמד בישראל.",
    highlights: [
      "איחוד משפחות והסדרת מעמד לבני זוג",
      "בקשות לאזרחות ישראלית ותושבות קבע",
      "תעודות זהות, דרכונים, תעודות מעבר ורישום ילדים",
      "טיפול בסירובים, עיכובים, השגות, עררים ועתירות",
    ],
    serviceCountLabel: "9 תחומי פעילות",
  },
  {
    id: "power-of-attorney",
    group: "departments",
    title: "מחלקת ייפוי כוח מתמשך",
    pillLabel: "ייפוי כוח מתמשך",
    subtitle: "העתיד שלכם - ההחלטה שלכם",
    icon: "fileSignature",
    summary: "תכנון העתיד, שמירה על הרכוש והבטחת רצונכם.",
    highlights: [
      "הוראות בעניינים רכושיים, אישיים ורפואיים",
      "מינוי מיופי כוח וקביעת הנחיות מקדימות",
      "עריכת ייפוי כוח מתמשך והפקדתו באפוטרופוס הכללי",
      "ליווי משפטי בהכנסת ייפוי כוח מתמשך לתוקף",
    ],
    serviceCountLabel: "6 תחומי פעילות",
  },
];

export const TORT_INSURANCE_AREAS = [
  {
    id: "work-accidents",
    group: "torts",
    title: "תאונות עבודה",
    pillLabel: "תאונות עבודה",
    icon: "briefcase",
    summary:
      "ייצוג נפגעי תאונות עבודה בתביעות נזיקין ורשלנות מול המעסיק, צדדים שלישיים וחברות הביטוח (לרבות ביטוח חבות מעבידים ופוליסות פרטיות).",
  },
  {
    id: "road-accidents",
    group: "torts",
    title: "תאונות דרכים",
    pillLabel: "תאונות דרכים",
    icon: "car",
    summary:
      "ייצוג נפגעי תאונות דרכים במגוון מקרים, כולל תביעות לפיצויים ונזקי גוף לפי חוק הפלת״ד מול ביטוח החובה וקרנית.",
  },
  {
    id: "insurance-claims",
    group: "torts",
    title: "תביעות כנגד חברות ביטוח",
    pillLabel: "תביעות חברות ביטוח",
    icon: "shield",
    summary:
      "טיפול במגוון תביעות כנגד חברות ביטוח, כולל מימוש פוליסות פרטיות, אובדן כושר עבודה, תאונות אישיות ודחיית תביעות.",
  },
  {
    id: "tort-claims",
    group: "torts",
    title: "תביעות נזיקין",
    pillLabel: "תביעות נזיקין",
    icon: "scale",
    summary:
      "ייצוג נפגעים בתביעות נזיקין בגין פגיעות גופניות במרחב הציבורי, מפגעים, נפילות ורשלנות רשויות או בעלי נכסים.",
  },
  {
    id: "bodily-injury",
    group: "torts",
    title: "נזקי גוף",
    pillLabel: "נזקי גוף",
    icon: "heart",
    summary:
      "ליווי רפואי ומשפטי כולל בתביעות בגין נזקי גוף כתוצאה מתאונות במרחב הציבורי, תאונות עבודה ותאונות דרכים.",
  },
];

export const PRACTICE_AREAS = [...DEPARTMENT_AREAS, ...TORT_INSURANCE_AREAS];

export const ABOUT = {
  eyebrow: "דוד בניטה - משרד עורכי דין • ירושלים",
  title: "אודות המשרד",
  whyTitle: "למה לבחור במשרדנו?",
  paragraphs: [
    "משרדנו מעניק שירותים משפטיים, ייעוץ, ליווי וייצוג לקוחות פרטיים, חברות ובעלי עסקים מול רשויות המדינה, גופים ציבוריים וערכאות משפטיות.",
    "אנו מאמינים במתן שירות מקצועי, יעיל ואישי, תוך התאמת הפתרון המשפטי לצורכי הלקוח, שקיפות מלאה ומחירים הוגנים.",
  ],
  closingParagraph:
    "אנו עומדים לרשותכם ונשמח להעניק לכם שירות משפטי מקצועי ואישי, בשקיפות ובמחויבות מלאה לאורך כל הדרך.",
  secondaryNote:
    "לצד שלוש מחלקות הליבה של המשרד (רישום קבלנים, משרד הפנים וייפוי כוח מתמשך), המשרד מטפל גם בתביעות נזיקין, נזקי גוף, תאונות דרכים, תאונות עבודה ותביעות מול חברות ביטוח.",
  values: [
    { label: "ליווי משפטי אישי ומקצועי", icon: "handshake" },
    { label: "התנהלות מול משרדי ממשלה ורשויות ציבוריות", icon: "landmark" },
    { label: "ייצוג משפטי בפני ועדות וערכאות מוסמכות", icon: "scale" },
    {
      label: "בחינה יסודית של כל מקרה והתאמת פתרון לצורכי הלקוח",
      icon: "fileCheck",
    },
    { label: "שקיפות, זמינות ויחס אישי", icon: "shield" },
    { label: "שכר טרחה הוגן ותחרותי", icon: "badgeCheck" },
  ],
};

export const PROCESS_STEPS = [
  {
    number: "1",
    title: "פגישת ייעוץ ובחינת זכאות",
    description:
      "בחינה יסודית של המקרה, בדיקת תנאי הזכאות והתאמת הפתרון המשפטי לצורכי הלקוח.",
  },
  {
    number: "2",
    title: "איסוף והכנת המסמכים",
    description:
      "ריכוז האישורים, חוות הדעת או המסמכים הנדרשים ועריכת הבקשה או התביעה לפני ההגשה.",
  },
  {
    number: "3",
    title: "הגשה וניהול ההליך",
    description:
      "התנהלות שוטפת מול רשם הקבלנים, משרד הפנים, האפוטרופוס הכללי או חברות הביטוח.",
  },
  {
    number: "4",
    title: "ייצוג מלא עד להשלמת ההליך",
    description:
      "מתן מענה לדרישות, ייצוג בפני ועדות וערכאות משפטיות וליווי אישי עד להשגת התוצאה.",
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
    question: "כיצד מתאמים פגישת ייעוץ ומה חשוב להביא לפגישה?",
    answer:
      "ניתן לתאם פגישת ייעוץ בטלפון 050-624-7777, בוואטסאפ או דרך טופס יצירת הקשר באתר. מומלץ להביא מסמכים רלוונטיים קיימים, החלטות מרשויות, פוליסות או סיכומים רפואיים, כדי שנוכל לבחון את המקרה ביסודיות בשקיפות מלאה ובשכר טרחה הוגן ותחרותי.",
  },
  {
    question: "מי יכול להירשם בפנקס הקבלנים ולקבל רישיון קבלן?",
    answer:
      "קבלנים, חברות בנייה, יזמים, מהנדסים, הנדסאים, מנהלי עבודה ובעלי מקצוע בענפי הבנייה, השיפוצים והתשתיות יכולים להגיש בקשה לרישום בפנקס הקבלנים, בכפוף לעמידה בדרישות ההשכלה, הכישורים והניסיון המקצועי של רשם הקבלנים. המשרד מטפל גם בהעלאת סיווג, קבלן מוכר ועררים.",
  },
  {
    question: "באילו נושאים מול משרד הפנים מטפל המשרד לתושבי מזרח ירושלים?",
    answer:
      "המחלקה מלווה תושבי מזרח ירושלים ובני משפחותיהם באיחוד משפחות, קבלת אזרחות ישראלית, הנפקה וחידוש תעודות זהות, דרכונים ותעודות מעבר, רישום ילדים, קבלה ושמירה על מעמד תושב קבע, הוכחת מרכז חיים בישראל, הארכת אשרות וטיפול בסירובים או עיכובים באמצעות השגות, עררים ועתירות.",
  },
  {
    question: "מדוע חשוב לערוך ייפוי כוח מתמשך מראש?",
    answer:
      "ייפוי כוח מתמשך מאפשר לאדם לקבוע מראש, בעודו כשיר, מי יטפל בענייניו האישיים, הרפואיים והכלכליים וכיצד ינוהל רכושו אם בעתיד לא יוכל לקבל החלטות בעצמו. המסמך מופקד אצל האפוטרופוס הכללי, מעניק שקט נפשי למשפחה ועשוי לחסוך הליכי מינוי אפוטרופוס בבית המשפט.",
  },
  {
    question: "מה חשוב לעשות מיד לאחר תאונת דרכים, תאונת עבודה או נפילה?",
    answer:
      "יש לפנות בהקדם לטיפול רפואי ולוודא שנסיבות האירוע נרשמות במדויק במסמכים הרפואיים, לצלם את מקום האירוע או המפגע, לשמור פרטי עדים וקבלות, ולהתייעץ עם עורך דין לפני מסירת גרסה לחוקר ביטוח או חתימה על הצעת פשרה.",
  },
  {
    question: "תוך כמה זמן מתיישנת תביעת נזיקין או תביעת ביטוח?",
    answer:
      "תביעת נזיקין כללית או תאונת דרכים מתיישנת לרוב תוך 7 שנים ממועד האירוע (ולקטינים עד גיל 25). לעומת זאת, תביעה לפי פוליסת ביטוח פרטית מתיישנת לרוב תוך 3 שנים בלבד ממקרה הביטוח, ומשא ומתן מול חברת הביטוח אינו עוצר את מירוץ ההתיישנות.",
  },
];

export const CASE_TYPE_GROUPS = [
  {
    label: "מחלקות הליבה של המשרד",
    options: DEPARTMENT_AREAS.map((area) => area.title),
  },
  {
    label: "תחומי עיסוק נוספים (נזיקין, תאונות וביטוח)",
    options: TORT_INSURANCE_AREAS.map((area) => area.title),
  },
  {
    label: "אחר",
    options: ["פנייה משפטית אחרת"],
  },
];

export const CASE_TYPE_OPTIONS = CASE_TYPE_GROUPS.flatMap((g) => g.options);
