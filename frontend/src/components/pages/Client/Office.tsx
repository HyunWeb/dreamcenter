import PageHeader from "@/components/common/PageHeader";
import { useTranslation } from "react-i18next";
import React, { useEffect } from "react";
import styled from "styled-components";
import ImgSlice from "./About&Office/ImgSlice";
import {
  ImgPreviewStore,
  UseModalStore,
  WriteAboutStore,
} from "@/store/userStore";
import EditModal from "./About&Office/EditModal";
import { GetOfficeImages } from "@/api/postApi";
import ViewBox from "./About&Office/ViewBox";
import WriteBox from "./About&Office/WriteBox";
import SeoHead from "@/components/common/SeoHead";

const Div = styled.div`
  text-align: center;
`;

export default function Office() {
  const { t } = useTranslation();
  const { isModalOpen, setIsModalOpen, loadingUI } = UseModalStore();
  const { setImagePreview, imgList, setIndex, setImgList, setImgLength } =
    ImgPreviewStore();
  const { editSection, setEditSection } = WriteAboutStore();
  const getImg = async () => {
    const response: any = await GetOfficeImages();
    setImgList(response.slides);
    setImgLength(response.slides.length);
    setIndex(0);
  };
  // 저장되어있던 이미지 데이터 불러오기
  useEffect(() => {
    setEditSection(true);
    setIsModalOpen(false);
    getImg();
  }, []);

  // 이미지 수정시 재로딩
  useEffect(() => {
    getImg();
  }, [loadingUI]);

  useEffect(() => {
    if (!imgList) return;
    setImagePreview(imgList[0]?.image_url);
  }, [imgList, setImagePreview]);

  return (
    <Div>
      <SeoHead
        title={t("seo.office.title")}
        description={t("seo.office.description")}
        path="/office"
      />
      <PageHeader
        title={t("about.officePageTitle")}
        root={t("about.officePageTitle")}
      />
      <ImgSlice />
      {editSection ? <ViewBox /> : <WriteBox />}
      {isModalOpen && <EditModal />}
    </Div>
  );
}
