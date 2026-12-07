import { AnswerData } from "@/types/forms";
import { useTranslation } from "react-i18next";
import React from "react";
import styled from "styled-components";

const ASection = styled.section`
  background-color: #f8f8f8;
`;

const ATitle = styled.div`
  background-color: #f8f8f8;
  border-bottom: 1px solid #dddddd;
  padding: 20px 25px;
  display: flex;
  justify-content: space-between;

  .meta-Info {
    color: #888888;
    display: flex;
    gap: 12px;
  }
  @media (max-width: 1024px) {
    flex-direction: column;
    gap: 12px;
    padding: 20px;

    .meta-Info {
      font-size: 14px;
    }
  }
`;

const Amessage = styled.div`
  white-space: pre-line;
  font-size: 17px;
  line-height: 1.8;
  word-break: keep-all;
  overflow-wrap: break-word;
  padding: 36px 30px;
  @media (max-width: 1024px) {
    font-size: 15px;
    line-height: 1.7;
    padding: 20px 15px;
  }
`;
type Props = {
  answer: AnswerData;
};
export default function DetailAnswer({ answer }: Props) {
  const { t } = useTranslation();
  const dateObj = answer?.createdAt ? new Date(answer.createdAt) : null;
  const year = dateObj ? dateObj.getFullYear() : "";
  const month = dateObj ? String(dateObj.getMonth() + 1).padStart(2, "0") : "";
  const date = dateObj ? String(dateObj.getDate()).padStart(2, "0") : "";
  return (
    <ASection>
      <ATitle>
        <h2 className="Question_title">{t("questions.answerTitle")}</h2>
        <div className="meta-Info">
          <span>admin</span>
          <span>|</span>
          <span>{`${year}.${month}.${date}`}</span>
        </div>
      </ATitle>
      <Amessage>{answer.content}</Amessage>
    </ASection>
  );
}
