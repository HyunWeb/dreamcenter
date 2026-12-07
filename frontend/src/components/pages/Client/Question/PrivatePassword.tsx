import { QuestionWritePageStore } from "@/store/userStore";
import { useTranslation } from "react-i18next";
import React from "react";
import styled from "styled-components";

const Input = styled.input`
  width: 50%;
  border: 1px solid #dddddd;
  height: 40px;
  padding-left: 10px;
  font-size: 16px;
  margin-left: -20px;
  font-size: 16px;
  @media (max-width: 1024px) {
    margin-left: 0;
    width: 70%;
  }
`;

export default function PrivatePassword() {
  const { t } = useTranslation();
  const { privatePassword, setPrivatePassword } = QuestionWritePageStore();
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPrivatePassword(e.target.value);
  };
  return (
    <Input
      type="password"
      id="PrivatePassword"
      name="PrivatePassword"
      placeholder={t("questions.passwordPlaceholder")}
      maxLength={4}
      onChange={handleChange}
      value={privatePassword ? privatePassword : ""}
    />
  );
}
