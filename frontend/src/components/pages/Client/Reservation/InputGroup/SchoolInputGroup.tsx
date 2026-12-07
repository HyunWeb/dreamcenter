import { ReservationInputStore } from "@/store/userStore";
import { useTranslation } from "react-i18next";
import React from "react";
import styled from "styled-components";

const SingleInput = styled.input`
  height: 40px;
  width: 100%;
  border: 1px solid #dddddd;
  padding-left: 10px;
  font-size: 16px;
`;
export default function SchoolInputGroup() {
  const { t } = useTranslation();
  const { school, setSchool } = ReservationInputStore();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSchool(e.target.value);
  };
  return (
    <>
      <SingleInput
        type="text"
        id="school"
        placeholder={t("reservation.schoolPlaceholder")}
        required
        value={school}
        onChange={handleChange}
      />
    </>
  );
}
