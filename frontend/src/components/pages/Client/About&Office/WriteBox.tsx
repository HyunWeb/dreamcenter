import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import TabSwitch from "./TabSwitch";
import Wysiwyg from "./Wysiwyg";
import Button from "../../../common/Button";
import { useAlertStore, WriteAboutStore } from "@/store/userStore";
import {
  GetAboutWrite,
  GetOfficeWrite,
  PostAboutWrite,
  PostOfficeWrite,
} from "@/api/postApi";
import { useLocation } from "react-router-dom";

const WriteSection = styled.section`
  margin-bottom: 120px;
`;

const ButtonWrap = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
`;

export default function WriteBox() {
  const { t } = useTranslation();
  const { showAlert } = useAlertStore();
  const [selectTab, setSelectTab] = useState(true);
  const {
    content,
    setContent,
    setEditSection,
    aboutTextData,
    setAboutTextData,
  } = WriteAboutStore();
  const location = useLocation();

  const CancleHandler = () => {
    setContent("");
    setEditSection(true);
  };

  const submitHandler = async () => {
    setEditSection(true);

    if (location.pathname.includes("/about")) {
      await PostAboutWrite(content);
    } else if (location.pathname.includes("/office")) {
      await PostOfficeWrite(content);
    }

    let res;
    if (location.pathname.includes("/about")) {
      res = await GetAboutWrite();
    } else if (location.pathname.includes("/office")) {
      res = await GetOfficeWrite();
    }

    setAboutTextData(res.result.content);
    showAlert(t("common.editDone"));
  };
  return (
    <WriteSection>
      <TabSwitch
        selectTab={selectTab}
        setSelectTab={setSelectTab}
        Title1={t("contentEdit.write")}
        Title2={t("contentEdit.preview")}
      />
      {selectTab ? (
        <Wysiwyg content={content} setContent={setContent} />
      ) : (
        <div
          className="editor-preview"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      )}
      <ButtonWrap>
        <Button
          name={t("common.cancel")}
          Bgcolor="grey"
          TitleColor="black"
          onClick={CancleHandler}
        />
        <Button
          name={t("common.register")}
          Bgcolor="green"
          TitleColor="white"
          onClick={submitHandler}
        />
      </ButtonWrap>
    </WriteSection>
  );
}
