import { MainStore } from "@/store/userStore";
import { useTranslation } from "react-i18next";
import React from "react";
import styled from "styled-components";

const SingleInput = styled.input`
  height: 40px;
  width: 100%;
  border: 1px solid #dddddd;
  padding-left: 10px;
  font-size: 16px;
  @media (max-width: 1024px) {
    box-sizing: border-box;
    font-size: 15px;
  }
`;

export default function SubTitleInputGroup() {
  const { t } = useTranslation();
  const { title2, setTitle2 } = MainStore();
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle2(e.target.value);
  };
  return (
    <>
      <SingleInput
        type="text"
        id="title"
        name="title"
        placeholder={t("main.subTitlePlaceholder")}
        required
        value={title2}
        onChange={handleChange}
      />
    </>
  );
}
