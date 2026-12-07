import React from "react";
import styled from "styled-components";

const Inputdiv = styled.div`
  margin-bottom: 24px;
  display: flex;
  column-gap: 8px; /* 항목 이름이 길어도 입력칸에 붙지 않게 */
  width: 100%;
  .custom1 {
    gap: 10px;
  }

  @media (max-width: 1024px) {
    flex-direction: column;
    margin-bottom: 10px;
  }

  /* 필수 항목을 비운 채 제출했을 때 강조 */
  &.invalid label {
    color: #d93025;
  }
  &.invalid input,
  &.invalid select,
  &.invalid textarea {
    border-color: #d93025;
    background-color: #fff6f5;
  }
`;

// 항목 이름이 길면(외국어 등) 입력칸 밑으로 밀려 가려지지 않고 줄을 바꾼다.
// 한 줄일 때는 입력칸(높이 44px)과 세로 가운데가 맞는다.
const Label = styled.label`
  line-height: 24px;
  padding: 10px 0; /* 24 + 10 + 10 = 입력칸 높이 44px */
  font-size: 18px;
  font-weight: 500;
  width: 20%;
  min-width: 180px;
  flex-shrink: 0;
  box-sizing: border-box;
  display: block;
  text-align: left;
  word-break: keep-all;

  @media (max-width: 1024px) {
    font-size: 15px;
    min-width: 100px;
    width: 100%; /* 모바일은 항목 이름이 입력칸 위에 따로 놓이므로 가로 전체 사용 */
  }
`;

const Wrapper = styled.div`
  width: 100%;
  max-width: 326px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
`;
interface FormRowProps {
  htmlFor: string;
  label: string;
  required: boolean;
  children: React.ReactNode;
  NeedWrapper?: boolean;
  invalid?: boolean;
}

export default function FormRow({
  htmlFor,
  label,
  required,
  children,
  NeedWrapper = true,
  invalid = false,
}: FormRowProps) {
  return (
    <Inputdiv className={invalid ? "invalid" : undefined}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="required">*</span>}
      </Label>
      {NeedWrapper ? <Wrapper>{children}</Wrapper> : <>{children}</>}
    </Inputdiv>
  );
}
