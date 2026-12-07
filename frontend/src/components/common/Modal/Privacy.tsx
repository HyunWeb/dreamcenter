import React from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

const Intro = styled.p`
  font-size: 15px;
  line-height: 1.6;
  color: #555555;
  margin-bottom: 20px;
`;

// 왼쪽 항목명, 오른쪽 내용의 안내표
const Table = styled.dl`
  border-top: 2px solid #49b736;

  div {
    display: flex;
    border-bottom: 1px solid #eeeeee;
  }

  dt {
    flex-shrink: 0;
    width: 150px;
    padding: 16px;
    background-color: #f7faf6;
    font-size: 15px;
    font-weight: 600;
    color: #333333;
  }

  dd {
    flex: 1;
    padding: 16px;
    font-size: 15px;
    line-height: 1.6;
    color: #333333;
  }

  em {
    font-style: normal;
    font-weight: 700;
    color: #2f8a20;
  }

  @media (max-width: 1024px) {
    div {
      flex-direction: column;
    }
    dt {
      width: auto;
      padding: 10px 14px;
      font-size: 14px;
    }
    dd {
      padding: 10px 14px 14px;
      font-size: 14px;
    }
  }
`;

export default function Privacy() {
  const { t } = useTranslation();
  return (
    <>
      <Intro>
        {t("privacy.intro")}
      </Intro>
      <Table>
        <div>
          <dt>{t("privacy.itemsLabel")}</dt>
          <dd>{t("privacy.items")}</dd>
        </div>
        <div>
          <dt>{t("privacy.purposeLabel")}</dt>
          <dd>{t("privacy.purpose")}</dd>
        </div>
        <div>
          <dt>{t("privacy.retentionLabel")}</dt>
          <dd>
            <em>{t("privacy.retention")}</em>
          </dd>
        </div>
        <div>
          <dt>{t("privacy.refusalLabel")}</dt>
          <dd>{t("privacy.refusal")}</dd>
        </div>
      </Table>
    </>
  );
}
