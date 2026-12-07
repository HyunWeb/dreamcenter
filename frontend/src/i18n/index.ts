// 화면 문구 다국어 설정.
// 문구는 locales/<언어>.json에 모아 두고, 컴포넌트에서는 t("키")로 불러온다.
//   - 컴포넌트 안: const { t } = useTranslation();  t("nav.about")
//   - 컴포넌트 밖(스토어 등): import i18n from "@/i18n";  i18n.t("...")
// 키가 맞는지는 `npm run i18n:check`로 확인한다.
//
// 사이트 언어 정하는 법
//   - 기본: 한국 사이트 "ko"
//   - 빌드 시: 환경변수 REACT_APP_LANG (예: 일본판 "ja")
//   - 개발 서버(npm start)에서만: 주소 뒤에 ?lang=en 을 붙이면 그 탭에서 바로 바뀐다.
//     번역이 빠진 곳(한글로 남는 곳)을 찾는 점검용. ?lang=ko 로 되돌린다.
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ko from "./locales/ko.json";
import en from "./locales/en.json";

const resources = {
  ko: { translation: ko },
  en: { translation: en },
};
type Lang = keyof typeof resources;
const isLang = (v: string | null | undefined): v is Lang =>
  !!v && v in resources;

const DEFAULT_LANG: Lang = isLang(process.env.REACT_APP_LANG)
  ? process.env.REACT_APP_LANG
  : "ko";

const devOverride = (): Lang | null => {
  if (process.env.NODE_ENV !== "development") return null;
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (isLang(fromUrl)) sessionStorage.setItem("devLang", fromUrl);
    const saved = sessionStorage.getItem("devLang");
    return isLang(saved) ? saved : null;
  } catch {
    return null;
  }
};

export const SITE_LANG: Lang = devOverride() ?? DEFAULT_LANG;

i18n.use(initReactI18next).init({
  resources,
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

document.documentElement.lang = SITE_LANG;

export default i18n;
