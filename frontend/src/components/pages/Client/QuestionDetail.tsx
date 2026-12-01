import { GetAnswer, GetQuestion } from "@/api/postApi";
import PageHeader from "@/components/common/PageHeader";
import { AnswerData, QuestionData } from "@/types/forms";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import styled from "styled-components";

import DetailQuestion from "./Question/DetailQuestion";
import DetailButtons from "./Question/DetailButtons";
import DetailAnswer from "./Question/DetailAnswer";
import WriteAnswer from "./Question/WriteAnswer";
import { ControlModalStore } from "@/store/userStore";
import Button from "@/components/common/Button";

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
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 80px 0;
  font-size: 17px;
  .LockedButtons {
    display: flex;
    gap: 16px;
    align-items: center;
  }
  @media (max-width: 1024px) {
    padding: 50px 0;
    font-size: 15px;
  }
`;

type UnlockedState = { question?: QuestionData; answer?: AnswerData | null };

export default function QuestionDetail() {
  const [question, setQuestion] = useState<QuestionData>();
  const [answer, setAnswer] = useState<AnswerData>();
  const [ViewWriteAnswer, setVeiwWriteAnswer] = useState(false);
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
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
          title="질문확인"
          root="질문게시판"
          root1Url="/questions"
          root2="질문확인"
        />
        <LockedBox>
          <p>비공개 질문입니다. 비밀번호를 입력해야 볼 수 있습니다.</p>
          <div className="LockedButtons">
            <Button
              name="비밀번호 입력"
              Bgcolor="green"
              TitleColor="white"
              onClick={openPasswordModal}
            />
            <Link to="/questions">목록으로</Link>
          </div>
        </LockedBox>
      </Div>
    );
  }

  return (
    <Div>
      <PageHeader
        title="질문확인"
        root="질문게시판"
        root1Url="/questions"
        root2="질문확인"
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
