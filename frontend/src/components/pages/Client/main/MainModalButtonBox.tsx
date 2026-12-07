import React from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import Button from "@/components/common/Button";
import { MainStore, useAlertStore } from "@/store/userStore";
import { title } from "process";
import { PostMainPage } from "@/api/postApi";

const ButtonBox = styled.div`
  display: flex;
  gap: 24px;
  justify-content: center;
  align-items: center;
  margin-top: 60px;
  @media (max-width: 1024px) {
    margin-top: 30px;
  }
`;
const StyleButton = styled(Button)`
  padding: 15px 45px;
  font-size: 16px;
  border-radius: 8px;
  @media (max-width: 1024px) {
    padding: 12px 40px;
    font-size: 15px;
  }
`;

export default function MainModalButtonBox() {
  const { t } = useTranslation();
  const { showAlert } = useAlertStore();
  const {
    isModalOpen,
    setIsModalOpen,
    title1,
    title2,
    message,
    file,
    MainAbout,
    setMainAbout,
    setFiles,
  } = MainStore();

  const handleCancle = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async () => {
    if (title1.trim() === "" || title2.trim() === "" || message.trim() === "") {
      showAlert(t("main.requireAll"), "error");
      return;
    }
    if (!MainAbout.image_url) {
      showAlert(t("main.noCurrentImage"), "error");
    }
    const formData = new FormData();
    formData.append("title1", title1);
    formData.append("title2", title2);
    formData.append("message", message);
    file?.forEach(({ file }) => {
      formData.append("images", file);
    });
    const res = await PostMainPage(formData);
    if (res.message) showAlert(t("common.saved"));
    setIsModalOpen(false);
    setFiles([]);
    setMainAbout(res.updatedData);
  };
  return (
    <ButtonBox>
      <StyleButton
        name={t("common.cancel")}
        Bgcolor="grey"
        TitleColor="darkGrey"
        onClick={handleCancle}
      />
      <StyleButton
        name={t("common.edit")}
        Bgcolor="green"
        TitleColor="white"
        onClick={handleSubmit}
      />
    </ButtonBox>
  );
}
