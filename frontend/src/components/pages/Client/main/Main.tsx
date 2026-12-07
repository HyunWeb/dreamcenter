import SectionAbout from "./SectionAbout";
import { useTranslation } from "react-i18next";
import SectionNews from "./SectionNews";
import SectionGallery from "./SectionGallery";
import { MainStore, useAlertStore } from "@/store/userStore";
import AboutModal from "./AboutModal";
import { useEffect } from "react";
import SeoHead from "@/components/common/SeoHead";

export default function Main() {
  const { t } = useTranslation();
  const { isModalOpen } = MainStore();
  const { showAlert } = useAlertStore();

  return (
    <div>
      <SeoHead
        title={t("seo.home.title")}
        description={t("seo.home.description")}
        path="/"
      />
      <SectionAbout />
      <SectionNews />
      <SectionGallery />
      {isModalOpen && <AboutModal />}
    </div>
  );
}
