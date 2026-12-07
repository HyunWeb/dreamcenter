import React from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import Button from "./Button";
import { ControlModalStore } from "@/store/userStore";

const ButtonBox = styled.div`
  display: flex;
  gap: 24px;
  justify-content: center;
  align-items: flex-end;
  flex-grow: 1;
`;

const StyleButton = styled(Button)`
  padding: 15px 45px;
  font-size: 16px;
  border-radius: 8px;
  @media (max-width: 1024px) {
    white-space: nowrap;
  }
`;
type ButtonProps = {
  onSubmit: () => void;
};

export default function ModalButtonBox({ onSubmit }: ButtonProps) {
  const { t } = useTranslation();
  const { setViewModal } = ControlModalStore();
  const handleHideModal = () => {
    setViewModal(false);
  };
  return (
    <ButtonBox>
      <StyleButton
        name={t("common.cancel")}
        Bgcolor="grey"
        TitleColor="darkGrey"
        onClick={handleHideModal}
      />
      <StyleButton
        name={t("common.submit")}
        Bgcolor="green"
        TitleColor="white"
        onClick={onSubmit}
      />
    </ButtonBox>
  );
}
