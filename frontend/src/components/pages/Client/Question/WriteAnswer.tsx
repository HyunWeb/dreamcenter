import { PostAnswerSubmit } from "@/api/postApi";
import { useTranslation } from "react-i18next";
import Button from "@/components/common/Button";
import { useAlertStore } from "@/store/userStore";
import { AnswerData } from "@/types/forms";
import React, { SetStateAction, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";

const ATitle = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 20px 25px;
  border-top: 1px solid #111111;
  border-bottom: 1px solid #111111;
  margin-top: 60px;
  .Answer_title {
    font-size: 24px;
    font-weight: 700;
  }

  .meta-Info {
    color: #888888;
    display: flex;
    gap: 12px;
  }
`;

const AMessage = styled.div`
  padding: 50px;
  display: flex;
  width: 100%;
  box-sizing: border-box;
  border-bottom: 1px solid #dddddd;

  label {
    line-height: 44px;
    font-size: 18px;
    font-weight: 500;
    width: 20%;
    display: block;
    text-align: left;
  }

  textarea {
    flex-grow: 1;
    height: 400px;
    padding: 17px 0 0 19px;
    border: 1px solid #dddddd;
    font-size: 16px;
    width: 100%;
  }
  @media (max-width: 1024px) {
    flex-direction: column;
    padding: 0;
    label {
      width: 100%;
    }
    textarea {
      box-sizing: border-box;
      height: 200px;
    }
  }
`;
const AButtonBox = styled.div`
  display: flex;
  gap: 24px;
  justify-content: center;
  align-items: center;
  margin-top: 70px;
`;
const StyleButton = styled(Button)`
  padding: 15px 45px;
  font-size: 16px;
  border-radius: 8px;
`;

const Section = styled.div`
  margin-bottom: 140px;
`;
interface Props {
  setVeiwWriteAnswer: React.Dispatch<SetStateAction<boolean>>;
  answer?: AnswerData;
}
export default function WriteAnswer({ setVeiwWriteAnswer, answer }: Props) {
  const { t } = useTranslation();
  const { showAlert } = useAlertStore();
  const { id } = useParams<{ id: string }>();
  const [message, setMessage] = useState("");

  // 이미 답변이 있는 경우 가져와서 텍스트 창에 붙이기
  useEffect(() => {
    setMessage(answer?.content || "");
  }, [answer]);

  const hancleCancle = () => {
    showAlert(t("questions.answerClosed"), "info");
    setVeiwWriteAnswer(false);
  };

  const handleAnserSubmit = async () => {
    if (!id) return;
    const res = await PostAnswerSubmit(id, message);

    if (res.success) {
      showAlert(t("questions.answerSaved"));
      setVeiwWriteAnswer(false);
    }
  };

  const handleChangeMessage = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  };
  return (
    <Section>
      <ATitle>
        <h2 className="Answer_title">{t("questions.writeAnswer")}</h2>
      </ATitle>
      <AMessage>
        <label htmlFor="answer">{t("questions.answerLabel")}</label>
        <textarea
          name="answer"
          id="answer"
          placeholder={t("common.enterContentDot")}
          value={message}
          onChange={(e) => handleChangeMessage(e)}
        />
      </AMessage>
      <AButtonBox>
        <StyleButton
          name={t("common.cancel")}
          Bgcolor="grey"
          TitleColor="darkGrey"
          onClick={hancleCancle}
        />
        <StyleButton
          name={t("common.register")}
          Bgcolor="green"
          TitleColor="white"
          onClick={handleAnserSubmit}
        />
      </AButtonBox>
    </Section>
  );
}
