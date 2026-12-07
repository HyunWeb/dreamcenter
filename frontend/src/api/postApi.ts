import {
  GallerySlide,
  SchoolsContentPayload,
  TransferContentPayload,
} from "@/types/forms";
import axios from "axios";
import { useAlertStore } from "@/store/userStore";
import i18n from "@/i18n";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// 서버가 로그인 만료·권한 없음을 알려주면 안내를 띄운다.
// 서버가 code를 붙인 응답에만 반응하므로, 기존 401 응답(비로그인 방문자 등)에는 영향이 없다.
const AUTH_ERROR_CODES = ["LOGIN_REQUIRED", "ADMIN_REQUIRED", "FORBIDDEN"];
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error?.response?.data;
    if (data && AUTH_ERROR_CODES.includes(data.code)) {
      useAlertStore.getState().showAlert(data.message, "error");
    }
    return Promise.reject(error);
  }
);

export const getUserInfo = async () => {
  try {
    const response = await API.get(`/api/user/getInfo`);
    return response.data;
  } catch (err) {
    console.error("유저 데이터 불러오기 실패", err);
  }
};

export const checkLoginStatus = async () => {
  let response;
  try {
    response = await API.get("/api/user/me"); // 쿠키 포함 요청
    return response.data;
  } catch (error: any) {
    console.error("로그인 상태 확인 실패", error);
  }
};

// 로그인 요청
export const postLogin = async ({ code, state, originalState }: any) => {
  try {
    const response = await API.post(`/api/naver/callback`, {
      code,
      state,
      originalState,
    });

    return response.data;
  } catch (error) {
    console.error("로그인 실패", error);
    throw error;
  }
};

export const postLogout = async () => {
  try {
    const response = await API.post(`/api/auth/logout`, {});
    return response.data;
  } catch (err) {
    console.error("로그아웃 실패", err);
  }
};

export const postUpload = async (formData: FormData) => {
  try {
    const response = await API.post(`/api/upload`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (err) {
    console.error("업로드 실패", err);
  }
};

// 실패하면 { message: [], error }를 돌려준다. (화면이 빈 목록으로 그려지게)
export const getNews = async () => {
  try {
    const response = await API.get(`/api/rss`);
    return response.data;
  } catch (err: any) {
    console.error("뉴스 받아오기 실패", err);
    return {
      message: [],
      error:
        err?.response?.data?.error || i18n.t("news.loadFailed"),
    };
  }
};

export const PostAboutImages = async (formData: FormData) => {
  try {
    const response = await API.post(`/api/about/imgUpdate`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (err) {
    console.error("About 페이지 이미지 전송 실패", err);
  }
};
export const PostOfficeImages = async (formData: FormData) => {
  try {
    const response = await API.post(`/api/office/imgUpdate`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (err) {
    console.error("Office 페이지 이미지 전송 실패", err);
  }
};

export const GetAboutImages = async () => {
  try {
    const response = await API.get(`/api/about/imgGet`);
    return response.data;
  } catch (err) {
    console.error("About 페이지 이미지 불러오기 실패", err);
  }
};
export const GetOfficeImages = async () => {
  try {
    const response = await API.get(`/api/office/imgGet`);
    return response.data;
  } catch (err) {
    console.error("Office 페이지 이미지 불러오기 실패", err);
  }
};

interface EditAboutImgesProps {
  image_url: string;
  name: string;
  sort_order: number;
}
export const EditAboutImges = async (newArray: EditAboutImgesProps[]) => {
  try {
    const response = await API.post(`/api/about/imgEdit`, newArray);
    return response;
  } catch (err) {
    console.error("About 페이지 이미지 수정하기 실패", err);
  }
};
interface EditOfficeImgesProps {
  image_url: string;
  name: string;
  sort_order: number;
}
export const EditOfficeImges = async (newArray: EditOfficeImgesProps[]) => {
  try {
    const response = await API.post(`/api/office/imgEdit`, newArray);
    return response;
  } catch (err) {
    console.error("Office 페이지 이미지 수정하기 실패", err);
  }
};

export const PostAboutWrite = async (content: string) => {
  try {
    const response = await API.post(`/api/about/postWrite`, { content });
    return response;
  } catch (err) {
    console.error("About 페이지 텍스트 저장 실패", err);
  }
};
export const PostOfficeWrite = async (content: string) => {
  try {
    const response = await API.post(`/api/office/postWrite`, { content });
    return response;
  } catch (err) {
    console.error("About 페이지 텍스트 저장 실패", err);
  }
};
export const GetAboutWrite = async () => {
  try {
    const response = await API.get("/api/about/getWrite");
    return response.data;
  } catch (err) {
    console.error("About 페이지 이미지 불러오기 실패", err);
  }
};
export const GetOfficeWrite = async () => {
  try {
    const response = await API.get("/api/office/getWrite");
    return response.data;
  } catch (err) {
    console.error("Office 페이지 이미지 불러오기 실패", err);
  }
};
export const GetSchoolsContent = async () => {
  try {
    const response = await API.get("/api/schools/get");
    return response.data;
  } catch (err) {
    console.error("대학안내 페이지 텍스트 불러오기 실패", err);
  }
};
export const PostSchoolsContent = async (payload: SchoolsContentPayload) => {
  try {
    const response = await API.post(`/api/schools/update`, payload);
    return response;
  } catch (err) {
    console.error("대학안내 페이지 텍스트 저장 실패", err);
  }
};
export const GetTransferContent = async () => {
  try {
    const response = await API.get("/api/transfer/get");
    return response.data;
  } catch (err) {
    console.error("편입안내 페이지 텍스트 불러오기 실패", err);
  }
};
export const PostTransferContent = async (
  payload: TransferContentPayload
) => {
  try {
    const response = await API.post(`/api/transfer/update`, payload);
    return response;
  } catch (err) {
    console.error("편입안내 페이지 텍스트 저장 실패", err);
  }
};

export const PostReservation = async (formdata: FormData) => {
  try {
    const response = await API.post(`/api/reservation/postSubmit`, formdata, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response;
  } catch (err) {
    console.error("예약 상담 제출 실패", err);
  }
};

export const GetReservation = async () => {
  try {
    const response = await API.get(`/api/reservation/getSubmit`);
    return response.data;
  } catch (err) {
    console.error("상담 신청내역 불러오기 실패", err);
  }
};

export const PostDeleteReservation = async (deleteArray: number[]) => {
  try {
    const response = await API.post(`/api/reservation/postDelete`, {
      deleteArray,
    });
    return response.data;
  } catch (err) {
    console.error("상담 신청내역 삭제하기 실패", err);
  }
};

export const GetPageCount = async (DB: string, index: number) => {
  try {
    // 받는 문자열에 맞춰서 어떤 DB에서 탐색 진행할건지를 고른다.
    const response = await API.get(`/api/pagecount`, {
      params: { type: DB, page: index },
    });
    return response.data;
  } catch (err) {
    console.error("신청 내역 개수 불러오기 실패", err);
  }
};

export const ChangeChackState = async (formId: number) => {
  try {
    const response = await API.post(`/api/AdminReservation/ChangeState`, {
      formId,
    });
    return response.data;
  } catch (err) {
    console.error("확인 상태 변경 실패", err);
  }
};

export const UpdateConfirm = async (confirmedIds: number[]) => {
  try {
    const response = await API.put(`/api/AdminReservation/confirm`, {
      ids: confirmedIds,
    });
    return response.data;
  } catch (error) {
    console.error("확인 완료 처리 실패", error);
  }
};
export const UpdateUnConfirm = async (confirmedIds: number[]) => {
  try {
    const response = await API.put(`/api/AdminReservation/Unconfirm`, {
      ids: confirmedIds,
    });
    return response.data;
  } catch (error) {
    console.error("확인 해제 처리 실패", error);
  }
};
// type FileItem = {
//   id: string;
//   file: File;
// };
// type formData = {
//   Id: string;
//   title: string;
//   message: string;
//   file: FileItem[];
//   private: boolean;
//   privatePWD: string | null;
// };
export const PostQuestion = async (formData: FormData) => {
  try {
    const response = await API.post(`/api/Question/submit`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    console.error("질문 등록 실패", error);
  }
};

// 비밀번호가 맞으면 { match: true, question, answer }를 받는다.
// 틀리면 { match: false }, 여러 번 틀리면 429와 안내 문구가 온다.
export const PostMatchPassword = async (password: string, postId: number) => {
  const data = { password: password, postId: postId };
  try {
    const response = await API.post(`api/Question/Password`, data);
    return response.data;
  } catch (error: any) {
    console.error("비밀번호 매치 실패", error);
    return error?.response?.data ?? { match: false };
  }
};

export const GetMyReservation = async (postId: number) => {
  const data = { postId: postId };
  try {
    const response = await API.post(`api/reservation/GetMyReservation`, data);
    return response.data;
  } catch (error) {
    console.error("예약내역 불러오기 실패", error);
  }
};

// 비공개 질문을 볼 권한이 없으면 { code: "PRIVATE" }를 돌려준다.
export const GetQuestion = async (id: string) => {
  try {
    const response = await API.get(`api/Question/${id}`);
    return response.data;
  } catch (error: any) {
    console.error("질문 가져오기 실패", error);
    return error?.response?.data;
  }
};

export const GetAnswer = async (id: string) => {
  try {
    const response = await API.get(`api/Answer/${id}`);
    return response.data;
  } catch (error: any) {
    console.error("답변 가져오기 실패", error);
    return error?.response?.data;
  }
};

export const PostAnswerSubmit = async (id: string, message: string) => {
  try {
    const response = await API.post(`api/Answer/Submit/${id}`, { message });
    return response.data;
  } catch (error) {
    console.error("답변 등록하기 실패", error);
  }
};

export const DeleteQuestion = async (id: string) => {
  try {
    const response = await API.delete(`api/Question/delete/${id}`);
    return response.data;
  } catch (error) {
    console.error("질문 삭제 실패", error);
  }
};

export const getSearch = async (keyword: string, searchField: string) => {
  try {
    const response = await API.get(`api/Question/search`, {
      params: {
        keyword: keyword,
        searchField: searchField,
      },
    });
    return response.data;
  } catch (error) {
    console.error("질문 삭제 실패", error);
  }
};

export const GetGalleryImages = async () => {
  try {
    const response = await API.get(`api/gallery/imgGet`);
    return response.data;
  } catch (error) {
    console.error("gallery 페이지 이미지 불러오기 실패", error);
  }
};

export const PostGalleryImages = async (formData: FormData) => {
  try {
    const response = await API.post(`api/gallery/imgUpdate`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("gallery 페이지 이미지 전송 실패", error);
  }
};

export const EditGalleryImges = async (newArray: GallerySlide[]) => {
  try {
    const response = await API.post(`/api/gallery/imgEdit`, newArray);
    return response;
  } catch (err) {
    console.error("Gallery 페이지 이미지 수정하기 실패", err);
  }
};

export const PostMainPage = async (formData: FormData) => {
  try {
    const response = await API.post(`api/Main/AboutData`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("메인페이지 데이터 전송 실패", error);
  }
};

export const GetMainAbout = async () => {
  try {
    const response = await API.get(`api/Main/GetAboutData`);
    return response.data;
  } catch (error) {
    console.error("메인페이지 데이터 불러오기 실패", error);
  }
};

export const GetGalleryImg = async () => {
  try {
    const response = await API.get(`api/Main/GetGalleryImg`);
    return response.data;
  } catch (error) {
    console.error("메인페이지 데이터 불러오기 실패", error);
  }
};

export const GetGalleryPage = async () => {
  try {
    const response = await API.get(`api/gallery/GetGalleryPage`);
    return response.data;
  } catch (error) {
    console.error("갤러리 이미지 불러오기 실패", error);
  }
};

export const GetGeocode = async (address: string) => {
  try {
    const response = await API.get(`api/geocode`, {
      params: { address },
    });
    return response.data;
  } catch (error) {
    console.error("주소 불러오기 실패", error);
  }
};

interface LocationProps {
  address: string;
  phone1: string;
  phone2: string;
  OPDays: string;
  startTime: string;
  endTime: string;
}
export const PostLocation = async (data: LocationProps) => {
  try {
    const response = await API.post(`api/Location/Post`, data);
    return response.data;
  } catch (error) {
    console.error("오시는길 정보 수정 실패", error);
  }
};
export const GetLocation = async () => {
  try {
    const response = await API.get(`api/Location/Get`);
    return response.data;
  } catch (error) {
    console.error("오시는길 정보 가져오기 실패", error);
  }
};

interface FooterProps {
  title: string;
  description: string;
}
export const postFooter = async (data: FooterProps) => {
  try {
    const response = await API.post(`api/Footer/Post`, data);
    return response.data;
  } catch (error) {
    console.error("푸터 정보 수정 실패", error);
  }
};

export const GetFooter = async () => {
  try {
    const response = await API.get(`api/Footer/Get`);
    return response.data;
  } catch (error) {
    console.error("푸터 정보 가져오기 실패", error);
  }
};
