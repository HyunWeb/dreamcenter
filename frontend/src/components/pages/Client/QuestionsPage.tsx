import PageHeader from "@/components/common/PageHeader";
import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import TableForm from "./Reservation/TableForm";
import Button from "@/components/common/Button";
import { Link, useNavigate } from "react-router-dom";
import PageCountUI from "@/components/common/PageCountUI";
import { QuestionData } from "@/types/forms";
import QTableLIstItems from "./Question/QTableLIstItems";
import ModalUI from "@/components/common/Modal/ModalUI";
import {
  ControlModalStore,
  SearchStore,
  useUserStore,
} from "@/store/userStore";
import Search from "./Question/Search";
import SeoHead from "@/components/common/SeoHead";

const Div = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-bottom: 170px;
`;

const ButtonWrap = styled.div`
  margin-top: 20px;
  text-align: right;
`;

const TableDiv = styled.div`
  @media (max-width: 1024px) {
    width: 100%;
    overflow-x: auto;
  }
`;

export default function QuestionsPage() {
  const { t } = useTranslation();
  const { isLogin } = useUserStore();
  const { viewModal } = ControlModalStore();
  const [form, setForm] = useState<QuestionData[]>([]);
  const { searchList, setSearchList } = SearchStore();
  const navigate = useNavigate();
  useEffect(() => {
    setSearchList(false);
    return () => setSearchList(false); // cleanup
  }, []);

  return (
    <Div>
      <SeoHead
        title={t("seo.questions.title")}
        description={t("seo.questions.description")}
        path="/questions"
      />
      <PageHeader
        title={t("questions.pageTitle")}
        root={t("questions.pageTitle")}
      />
      <Search setForm={setForm} />
      <TableDiv>
        <TableForm<QuestionData>
          form={form}
          headers={[
            t("common.number"),
            t("common.titleLabel"),
            t("common.writer"),
            t("common.registeredAt"),
            t("questions.answerStatus"),
          ]}
        >
          {form.map((form, index) => {
            return <QTableLIstItems form={form} key={index} orderNum={index} />;
          })}
        </TableForm>
      </TableDiv>
      <ButtonWrap>
        <Link to={`/questions/write`}>
          <Button name={t("questions.write")} Bgcolor="green" TitleColor="white" />
        </Link>
      </ButtonWrap>

      {searchList ? (
        <PageCountUI<QuestionData>
          type="SearchList"
          form={form}
          setForm={setForm}
        />
      ) : (
        <PageCountUI<QuestionData>
          type="QuestionSubmitList"
          form={form}
          setForm={setForm}
        />
      )}
    </Div>
  );
}
