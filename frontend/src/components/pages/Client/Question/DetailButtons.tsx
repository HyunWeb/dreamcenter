import { DeleteQuestion } from "@/api/postApi";
import { useTranslation } from "react-i18next";
import { useAlertStore, useUserStore } from "@/store/userStore";
import { AnswerData } from "@/types/forms";
import React, { SetStateAction } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

const Div = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
`;

const Wrap = styled.div`
  display: flex;
  gap: 10px;
`;

const Button = styled.button`
  background-color: #eaeaea;
  color: #888888;
  padding: 6px 20px;
  border-radius: 3px;
  border: none;
  font-size: 16px;
  box-sizing: border-box;
  line-height: 1.5;
  cursor: pointer;
  @media (max-width: 600px) {
    font-size: 14px;
    padding: 6px 12px;
  }
`;

const DeleteButton = styled(Button)`
  background-color: #c93e3e;
  color: white;
`;

const ConfirmButton = styled(Button)`
  background-color: white;
  color: #49b736;
  font-weight: 600;
  border: 1px solid #49b736;
`;
type Props = {
  ViewWriteAnswer: boolean;
  setVeiwWriteAnswer: React.Dispatch<SetStateAction<boolean>>;
  answer?: AnswerData;
  sns_id: string | undefined;
};
export default function DetailButtons({
  ViewWriteAnswer,
  setVeiwWriteAnswer,
  answer,
  sns_id,
}: Props) {
  const { t } = useTranslation();
  const { showAlert } = useAlertStore();
  const { id } = useParams<{ id: string }>();
  const naviagte = useNavigate();
  const { role, user_id } = useUserStore();
  const handleBack = () => {
    naviagte(-1);
  };

  const handleChange = () => {
    setVeiwWriteAnswer((prev) => !prev);
  };

  const handleDelete = async () => {
    if (!id) return;
    const res = await DeleteQuestion(id);

    if (res?.success) {
      showAlert(t("common.deleteDone"));
      naviagte(-1);
    }
  };
  return (
    <Div>
      <Button onClick={handleBack}>{t("common.back")}</Button>
      <Wrap>
        {role === "admin" && (
          <ConfirmButton onClick={handleChange}>
            {ViewWriteAnswer
              ? t("questions.cancelInput")
              : answer
              ? t("questions.editAnswer")
              : t("questions.addAnswer")}
          </ConfirmButton>
        )}
        {(sns_id === user_id || role === "admin") && (
          <DeleteButton onClick={handleDelete}>
            {t("questions.deleteQuestion")}
          </DeleteButton>
        )}
      </Wrap>
    </Div>
  );
}
