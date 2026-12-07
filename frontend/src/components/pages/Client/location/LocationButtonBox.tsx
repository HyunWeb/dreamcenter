import { PostLocation } from "@/api/postApi";
import { useTranslation } from "react-i18next";
import Button from "@/components/common/Button";
import { MapStore, useAlertStore } from "@/store/userStore";
import React from "react";
import styled from "styled-components";
import { geocode } from "./geocode";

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

export default function LocationButtonBox() {
  const { t } = useTranslation();
  const { showAlert } = useAlertStore();
  const {
    setIsModalOpen,
    address,
    setEditPhone1,
    setEditPhone2,
    setEditOPDays,
    setEditStartTime,
    setEditEndTime,
    setEditAdress,
    phone1,
    phone2,
    OPDays,
    startTime,
    endTime,
  } = MapStore();

  const handleCancle = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async () => {
    const data = {
      address,
      phone1,
      phone2,
      OPDays,
      startTime,
      endTime,
    };
    try {
      if (!phone1.length) {
        showAlert(t("location.requireMainPhone"), "error");
        return;
      }
      const result = await geocode(address);
      const res = await PostLocation(data);
      if (res.message) {
        showAlert(t("common.savedOk"));
        setIsModalOpen(false);
        setEditAdress(address);
        setEditPhone1(phone1);
        setEditPhone2(phone2);
        setEditOPDays(OPDays);
        setEditStartTime(startTime);
        setEditEndTime(endTime);
      }
    } catch (err) {
      showAlert(t("location.invalidAddress"), "error");
    }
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
