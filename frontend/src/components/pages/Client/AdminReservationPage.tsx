import PageHeader from "@/components/common/PageHeader";
import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import ButtonWrap from "./Reservation/ButtonWrap";
import PageCountUI from "@/components/common/PageCountUI";
import { FormData } from "@/types/forms";
import { Navigate, useNavigate } from "react-router-dom";
import {
  ReservationMyListStore,
  useAlertStore,
  useUserStore,
} from "@/store/userStore";
import TableForm from "./Reservation/TableForm";
import Button from "@/components/common/Button";
import { ChangeChackState } from "@/api/postApi";
import TableListItem from "./Reservation/TableListItem";
import SeoHead from "@/components/common/SeoHead";

const Div = styled.div`
  text-align: center;
  margin-bottom: 170px;
`;

const Section = styled.section<{ $viewMode: string }>`
  margin-top: 50px;
  border-top: ${({ $viewMode }) =>
    $viewMode === "list" ? "none" : "1px solid #dddddd;"};
  border-bottom: ${({ $viewMode }) =>
    $viewMode === "list" ? "none" : "1px solid #dddddd;"};
`;

const Ul = styled.ul`
  text-align: left;
  padding: 50px 150px;
  box-sizing: border-box;

  li {
    border-bottom: 1px solid #dddddd;
  }

  /* 항목 이름 | 내용 두 칸. 내용이 길어도 항목 이름 아래로 감겨 들어가지 않는다. */
  .InfoRow {
    display: flex;
    align-items: baseline;
  }

  strong {
    font-size: 20px;
    font-weight: 600;
    display: inline-block;
    /* 오른쪽 16px은 항목 이름이 길어도(외국어) 값과 붙지 않게 하는 간격 */
    padding: 20px 16px 20px 0;
    box-sizing: border-box;
    min-width: 240px;
    max-width: 50%; /* 더 길면 이 너비에서 줄바꿈 */
    flex-shrink: 0;
    word-break: keep-all;
  }

  span {
    flex: 1;
    min-width: 0;
    padding: 20px 0;
    font-size: 16px;
    line-height: 1.7;
    white-space: pre-line;
    word-break: keep-all;
    overflow-wrap: break-word;
  }

  .PhotoRow {
    padding-bottom: 20px;
  }

  img {
    width: 100%;
    margin-top: 12px;
  }
  @media (max-width: 1024px) {
    padding: 20px 0;

    strong {
      font-size: 15px;
      min-width: 145px;
    }
    span {
      font-size: 14px;
    }
  }
`;

const StyleButton = styled(Button)`
  padding: 15px 45px;
  font-size: 16px;
  border-radius: 8px;
  @media (max-width: 1024px) {
    font-size: 14px;
    padding: 12px 30px;
  }
`;

const ButtonBox = styled.div`
  display: flex;
  gap: 24px;
  justify-content: center;
  align-items: center;
  margin-top: 70px;
`;
export default function AdminReservationPage() {
  const { t } = useTranslation();
  const { showAlert } = useAlertStore();
  const [form, setForm] = useState<FormData[]>([]);
  const { isLogin, role } = useUserStore();
  const navigate = useNavigate();
  const { viewMode, setViewMode } = ReservationMyListStore();
  const currentDetail = form.find((item) => item.id === viewMode[1]);
  const labelArray: { label: string; key: keyof FormData }[] = [
    { label: t("common.writer"), key: "userId" },
    { label: t("reservation.fields.name"), key: "name" },
    { label: t("reservation.fields.phone"), key: "phone" },
    { label: t("reservation.fields.date"), key: "date" },
    { label: t("reservation.fields.age"), key: "age" },
    { label: t("reservation.fields.schoolAdmin"), key: "school" },
    { label: t("reservation.fields.admission"), key: "admission" },
    { label: t("reservation.fields.recommender"), key: "recommender" },
    { label: t("reservation.fields.message"), key: "message" },
  ];
  useEffect(() => {
    if (!isLogin) {
      showAlert(t("common.loginRequired"), "error");
      navigate("/", { replace: true });
      return;
    }
    // 화면 차단은 편의용이고, 실제 데이터는 서버가 관리자만 내려준다.
    if (role !== "admin") {
      showAlert(t("common.adminOnly"), "error");
      navigate("/", { replace: true });
      return;
    }
    setViewMode(["list", 0]);
  }, []);

  if (!isLogin || role !== "admin") return null;

  const handleViewMode = () => {
    setViewMode(["list", 0]);
  };

  const handleCheck = async () => {
    if (!currentDetail) return;
    const res = await ChangeChackState(currentDetail?.id);
    setViewMode(["list", 0]);
    showAlert(t("reservation.toggled"));
  };
  return (
    <Div>
      <SeoHead
        title={t("seo.adminReservation.title")}
        description={t("seo.adminReservation.description")}
        path="/adminReservation"
        noindex
      />
      <PageHeader
        title={t("reservation.adminTitle")}
        root={t("reservation.adminTitle")}
      />
      <Section $viewMode={viewMode[0]}>
        {viewMode[0] === "list" ? (
          <>
            <ButtonWrap form={form} setForm={setForm} type="AdminPage" />
            <TableForm<FormData>
              form={form}
              headers={[
              t("common.select"),
              t("common.number"),
              t("reservation.fields.applicant"),
              t("common.registeredAt"),
              t("reservation.fields.confirmStatus"),
            ]}
            >
              {form.map((form, index) => {
                return (
                  <TableListItem form={form} key={index} orderNum={index} />
                );
              })}
            </TableForm>
            <PageCountUI<FormData>
              form={form}
              setForm={setForm}
              type={"AdminSubmitList"}
            />
          </>
        ) : (
          <div>
            {currentDetail && (
              <Ul>
                {labelArray.map(({ label, key }) => {
                  return (
                    <li key={key} className="InfoRow">
                      <strong>{label}</strong>
                      <span>{currentDetail?.[key] || "-"}</span>
                    </li>
                  );
                })}
                <li className="PhotoRow">
                  <strong>{t("reservation.fields.photo")}</strong>
                  {JSON.parse(currentDetail.file).map((file: string) => {
                    return (
                      <img src={file} alt={t("reservation.attachmentAlt")} key={file} />
                    );
                  })}
                </li>
              </Ul>
            )}
          </div>
        )}
      </Section>
      {viewMode[0] === "detail" && (
        <ButtonBox>
          {currentDetail?.is_confirmed ? (
            <StyleButton
              name={t("reservation.cancelConfirm")}
              Bgcolor="red"
              TitleColor="white"
              onClick={handleCheck}
            />
          ) : (
            <StyleButton
              name={t("reservation.markConfirmed")}
              Bgcolor="green"
              TitleColor="white"
              onClick={handleCheck}
            />
          )}

          <StyleButton
            name={t("reservation.toList")}
            Bgcolor="grey"
            TitleColor="darkGrey"
            onClick={handleViewMode}
          />
        </ButtonBox>
      )}
    </Div>
  );
}
