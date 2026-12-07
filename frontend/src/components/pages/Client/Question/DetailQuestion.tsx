import { QuestionData } from "@/types/forms";
import { useTranslation } from "react-i18next";
import React from "react";
import styled from "styled-components";

const QTitle = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 20px 25px;
  border-top: 1px solid #111111;
  border-bottom: 1px solid #111111;
  margin-top: 60px;

  .meta-Info {
    color: #888888;
    display: flex;
    gap: 12px;
  }
  @media (max-width: 1024px) {
    flex-direction: column;
    gap: 12px;
    .Question_title {
      font-size: 20px;
    }
    .meta-Info {
      font-size: 14px;
    }
  }
`;

// 본문 가독성: 줄 간격, 작성자가 넣은 줄바꿈 유지, 단어 중간에서 줄이 끊기지 않게
const QMessage = styled.div`
  padding: 36px 30px;
  border-bottom: 1px solid #dddddd;
  font-size: 17px;
  line-height: 1.8;
  white-space: pre-line;
  word-break: keep-all;
  overflow-wrap: break-word;
  @media (max-width: 1024px) {
    padding: 20px 15px;
    font-size: 15px;
    line-height: 1.7;
  }
`;
const QImage = styled.div`
  margin: 40px 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  img {
    max-width: 100%;
  }
  @media (max-width: 1024px) {
    margin: 24px 0;
    img {
      width: 100%;
    }
  }
`;
// 첨부 이미지가 없을 때 질문과 답변 사이 간격
const QSpacer = styled.div`
  height: 60px;
  @media (max-width: 1024px) {
    height: 30px;
  }
`;

type Props = {
  question: QuestionData;
};

export default function DetailQuestion({ question }: Props) {
  const { t } = useTranslation();
  const dateObj = question?.createdAt ? new Date(question.createdAt) : null;
  const year = dateObj ? dateObj.getFullYear() : "";
  const month = dateObj ? String(dateObj.getMonth() + 1).padStart(2, "0") : "";
  const date = dateObj ? String(dateObj.getDate()).padStart(2, "0") : "";
  return (
    <section>
      <QTitle>
        <h2 className="Question_title">{question?.title}</h2>
        <div className="meta-Info">
          <span>{question?.nickname}</span>
          <span>|</span>
          <span>{`${year}.${month}.${date}`}</span>
        </div>
      </QTitle>
      <QMessage>{question?.message}</QMessage>
      {question?.file?.length ? (
        <QImage>
          {question.file.map((item, index) => {
            return <img src={item} alt={t("questions.imageAlt")} key={index} />;
          })}
        </QImage>
      ) : (
        <QSpacer />
      )}
    </section>
  );
}
