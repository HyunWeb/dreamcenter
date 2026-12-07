import React, { SetStateAction, useState } from "react";
import { useTranslation } from "react-i18next";
import SearchBar from "./SearchBar";
import ButtonWrap from "./ButtonWrap";
import { FormData } from "@/types/forms";
import TableForm from "./TableForm";
import TableListItem from "./TableListItem";
interface MyListSectionProps {
  form: FormData[];
  setForm: React.Dispatch<SetStateAction<FormData[]>>;
}

export default function MyListSection({ form, setForm }: MyListSectionProps) {
  const { t } = useTranslation();
  return (
    <section>
      <ButtonWrap form={form} setForm={setForm} />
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
          return <TableListItem form={form} key={index} orderNum={index} />;
        })}
      </TableForm>
    </section>
  );
}
