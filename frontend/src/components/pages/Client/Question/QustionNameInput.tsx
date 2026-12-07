import { QuestionWritePageStore } from "@/store/userStore";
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

export default function QustionNameInput() {
  const { t } = useTranslation();
  const { title, setTitle } = QuestionWritePageStore();
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };
  return (
    <SingleInput
      type="text"
      id="Title"
      name="Title"
      placeholder={t("questions.titlePlaceholder")}
      required
      value={title}
      onChange={handleChange}
    />
  );
}
