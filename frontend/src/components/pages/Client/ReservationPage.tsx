import PageHeader from "@/components/common/PageHeader";
import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import TabSwitch from "./About&Office/TabSwitch";
import { useUserStore } from "@/store/userStore";
import { useNavigate } from "react-router-dom";
import MyListSection from "./Reservation/MyListSection";
import FormSection from "./Reservation/FormSection";
import PageCountUI from "@/components/common/PageCountUI";
import { FormData } from "@/types/forms";
import SeoHead from "@/components/common/SeoHead";

const Div = styled.div`
  text-align: center;
  margin-bottom: 170px;
  display: flex;
  flex-direction: column;
  @media (max-width: 1024px) {
    margin-bottom: 50px;
  }
`;

export default function ReservationPage() {
  const { t } = useTranslation();
  const [selectTab, setSelectTab] = useState(true);
  const [form, setForm] = useState<FormData[]>([]);

  return (
    <Div>
      <SeoHead
        title={t("seo.reservation.title")}
        description={t("seo.reservation.description")}
        path="/reservation"
      />
      <PageHeader
        title={t("reservation.pageTitle")}
        root={t("reservation.pageTitle")}
        root1Url="/reservation"
        root2={
          selectTab ? t("reservation.pageTitle") : t("reservation.myListTitle")
        }
      />
      <TabSwitch
        Title1={t("reservation.pageTitle")}
        Title2={t("reservation.myListTitle")}
        selectTab={selectTab}
        setSelectTab={setSelectTab}
      />
      {selectTab ? (
        <FormSection setSelectTab={setSelectTab} />
      ) : (
        <MyListSection form={form} setForm={setForm} />
      )}

      {!selectTab && (
        <PageCountUI<FormData>
          form={form}
          setForm={setForm}
          type={"mySubmitList"}
        />
      )}
    </Div>
  );
}
