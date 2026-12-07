import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import FormRow from "../Reservation/InputGroup/FormRow";
import TitleInputGroup from "./TitleInputGroup";
import SubTitleInputGroup from "./SubTitleInputGroup";
import { MainStore } from "@/store/userStore";
import ImgInputGroup from "../Reservation/InputGroup/ImgInputGroup";

import MainModalButtonBox from "./MainModalButtonBox";
import MainImgInput from "./MainImgInput";
import { GetMainAbout } from "@/api/postApi";
import { MainDataProps } from "@/types/forms";

const Div = styled.div`
  position: fixed;
  z-index: 100;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 880px;
  height: 850px;
  background-color: white;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  border-radius: 20px;
  text-align: center;
  padding: 60px 40px 0;
  box-sizing: border-box;
  overflow: auto;
  scrollbar-width: none;

  h2 {
    padding-bottom: 44px;
    border-bottom: 1px solid #dddddd;
  }

  @media (max-width: 1024px) {
    width: 90%;
    background-color: white;
    height: 90%;
    padding: 20px 20px;

    h2 {
      padding-bottom: 20px;
    }
  }
`;

const Section = styled.section`
  padding: 40px;

  @media (max-width: 1024px) {
    padding: 0;
    padding-top: 20px;
  }
`;
const Textarea = styled.textarea`
  flex-grow: 1;
  padding: 17px 0 0 19px;
  border: 1px solid #dddddd;
  font-size: 16px;
  min-height: 150px;
  @media (max-width: 1024px) {
    box-sizing: border-box;
    font-size: 15px;
    padding: 10px;
  }
`;
const Span = styled.span`
  color: #888888;
  @media (max-width: 1024px) {
    font-size: 14px;
  }
`;
export default function AboutModal() {
  const { t } = useTranslation();
  const { message, setMessage, setMainAbout, MainAbout, setTitle1, setTitle2 } =
    MainStore();
  useEffect(() => {
    const fetchMain = async () => {
      const res = await GetMainAbout();
      if (res.result) {
        setMainAbout(res.result); // 전체 데이터 저장
        setTitle1(res.result.title_main);
        setTitle2(res.result.title_sub);
        setMessage(res.result.content);
      }
    };
    fetchMain();
  }, []);

  return (
    <Div>
      <h2 className="Section-title">{t("main.heroEditTitle")}</h2>
      <Section>
        <FormRow
          htmlFor="title1"
          label={t("main.title1Label")}
          required={true}
          NeedWrapper={false}
        >
          <TitleInputGroup />
        </FormRow>
        <FormRow
          htmlFor="title2"
          label={t("main.title2Label")}
          required={true}
          NeedWrapper={false}
        >
          <SubTitleInputGroup />
        </FormRow>

        <FormRow
          htmlFor="Description"
          label={t("main.descriptionLabel")}
          required={true}
          NeedWrapper={false}
        >
          <Textarea
            value={message}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setMessage(e.target.value)
            }
            name="Description"
            id="Description"
            placeholder={t("main.contentPlaceholder")}
          />
        </FormRow>
        <FormRow
          htmlFor="photoUpload"
          label={t("main.photoLabel")}
          required={false}
          NeedWrapper={false}
        >
          <MainImgInput />
        </FormRow>
        <Span>{t("main.keepImageNote")}</Span>
        <MainModalButtonBox />
      </Section>
    </Div>
  );
}
