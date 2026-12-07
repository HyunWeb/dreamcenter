import { ReservationInputStore } from "@/store/userStore";
import { useTranslation } from "react-i18next";
import React from "react";
import styled from "styled-components";

const StyledSelect = styled.select`
  width: 50%;
  height: 40px;
  border: 1px solid #dddddd;
  padding-left: 10px;
  font-size: 16px;
  cursor: pointer;
`;

export default function AdmissionInputGroup() {
  const { t } = useTranslation();
  const { admission, setAdmission } = ReservationInputStore();
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setAdmission(e.target.value);
  };
  return (
    <>
      <StyledSelect
        name="admissionType"
        id="admissionType"
        required
        value={admission}
        onChange={handleChange}
      >
        <option value="">{t("reservation.admission.select")}</option>
        <option value={t("reservation.admission.new")}>
          {t("reservation.admission.new")}
        </option>
        <option value={t("reservation.admission.transfer")}>
          {t("reservation.admission.transfer")}
        </option>
      </StyledSelect>
    </>
  );
}
