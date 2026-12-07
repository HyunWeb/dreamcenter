import React from "react";
import { useTranslation } from "react-i18next";

export default function SearchBar() {
  const { t } = useTranslation();
  return (
    <div>
      <select>
        <option value="">{t("reservation.fields.applicant")}</option>
        <option value=""></option>
      </select>
    </div>
  );
}
