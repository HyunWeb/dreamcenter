// 화면 문구 다국어 설정.
// 문구는 locales/<언어>.json에 모아 두고, 컴포넌트에서는 t("키")로 불러온다.
//   - 컴포넌트 안: const { t } = useTranslation();  t("nav.about")
//   - 컴포넌트 밖(스토어 등): import i18n from "@/i18n";  i18n.t("...")
// 사이트 언어는 SITE_LANG 하나로 정한다. (한국 사이트 "ko", 일본판 "ja")
// 키가 맞는지는 `npm run i18n:check`로 확인한다.
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ko from "./locales/ko.json";

export const SITE_LANG = "ko";

i18n.use(initReactI18next).init({
  resources: {
    ko: { translation: ko },
  },
  lng: SITE_LANG,
  fallbackLng: "ko",
  interpolation: {
    escapeValue: false, // React가 이미 XSS를 막아준다
  },
  returnNull: false,
  // 문구가 파일에 함께 들어 있으므로 바로(동기로) 초기화한다.
  // 스토어 기본값처럼 컴포넌트 밖에서 i18n.t()를 쓰는 곳이 시작 직후에도 문구를 받는다.
  initImmediate: false,
});

export default i18n;
