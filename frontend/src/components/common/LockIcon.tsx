import React from "react";
import styled from "styled-components";

// 비공개 질문 표시용 자물쇠 아이콘 (비밀번호 창, 잠금 안내 화면에서 함께 사용)
const Circle = styled.div`
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: rgba(73, 183, 54, 0.29);
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  svg {
    position: relative;
    width: 30px;
    height: 30px;
  }

  &::before {
    content: "";
    width: 48px;
    height: 48px;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: rgba(73, 183, 54, 0.29);
    border-radius: 50%;
  }
`;

export default function LockIcon() {
  return (
    <Circle aria-hidden="true">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        fill="currentColor"
        viewBox="0 0 16 16"
      >
        <path
          fillRule="evenodd"
          d="M8 0a4 4 0 0 1 4 4v2.05a2.5 2.5 0 0 1 2 2.45v5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 13.5v-5a2.5 2.5 0 0 1 2-2.45V4a4 4 0 0 1 4-4M4.5 7A1.5 1.5 0 0 0 3 8.5v5A1.5 1.5 0 0 0 4.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 11.5 7zM8 1a3 3 0 0 0-3 3v2h6V4a3 3 0 0 0-3-3"
        />
      </svg>
    </Circle>
  );
}
