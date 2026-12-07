import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getNews } from "../../../api/postApi";

import styled from "styled-components";
import NewsCard from "./News/NewsCard";
import PageHeader from "../../common/PageHeader";
import { useAlertStore, useUserStore } from "@/store/userStore";
import SeoHead from "@/components/common/SeoHead";

interface NewsDataProps {
  date: string;
  description: string;
  img: string;
  link: string;
  title: string;
}

const Div = styled.div`
  display: flex;
  flex-direction: column;
  text-align: center;
  h2 {
    margin-bottom: 12px;
  }
  button {
    align-self: flex-end;
    background-color: #49b736;
    font-size: 16px;
    font-weight: 400;
    color: white;
    padding: 12px 40px;
    border: none;
    cursor: pointer;
    margin-bottom: 60px;
    @media (max-width: 1024px) {
      padding: 10px 15px;
      font-size: 14px;
      margin-bottom: 20px;
    }
  }
`;
const Section = styled.section`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-evenly;

  margin-top: 70px;
  margin-bottom: 120px;
  @media (max-width: 1024px) {
    flex-wrap: nowrap;
    flex-direction: column;
    margin-top: 0;
  }
`;
export default function NewsPage() {
  const { t } = useTranslation();
  const { showAlert } = useAlertStore();
  const [newsList, setNewsList] = useState<NewsDataProps[]>([]);
  const { role } = useUserStore();

  // 성공하면 true
  const fetchNews = async () => {
    const res = await getNews();
    setNewsList((res?.message ?? []).slice(0, 9));
    return !res?.error;
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleSyncClick = async () => {
    const ok = await fetchNews(); // 동일 함수 재사용
    if (ok) showAlert(t("news.syncDone"));
    else showAlert(t("news.syncFailed"), "error");
  };

  return (
    <Div>
      <SeoHead
        title={t("seo.news.title")}
        description={t("seo.news.description")}
        path="/news"
      />
      <PageHeader title={t("news.pageTitle")} root={t("news.pageTitle")} />

      {role === "admin" && (
        <button onClick={handleSyncClick}>{t("news.syncButton")}</button>
      )}
      <Section>
        {newsList &&
          newsList?.map((item, index) => {
            return <NewsCard key={index} {...item} />;
          })}
      </Section>
    </Div>
  );
}
