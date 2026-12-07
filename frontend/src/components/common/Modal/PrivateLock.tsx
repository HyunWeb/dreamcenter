import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { ControlModalStore, useAlertStore } from "@/store/userStore";
import { PostMatchPassword } from "@/api/postApi";
import { useNavigate } from "react-router-dom";
import ModalButtonBox from "../ModalButtonBox";
import LockIcon from "../LockIcon";

const Div = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  h1 {
    font-size: 24px;
    font-weight: 700;
    margin: 14px 0;
  }
  /* 안내 문장 + 굵은 부분은 화면 크기와 언어에 상관없이 두 줄로 나눈다 */
  p {
    font-size: 17px;
    font-weight: 400;
    line-height: 1.5;
    text-align: center;
    margin-bottom: 35px;
    span {
      display: block;
      font-weight: 700;
    }
  }
  @media (max-width: 1024px) {
    h1 {
      font-size: 20px;
    }
    p {
      font-size: 15px;
    }
  }
`;

const InputWrap = styled.div`
  display: flex;
  gap: 16px;
  input {
    width: 48px;
    height: 60px;
    font-size: 32px;
    text-align: center;
    border-radius: 11px;
    border: 2px solid #cecece;
  }
  @media (max-width: 1024px) {
    gap: 12px;
    input {
      width: 45px;
      height: 55px;
      font-size: 16px;
    }
  }
`;

export default function PrivateLock() {
  const { t } = useTranslation();
  const { showAlert } = useAlertStore();
  const [password, setPassword] = useState(["", "", "", ""]);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const { setViewModal, postId } = ControlModalStore();
  const navigate = useNavigate();

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const newPassword = [...password];
    newPassword[index] = value;
    setPassword(newPassword);

    if (value && index < 3) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  // 비밀번호가 맞으면 서버가 질문과 답변을 함께 보내준다.
  // 상세 페이지로 넘겨서 그대로 그린다. (상세 페이지는 비공개 글을 직접 받아올 수 없다)
  const handleSubmit = async () => {
    if (!postId) return;
    const Password = password.join("");
    const res = await PostMatchPassword(Password, postId);
    if (res?.match) {
      setViewModal(false);
      navigate(`/questions/${postId}`, {
        state: { question: res.question, answer: res.answer },
      });
    } else {
      showAlert(res?.message || t("privateLock.wrongPassword"), "error");
      setPassword(["", "", "", ""]);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && password[index] === "" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
    if (e.key === "Enter" && index === 3) {
      handleSubmit();
    }
  };
  return (
    <Div>
<LockIcon />
      <h1>{t("privateLock.title")}</h1>
      <p>
        {t("privateLock.descPrefix")}
        <span>{t("privateLock.descStrong")}</span>
      </p>
      <InputWrap>
        {password.map((num, i) => {
          return (
            <input
              key={i}
              type="password"
              maxLength={1}
              value={password[i]}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
            />
          );
        })}
      </InputWrap>
      <ModalButtonBox onSubmit={handleSubmit} />
    </Div>
  );
}
