import React, { SetStateAction, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import "react-datepicker/dist/react-datepicker.css";

import UserIdInputGroup from "./InputGroup/UserIdInputGroup";
import FormRow from "./InputGroup/FormRow";
import NameInputGroup from "./InputGroup/NameInputGroup";
import PhoneInputGroup from "./InputGroup/PhoneInputGroup";
import DateInputGroup from "./InputGroup/DateInputGroup";
import AgeInputGroup from "./InputGroup/AgeInputGroup";
import SchoolInputGroup from "./InputGroup/SchoolInputGroup";
import AdmissionInputGroup from "./InputGroup/AdmissionInputGroup";
import RecommenderInputGroup from "./InputGroup/RecommenderInputGroup";
import ImgInputGroup from "./InputGroup/ImgInputGroup";
import {
  ControlModalStore,
  ReservationInputStore,
  useAlertStore,
} from "@/store/userStore";
import { PostReservation } from "@/api/postApi";

const Description = styled.p`
  line-height: 1.5;
  font-weight: 500;
  font-size: 15px;
  margin-bottom: 30px;
  @media (max-width: 1024px) {
    font-size: 14px;
  }
`;

const Form = styled.form`
  position: relative;
  display: flex;
  justify-content: center;

  width: 100%;
  @media (max-width: 1024px) {
    /* justify-content: flex-start; */
    display: block;
  }
`;
const Fieldset = styled.fieldset`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  padding: 0px 150px;
  @media (max-width: 1024px) {
    padding: 0;
  }
`;

const Span = styled.span`
  display: block;
  margin-bottom: 34px;
  text-align: left;
  @media (max-width: 1024px) {
    line-height: 1.6;
    width: 100%;
  }
`;

const Textarea = styled.textarea`
  flex-grow: 1;
  height: 400px;
  padding: 17px 0 0 19px;
  border: 1px solid #dddddd;
  font-size: 16px;
  @media (max-width: 1024px) {
    height: 200px;
  }
`;

const AgreeLabel = styled.label`
  box-sizing: border-box;
  position: relative;
  margin-top: 38px;
  align-self: center;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  width: 100%;
  /* border-top: 1px solid #dddddd; */
  padding: 38px;

  input {
    width: 16px;
    height: 16px;
  }

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100vw;
    max-width: 1200px;
    height: 1px;
    background-color: #dddddd;
  }

  @media (max-width: 1024px) {
    padding: 20px;
  }
`;

const SubmitButton = styled.button`
  padding: 15px 60px;
  color: white;
  background-color: #49b736;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  margin-bottom: 178px;
  font-size: 16px;
  @media (max-width: 1024px) {
    margin-bottom: 0;
  }
`;

const PrivacyBox = styled.div`
  display: flex;
  align-self: center;
  justify-content: center;
  align-items: center;

  button {
    color: #888888;
    padding: 0;
    line-height: 16px;
    background-color: transparent;
    border: none;
    border-bottom: 1px solid #888888;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    margin-top: 38px;
    flex-shrink: 0;
  }

  /* 동의하지 않고 제출했을 때 강조 */
  &.invalid label {
    color: #d93025;
  }
  &.invalid input[type="checkbox"] {
    outline: 2px solid #d93025;
    outline-offset: 2px;
  }
`;
type props = {
  setSelectTab: React.Dispatch<SetStateAction<boolean>>;
};
export default function FormSection({ setSelectTab }: props) {
  const { t } = useTranslation();
  const { setViewModal, setType } = ControlModalStore();
  const { showAlert } = useAlertStore();
  const {
    setMessage,
    setAgreePrivacy,
    message,
    agreePrivacy,
    userId,
    name,
    phone,
    date,
    time,
    age,
    school,
    admission,
    recommender,
    file,
    resetForm,
  } = ReservationInputStore();

  const handleAgreePrivacy = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAgreePrivacy(e.target.checked);
  };

  // 필수 항목 검사. focusId는 비어 있을 때 커서를 옮길 입력칸.
  const requiredChecks: {
    key: string;
    label: string;
    ok: boolean;
    focusId: string;
  }[] = [
    {
      key: "name",
      label: t("reservation.fields.name"),
      ok: name.trim() !== "",
      focusId: "name",
    },
    {
      key: "phone",
      label: t("reservation.fields.phone"),
      ok: phone.length === 13,
      focusId: "phone1",
    },
    {
      key: "date",
      label: t("reservation.fields.date"),
      ok: date !== "" && time !== "",
      focusId: date === "" ? "consultDate" : "consultTime",
    },
    {
      key: "age",
      label: t("reservation.fields.age"),
      ok: age !== "",
      focusId: "age",
    },
    {
      key: "school",
      label: t("reservation.fields.school"),
      ok: school.trim() !== "",
      focusId: "school",
    },
    {
      key: "admission",
      label: t("reservation.fields.admission"),
      ok: admission !== "",
      focusId: "admissionType",
    },
    {
      key: "agreePrivacy",
      label: t("reservation.fields.agreePrivacy"),
      ok: agreePrivacy,
      focusId: "agreePrivacy",
    },
  ];
  const [invalidKeys, setInvalidKeys] = useState<string[]>([]);
  const isInvalid = (key: string) => invalidKeys.includes(key);

  // 강조된 칸을 채우면 그 칸의 강조를 바로 지운다.
  useEffect(() => {
    if (invalidKeys.length === 0) return;
    setInvalidKeys((prev) =>
      prev.filter((key) => !requiredChecks.find((c) => c.key === key)?.ok)
    );
  }, [name, phone, date, time, age, school, admission, agreePrivacy]);

  const handleSubmit = async () => {
    const missing = requiredChecks.filter((c) => !c.ok);
    if (missing.length > 0) {
      setInvalidKeys(missing.map((c) => c.key));
      showAlert(
        t("reservation.requiredMissing", {
          fields: missing.map((c) => c.label).join(", "),
        }),
        "error"
      );
      const first = document.getElementById(missing[0].focusId);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus({ preventScroll: true });
      return;
    }
    const formData = new FormData();

    formData.append("userId", userId);
    formData.append("name", name);
    formData.append("phone", phone);
    formData.append("date", date);
    formData.append("time", time);
    formData.append("age", age);
    formData.append("school", school);
    formData.append("admission", admission);
    formData.append("recommender", recommender);
    formData.append("message", message);
    formData.append("agreePrivacy", String(agreePrivacy));
    file.forEach(({ file }) => {
      formData.append("images", file);
    });
    const res = await PostReservation(formData);
    // 실패하면 입력한 내용을 지우지 않고 그대로 둔다.
    if (!res) {
      showAlert(t("reservation.submitFailed"), "error");
      return;
    }
    showAlert(t("reservation.submitted"));
    resetForm();
    setSelectTab(false);
  };

  const handlePrivacy = () => {
    setViewModal(true);
    setType("privacy");
  };

  return (
    <div>
      <Description className="description">
        {t("reservation.descLine1")}
        <br />
        {t("reservation.descLine2")}
      </Description>
      <Form>
        <Fieldset>
          <FormRow htmlFor="userId" label={t("common.writer")} required={true}>
            <UserIdInputGroup type="readOnly" />
          </FormRow>

          <FormRow
            htmlFor="name"
            label={t("reservation.fields.name")}
            required={true}
            invalid={isInvalid("name")}
          >
            <NameInputGroup />
          </FormRow>

          <FormRow
            htmlFor="phone1"
            label={t("reservation.fields.phone")}
            required={true}
            invalid={isInvalid("phone")}
          >
            <PhoneInputGroup />
          </FormRow>

          <FormRow
            htmlFor="consultDate"
            label={t("reservation.fields.date")}
            required={true}
            invalid={isInvalid("date")}
          >
            <DateInputGroup />
          </FormRow>

          <FormRow
            htmlFor="age"
            label={t("reservation.fields.age")}
            required={true}
            invalid={isInvalid("age")}
          >
            <AgeInputGroup />
          </FormRow>

          <FormRow
            htmlFor="school"
            label={t("reservation.fields.school")}
            required={true}
            invalid={isInvalid("school")}
          >
            <SchoolInputGroup />
          </FormRow>

          <FormRow
            htmlFor="admissionType"
            label={t("reservation.fields.admission")}
            required={true}
            invalid={isInvalid("admission")}
          >
            <AdmissionInputGroup />
          </FormRow>

          <Span className="description">
            {t("reservation.transferNote")}
          </Span>

          <FormRow
            htmlFor="recommender"
            label={t("reservation.fields.recommender")}
            required={false}
          >
            <RecommenderInputGroup />
          </FormRow>

          <FormRow
            htmlFor="inquiry"
            label={t("reservation.fields.message")}
            required={false}
            NeedWrapper={false}
          >
            <Textarea
              value={message}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setMessage(e.target.value)
              }
              name="inquiry"
              id="inquiry"
              placeholder={t("common.contentPlaceholder")}
            />
          </FormRow>

          <FormRow
            htmlFor="photoUpload"
            label={t("reservation.fields.photo")}
            required={false}
            NeedWrapper={false}
          >
            <ImgInputGroup />
          </FormRow>

          <PrivacyBox className={isInvalid("agreePrivacy") ? "invalid" : undefined}>
            <AgreeLabel>
              <input
                type="checkbox"
                id="agreePrivacy"
                name="agreePrivacy"
                required
                checked={agreePrivacy}
                onChange={handleAgreePrivacy}
              />
              {t("reservation.agreePrivacy")}
              {/* <a href="/privacy" target="_blank" rel="noopener noreferrer">
              내용 보기
            </a> */}
            </AgreeLabel>
            <button type="button" onClick={handlePrivacy}>
              {t("reservation.viewPrivacy")}
            </button>
          </PrivacyBox>
        </Fieldset>
      </Form>
      <SubmitButton onClick={handleSubmit}>{t("common.register")}</SubmitButton>
    </div>
  );
}
