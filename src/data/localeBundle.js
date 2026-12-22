import {
  ABOUT,
  CASE_TYPE_GROUPS,
  CASE_TYPE_OPTIONS,
  DEPARTMENT_AREAS,
  FAQ_ITEMS,
  FIRM,
  HERO,
  NAV_LINKS,
  PRACTICE_AREAS,
  PROCESS_STEPS,
  TESTIMONIALS,
  TORT_INSURANCE_AREAS,
} from "./siteData";
import {
  DEFAULT_GUIDE_ID,
  PRACTICE_GUIDES,
  WIZARD_CONFIG_BY_AREA,
} from "./practiceGuides";
import {
  AR_ABOUT,
  AR_CASE_TYPE_GROUPS,
  AR_CASE_TYPE_OPTIONS,
  AR_DEPARTMENT_AREAS,
  AR_FAQ_ITEMS,
  AR_FIRM,
  AR_HERO,
  AR_NAV_LINKS,
  AR_PRACTICE_AREAS,
  AR_PROCESS_STEPS,
  AR_TESTIMONIALS,
  AR_TORT_INSURANCE_AREAS,
  AR_UI,
  HE_UI,
} from "./siteDataAr";
import {
  AR_PRACTICE_GUIDES,
  AR_WIZARD_CONFIG_BY_AREA,
} from "./practiceGuidesAr";
import { ARTICLES_HE } from "./articlesHe";
import { ARTICLES_AR } from "./articlesAr";

export function getLocaleBundle(lang) {
  if (lang === "ar") {
    return {
      lang: "ar",
      dir: "rtl",
      firm: AR_FIRM,
      navLinks: AR_NAV_LINKS,
      hero: AR_HERO,
      departmentAreas: AR_DEPARTMENT_AREAS,
      tortInsuranceAreas: AR_TORT_INSURANCE_AREAS,
      practiceAreas: AR_PRACTICE_AREAS,
      about: AR_ABOUT,
      processSteps: AR_PROCESS_STEPS,
      testimonials: AR_TESTIMONIALS,
      faqItems: AR_FAQ_ITEMS,
      caseTypeGroups: AR_CASE_TYPE_GROUPS,
      caseTypeOptions: AR_CASE_TYPE_OPTIONS,
      guides: AR_PRACTICE_GUIDES,
      articles: ARTICLES_AR,
      defaultGuideId: DEFAULT_GUIDE_ID,
      wizardConfigByArea: AR_WIZARD_CONFIG_BY_AREA,
      ui: AR_UI,
    };
  }

  return {
    lang: "he",
    dir: "rtl",
    firm: FIRM,
    navLinks: NAV_LINKS,
    hero: HERO,
    departmentAreas: DEPARTMENT_AREAS,
    tortInsuranceAreas: TORT_INSURANCE_AREAS,
    practiceAreas: PRACTICE_AREAS,
    about: ABOUT,
    processSteps: PROCESS_STEPS,
    testimonials: TESTIMONIALS,
    faqItems: FAQ_ITEMS,
    caseTypeGroups: CASE_TYPE_GROUPS,
    caseTypeOptions: CASE_TYPE_OPTIONS,
    guides: PRACTICE_GUIDES,
    articles: ARTICLES_HE,
    defaultGuideId: DEFAULT_GUIDE_ID,
    wizardConfigByArea: WIZARD_CONFIG_BY_AREA,
    ui: HE_UI,
  };
}
