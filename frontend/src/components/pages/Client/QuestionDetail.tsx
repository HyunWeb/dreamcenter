import { GetAnswer, GetQuestion } from "@/api/postApi";
import { useTranslation } from "react-i18next";
import PageHeader from "@/components/common/PageHeader";
import { AnswerData, QuestionData } from "@/types/forms";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import DetailQuestion from "./Question/DetailQuestion";
import DetailButtons from "./Question/DetailButtons";
import DetailAnswer from "./Question/DetailAnswer";
import WriteAnswer from "./Question/WriteAnswer";
import { ControlModalStore } from "@/store/userStore";
import Button from "@/components/common/Button";
import LockIcon from "@/components/common/LockIcon";

const Div = styled.div`
  margin-bottom: 170px;

  // 질문과 답변 모두 사용
  .Question_title {
    font-size: 24px;
    font-weight: 700;
  }

  @media (max-width: 1024px) {
    margin-bottom: 100px;
    .Question_title {
      font-size: 18px;
    }
  }
`;

const LockedBox = styled.div`
  max-width: 520px;
  margin: 80px auto 0;
  padding: 56px 32px 48px;
  border: 1px solid #e5e5e5;
  border-radius: 16px;
  background-color: #fafafa;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  h2 {
    font-size: 22px;
    font-weight: 700;
    margin: 20px 0 12px;
  }
  p {
    font-size: 16px;
    line-height: 1.7;
    color: #666666;
    word-break: keep-all;
  }
  .LockedButtons {
    display: flex;
    gap: 12px;
    margin-top: 32px;
  }
  .LockedButtons button {
    padding: 13px 32px;
    font-size: 16px;
    border-radius: 8px;
  }
  @media (max-width: 1024px) {
    margin-top: 40px;
    padding: 40px 20px 32px;
    h2 {
      font-size: 19px;
    }
    p {
      font-size: 14px;
    }
    .LockedButtons {
      width: 100%;
    }
    .LockedButtons button {
      flex: 1;
      padding: 12px 0;
      font-size: 15px;
    }
  }
`;

type UnlockedState = { question?: QuestionData; answer?: AnswerData | null };

export default function QuestionDetail() {
  const { t } = useTranslation();
  const [question, setQuestion] = useState<QuestionData>();
  const [answer, setAnswer] = useState<AnswerData>();
  const [ViewWriteAnswer, setVeiwWriteAnswer] = useState(false);
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { setViewModal, setPostId, setType } = ControlModalStore();
  // 비밀번호 확인이 필요한 비공개 글이면 true
  const [locked, setLocked] = useState(false);

  const openPasswordModal = () => {
    if (!id) return;
    setPostId(Number(id));
    setType("privateLock");
    setViewModal(true);
  };

  useEffect(() => {
    const handleGetQuestion = async () => {
      if (!id) return;
      // 비밀번호 확인을 통과하면 비밀번호 창이 질문·답변을 넘겨준다.
      const unlocked = location.state as UnlockedState | null;
      if (unlocked?.question && String(unlocked.question.id) === id) {
        setLocked(false);
        setQuestion(unlocked.question);
        setAnswer(unlocked.answer ?? undefined);
        return;
      }
      const question = await GetQuestion(id);
      if (question?.code === "PRIVATE") {
        setLocked(true);
        setQuestion(undefined);
        setAnswer(undefined);
        openPasswordModal();
        return;
      }
      setLocked(false);
      setQuestion(question?.result);
      const resultA = await GetAnswer(id);
      setAnswer(resultA?.result);
    };
    handleGetQuestion();
  }, [id, ViewWriteAnswer, location.state]);

  if (locked) {
    return (
      <Div>
        <PageHeader
          title={t("questions.detailTitle")}
          root={t("questions.pageTitle")}
          root1Url="/questions"
          root2={t("questions.detailTitle")}
        />
        <LockedBox>
          <LockIcon />
          <h2>{t("questions.locked.title")}</h2>
          <p>
            {t("questions.locked.line1")}
            <br />
            {t("questions.locked.line2")}
          </p>
          <div className="LockedButtons">
            <Button
              name={t("questions.locked.toList")}
              Bgcolor="grey"
              TitleColor="darkGrey"
              onClick={() => navigate("/questions")}
            />
            <Button
              name={t("questions.locked.enterPassword")}
              Bgcolor="green"
              TitleColor="white"
              onClick={openPasswordModal}
            />
          </div>
        </LockedBox>
      </Div>
    );
  }

  return (
    <Div>
      <PageHeader
        title={t("questions.detailTitle")}
        root={t("questions.pageTitle")}
        root1Url="/questions"
        root2={t("questions.detailTitle")}
      />
      <DetailButtons
        ViewWriteAnswer={ViewWriteAnswer}
        setVeiwWriteAnswer={setVeiwWriteAnswer}
        answer={answer}
        sns_id={question?.sns_id}
      />
      {question && <DetailQuestion question={question} />}
      {answer && <DetailAnswer answer={answer} />}
      {ViewWriteAnswer && (
        <WriteAnswer setVeiwWriteAnswer={setVeiwWriteAnswer} answer={answer} />
      )}
    </Div>
  );
}
