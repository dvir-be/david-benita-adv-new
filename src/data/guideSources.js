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

const sourcesByGuide = {
  "activate-power-of-attorney": [activation, ...powerOfAttorney],
  "power-of-attorney": [...powerOfAttorney, activation],
  "contractors-registration": registration,
  "interior-ministry": citizenship,
  "contractor-license-131": registration,
  "renovation-131-experience": registration,
  "east-jerusalem-status-center-of-life": citizenship,
  "citizenship-residence-evidence": citizenship,
  "enduring-power-of-attorney-jerusalem": [...powerOfAttorney, activation],
  "power-of-attorney-first-meeting": powerOfAttorney,
};

export function getGuideSources(lang, articleId) {
  return (sourcesByGuide[articleId] || []).map((source) => ({
    url: `${governmentHost}/${lang}/${source.path}`,
    name: source[lang],
  }));
}
