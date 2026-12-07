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

export default function AgeInputGroup() {
  const { t } = useTranslation();
  const { age, setAge } = ReservationInputStore();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAge(e.target.value);
  };
  return (
    <>
      <SingleInput
        type="number"
        id="age"
        name="age"
        max={90}
        placeholder={t("reservation.agePlaceholder")}
        value={age}
        required
        onChange={handleChange}
      />
    </>
  );
}
