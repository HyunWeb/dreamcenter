import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { FooterStore, MapStore } from "@/store/userStore";

import { GetFooter, GetLocation } from "@/api/postApi";
import FormRow from "@/components/pages/Client/Reservation/InputGroup/FormRow";
import LocationButtonBox from "@/components/pages/Client/location/LocationButtonBox";
import FooterButtonBox from "./FooterButtonBox";

const Div = styled.div`
  position: fixed;
  z-index: 100;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 880px;
  background-color: white;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  border-radius: 20px;
  text-align: center;
  padding: 60px 40px;
  box-sizing: border-box;
  overflow: auto;
  scrollbar-width: none;

  h2 {
    padding-bottom: 44px;
    border-bottom: 1px solid #dddddd;
  }

  .Info {
    font-size: 14px;
    color: #888888;
    display: block;
    text-align: left;
  }

  @media (max-width: 1024px) {
    width: 90%;
    background-color: white;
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

const SingleInput = styled.input`
  height: 40px;
  width: 100%;
  border: 1px solid #dddddd;
  padding-left: 10px;
  font-size: 16px;

  @media (max-width: 1024px) {
    box-sizing: border-box;
    font-size: 15px;
  }
`;

export default function FooterModal() {
  const { t } = useTranslation();
  const { description, setDescription, footerTitle, setFooterTitle } =
    FooterStore();
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFooterTitle(e.target.value);
  };

  useEffect(() => {
    const fetchData = async () => {
      const res = await GetFooter();
      if (res.result) {
        setFooterTitle(res.result.title);
        setDescription(res.result.description);
      } else {
        setFooterTitle(t("footer.defaultTitle"));
        setDescription(t("footer.defaultDescription"));
      }
    };
    fetchData();
  }, []);

  return (
    <Div>
      <h2 className="Section-title">{t("footer.editTitle")}</h2>
      <Section>
        <FormRow
          htmlFor="title"
          label={t("footer.titleLabel")}
          required={true}
          NeedWrapper={false}
        >
          <SingleInput
            type="text"
            id="title"
            name="title"
            placeholder={t("footer.titlePlaceholder")}
            required
            value={footerTitle}
            onChange={handleTitleChange}
          />
        </FormRow>
        <FormRow
          htmlFor="description"
          label={t("footer.descriptionLabel")}
          required={true}
          NeedWrapper={false}
        >
          <Textarea
            value={description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setDescription(e.target.value)
            }
            name="description"
            id="description"
            placeholder={t("footer.descriptionPlaceholder")}
          />
        </FormRow>
      </Section>
      <FooterButtonBox />
    </Div>
  );
}
