import { AlertType, useAlertStore } from "@/store/userStore";
import React from "react";
import styled from "styled-components";

const COLORS: Record<AlertType, string> = {
  success: "#49b736",
  error: "#C93E3E",
  info: "#888888",
};

const Div = styled.div<{ $visible: boolean; $type: AlertType }>`
  position: fixed;
  z-index: 100; /* 모달(95~96)보다 위에 보이도록 */
  top: ${(props) => (props.$visible ? "20px" : "0")};
  left: 50%;
  /* 숨길 때는 상자 높이만큼 화면 위로 올린다 (문구가 길어 상자가 커져도 완전히 가려짐) */
  transform: ${(props) =>
    props.$visible ? "translateX(-50%)" : "translate(-50%, calc(-100% - 10px))"};
  transition: top 0.4s ease, transform 0.4s ease;
  width: 400px;
  max-width: 400px;
  min-height: 60px; /* 문구가 길면(외국어, 필수 항목 목록 등) 상자가 늘어난다 */
  background-color: white;
  box-shadow: 0 2px 8px rgb(0 0 0 / 39%);
  border-radius: 8px;
  padding: 14px 16px;
  line-height: 1.4;
  box-sizing: border-box;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 500;
  border-bottom: 5px solid ${({ $type }: { $type: AlertType }) => COLORS[$type]};
  .AlertIcon {
    flex-shrink: 0;
    width: 25px;
    height: 25px;
    color: ${({ $type }: { $type: AlertType }) => COLORS[$type]};
  }
  @media (max-width: 1024px) {
    width: 90%;
    top: ${(props) => (props.$visible ? "75px" : "0")};
  }
`;

const Button = styled.button`
  margin-left: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: transparent;
  border: none;
  cursor: pointer;
  svg {
    width: 25px;
    height: 25px;
    color: #888888;
  }
`;

// Bootstrap Icons: check-circle-fill / x-circle-fill / info-circle-fill
const ICON_PATHS: Record<AlertType, string> = {
  success:
    "M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z",
  error:
    "M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M5.354 4.646a.5.5 0 1 0-.708.708L7.293 8l-2.647 2.646a.5.5 0 0 0 .708.708L8 8.707l2.646 2.647a.5.5 0 0 0 .708-.708L8.707 8l2.647-2.646a.5.5 0 0 0-.708-.708L8 7.293z",
  info: "M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2",
};

export default function CustomAlert() {
  const { message, alertType, isVisible, hideAlert } = useAlertStore();
  const handleClose = () => {
    hideAlert();
  };
  return (
    <Div $visible={isVisible} $type={alertType} role="alert">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        fill="currentColor"
        className="AlertIcon"
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        <path d={ICON_PATHS[alertType]} />
      </svg>
      {message}
      <Button onClick={handleClose}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="currentColor"
          className="bi bi-x"
          viewBox="0 0 16 16"
        >
          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
        </svg>
      </Button>
    </Div>
  );
}
