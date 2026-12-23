const governmentHost = "https://www.gov.il";

const registration = [
  {
    path: "service/contractors-registration-application",
    he: "משרד הבינוי והשיכון: בקשה לרישום בפנקס הקבלנים",
    ar: "وزارة البناء والإسكان: طلب التسجيل في سجل المقاولين",
  },
];

const citizenship = [
  {
    path: "service/request_for_citizenship_of_a_person_who_holds_pemanent_residency",
    he: "רשות האוכלוסין וההגירה: התאזרחות של בעלי ישיבת קבע",
    ar: "سلطة السكان والهجرة: طلب الحصول على الجنسية لحاملي الإقامة الدائمة",
  },
  {
    path: "government-service-branches/east-jer_piba-visas",
    he: "רשות האוכלוסין וההגירה: אשרות ומעמד במזרח ירושלים",
    ar: "سلطة السكان والهجرة: تأشيرات ومكانة وجنسية في القدس الشرقية",
  },
];

const powerOfAttorney = [
  {
    path: "service/edit_and_deposit_continuous_power_of_attorney",
    he: "האפוטרופוס הכללי: עריכה והפקדה של ייפוי כוח מתמשך",
    ar: "الوصي العام: صياغة وإيداع توكيل مستمر",
  },
];

const activation = {
  path: "service/effective_continuous_power_of_attorney",
  he: "האפוטרופוס הכללי: כניסה לתוקף של ייפוי כוח מתמשך",
  ar: "الوصي العام: دخول التوكيل المستمر حيز التنفيذ",
};

const upgrade = {
  path: "service/raising-single-contractor-regular-classification",
  he: "משרד הבינוי והשיכון, העלאת סיווג של קבלן יחיד ובפרט ענף 131",
  ar: "وزارة البناء والإسكان، رفع تصنيف المقاول الفرد في الفرع 131",
};
const police = {
  path: "service/traffic-accident-notice",
  he: "משטרת ישראל, דיווח על תאונת דרכים קלה",
  ar: "شرطة إسرائيل، الإبلاغ عن حادث سير",
};
const policeHebrew = "https://www.gov.il/he/service/traffic-accident-notice";
const complaints = "https://www.gov.il/he/pages/consumer-inquirie_guide?chapterIndex=2";
const insuranceLaw = "https://fs.knesset.gov.il/23/law/23_lsr_591228.pdf#page=2";
const insurance = [
  {
    url: insuranceLaw,
    he: "הכנסת, תיקון 11 לחוק חוזה הביטוח בעניין התיישנות (PDF)",
    ar: "الكنيست، التعديل 11 لقانون عقد التأمين بشأن التقادم (PDF بالعبرية)",
  },
  {
    url: complaints,
    he: "רשות שוק ההון, הגשת תלונה בנושא ביטוח",
    ar: "سلطة سوق المال، تقديم شكوى بشأن التأمين (بالعبرية)",
  },
];

const sourcesByGuide = {
  "contractor-131-upgrade": [upgrade],
  "insurance-rejection-letter": insurance,
  "police-accident-report": [police, {
    url: policeHebrew,
    ar: "تعليمات الشرطة بالعبرية وشروط تقديم البلاغ الإلكتروني",
  }],
  "road-accidents": [police],
  "insurance-claims": insurance,
  "activate-power-of-attorney": [activation, ...powerOfAttorney],
  "power-of-attorney": [...powerOfAttorney, activation],
  "contractors-registration": [...registration, upgrade],
  "interior-ministry": citizenship,
  "contractor-license-131": registration,
  "renovation-131-experience": registration,
  "east-jerusalem-status-center-of-life": citizenship,
  "citizenship-residence-evidence": citizenship,
  "enduring-power-of-attorney-jerusalem": [...powerOfAttorney, activation],
  "power-of-attorney-first-meeting": powerOfAttorney,
};

export function getGuideSources(lang, articleId) {
  return (sourcesByGuide[articleId] || []).filter((source) => source[lang]).map((source) => ({
    url: source.url || `${governmentHost}/${lang}/${source.path}`,
    name: source[lang],
  }));
}
