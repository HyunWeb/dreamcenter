const axios = require("axios");
const jwt = require("jsonwebtoken");

const {
  User,
  AboutSlide,
  AboutWrite,
  OfficeSlide,
  OfficeWrite,
  SchoolsContent,
  TransferContent,
  ReservationSubmit,
  Users,
  QuestionSubmit,
  Answer,
  GalleryImage,
  MainPage,
  Location,
  Footer,
} = require("../models");
const { sequelize } = require("../models");
const { findUserFromToken } = require("../middleware/auth");

// ---- 비공개 질문 ----
// 비공개 질문의 본문(제목·내용·첨부)과 답변은 관리자, 작성자 본인,
// 또는 맞는 비밀번호를 보낸 사람에게만 내려준다.
const PRIVATE_QUESTION = {
  code: "PRIVATE",
  message: "비공개 질문입니다. 비밀번호를 입력해 주세요.",
};

const canViewPrivate = (question, user) =>
  !!user && (user.role === "admin" || user.sns_id === question.sns_id);

// 목록·검색용: 비공개 질문은 제목·내용·첨부를 비운다.
const maskPrivateQuestion = (row) => {
  const data = row.toJSON ? row.toJSON() : { ...row };
  delete data.privatePWD;
  if (data.isPrivate) {
    data.title = null;
    data.message = null;
    data.file = null;
  }
  return data;
};

// 비밀번호 대입 방지: 같은 글에 5번 틀리면 10분 동안 확인을 막는다.
// 백엔드가 프록시 뒤에 있어 요청자 IP를 믿을 수 없으므로 글 번호 기준으로 센다.
// (작성자·관리자는 비밀번호 없이 볼 수 있으므로 잠겨도 영향이 없다.)
const PASSWORD_MAX_FAILS = 5;
const PASSWORD_LOCK_MS = 10 * 60 * 1000;
const passwordFails = new Map(); // postId -> { count, lockedUntil }

const multer = require("multer");
const sharp = require("sharp");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const { v4: uuidv4 } = require("uuid");
const path = require("path");
require("dotenv").config();

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
const { parseStringPromise } = require("xml2js");
const { Op } = require("sequelize");

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

exports.postUpload = [
  upload.single("image"),
  async (req, res) => {
    try {
      const file = req.file;
      if (!file)
        return res.status(400).json({ message: "제공된 파일이 없습니다." });

      const ext = path.extname(file.originalname); // 확장자 추출
      const key = `uploads/${uuidv4()}_${ext}`;

      const uploadParams = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      };

      await s3.send(new PutObjectCommand(uploadParams));

      const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

      res.status(200).json({ url: fileUrl });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Upload failed" });
    }
  },
];

exports.getLoginState = async (req, res) => {
  const token = req.cookies.token;
  if (!token) {
    return res.json({ code: "NO_TOKEN", message: "로그인이 필요합니다." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ where: { sns_id: decoded.userID } });

    if (!user) {
      return res
        .status(200)
        .json({ code: "NO_USER", message: "가입된 사용자가 아닙니다." });
    }

    return res.status(200).json({
      code: "SUCCESS",
      name: user.name,
      role: user.role,
      sns_id: user.sns_id,
    }); // 필요한 정보만 응답
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ code: "TOKEN_EXPIRED", message: "세션이 만료되었습니다." });
    }
    return res
      .status(401)
      .json({ code: "INVALID_TOKEN", message: "잘못된 인증 정보입니다." });
  }
};

exports.postLogin = async (req, res) => {
  const { code, state, originalState } = req.body;
  if (state !== originalState) {
    return res
      .status(500)
      .json({ message: "위조된 접근일 가능성이 있습니다." });
  }

  try {
    // 네이버로부터 엑세스 토큰 요청
    const tokenResponse = await axios.get(
      "https://nid.naver.com/oauth2.0/token",
      {
        params: {
          grant_type: "authorization_code",
          client_id: process.env.NAVER_CLIENT_ID,
          client_secret: process.env.NAVER_CLIENT_SECRET,
          code,
          state,
        },
      }
    );
    const { access_token } = tokenResponse.data;

    // access_token을 가지고 사용자 정보 요청
    const profileResponse = await axios.get(
      "https://openapi.naver.com/v1/nid/me",
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    const userData = profileResponse.data.response;
    // DB에 해당 유저가 저장되어 있는지 확인
    let existingUser = await User.findOne({ where: { sns_id: userData.id } });
    let user;
    // 정보가 없다면 유저 정보 기반으로 자동 회원가입 개시
    if (!existingUser) {
      const admin_sns_id = process.env.ADMIN_SNS_ID?.split(",") || [];
      const isAdmin = admin_sns_id.includes(userData.id);
      user = await User.create({
        sns_id: userData.id,
        provider: "naver",
        name: userData.name,
        nickname: userData.nickname,
        role: isAdmin ? "admin" : "user",
      });
    } else {
      user = existingUser;
    }
    // 유저 데이터를 기반으로 JWT 토큰 생성
    const token = jwt.sign({ userID: userData.id }, process.env.JWT_SECRET, {
      expiresIn: "2h",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 2,
    });
    res.status(200).json({ message: "로그인 성공", user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "로그인 실패(서버)" });
  }
};

exports.postLogout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  res.status(200).json({ message: "로그아웃 완료" });
};

exports.getNews = async (req, res) => {
  // 테스트용 메이크닥 페이지
  // const rssUrl = "https://blog.rss.naver.com/makedoc.xml";
  // 배포용 우즈벡 유학원 페이지
  const rssUrl = "https://blog.rss.naver.com/uzbekdoctordream.xml";

  try {
    const response = await axios.get(rssUrl, { responseType: "text" });
    const parsed = await parseStringPromise(response.data);
    const items = parsed.rss.channel[0].item;

    const simplified = items.map((item) => {
      const rawDescription = item.description?.[0] || ""; // 설명 전체
      // 이미지 태그를 만난 부분부터 닫는 태그까지 탐색을 진행하다 src=를 만나면 "'를 제외한 글자가 연속으로 나오는 부분을 캡쳐해라 대소문자 상관없이
      const imgMatch = rawDescription.match(/<img[^>]*src=["']([^"']+)["']/i);
      const imgUrl = imgMatch ? imgMatch[1] : null; // 첫번째 배열은 이미지 태그 전체, 두번째가 내가 캡쳐한 주소 부분
      // 이미지 태그 <img 부터 탐색을 시작해서 >를 제외한 이전 모든 부분을 탐색한다. g = 글로벌하게 글 속의 모든 img태그를 찾는다 i = 대소문자 구분없이 탐색
      const cleanDescription = rawDescription.replace(/<img[^>]*/gi, "").trim();

      const year = new Date(item.pubDate[0]).getFullYear();
      const month = String(new Date(item.pubDate[0]).getMonth() + 1).padStart(
        2,
        "0"
      );
      const date = String(new Date(item.pubDate[0]).getDate()).padStart(2, "0");
      const hour = String(new Date(item.pubDate[0]).getHours()).padStart(
        2,
        "0"
      );
      const minutes = String(new Date(item.pubDate[0]).getMinutes()).padStart(
        2,
        "0"
      );
      const Dates = `${year}.${month}.${date}.${hour}:${minutes}`;
      return {
        title: item.title[0],
        link: item.link[0],
        date: Dates,
        description: cleanDescription,
        img: imgUrl,
      };
    });

    res.status(200).json({ message: simplified });
  } catch (err) {
    console.error("rss 받아오기 실패", err);
  }
};

exports.PostAboutImgUpload = [
  upload.array("images", 100),
  async (req, res) => {
    const files = req.files;
    if (!files)
      return res.status(400).json({ message: "제공된 파일이 없습니다." });
    try {
      const uploadedUrls = [];

      for (const file of files) {
        const ext = path.extname(file.originalname);
        const key = `uploads/${uuidv4()}${ext}`;

        // 파일 압축
        const compressedBuffer = await sharp(file.buffer)
          .rotate()
          .resize({ width: 800 })
          .webp({ quality: 80 })
          .toBuffer();

        const uploadParams = {
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: key,
          Body: compressedBuffer,
          ContentType: "image/webp",
        };

        await s3.send(new PutObjectCommand(uploadParams));

        const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
        uploadedUrls.push(fileUrl);
      }

      const currentCount = await AboutSlide.count();

      const SlideData = uploadedUrls.map((url, index) => ({
        image_url: url,
        sort_order: currentCount + index,
        name: files[index].originalname,
      }));

      await AboutSlide.bulkCreate(SlideData); // bulkCreate > 레코드 여러 개 한 번에 생성

      res.status(200).json({ urls: uploadedUrls });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "서버에서 이미지 받기 실패" });
    }
  },
];
exports.PostOfficeImgUpload = [
  upload.array("images", 100),
  async (req, res) => {
    const files = req.files;
    if (!files)
      return res.status(400).json({ message: "제공된 파일이 없습니다." });
    try {
      const uploadedUrls = [];

      for (const file of files) {
        const ext = path.extname(file.originalname);
        const key = `uploads/${uuidv4()}${ext}`;

        // 파일 압축
        const compressedBuffer = await sharp(file.buffer)
          .rotate()
          .resize({ width: 800 })
          .webp({ quality: 80 })
          .toBuffer();

        const uploadParams = {
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: key,
          Body: compressedBuffer,
          ContentType: "image/webp",
        };

        await s3.send(new PutObjectCommand(uploadParams));

        const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
        uploadedUrls.push(fileUrl);
      }

      const currentCount = await OfficeSlide.count();

      const SlideData = uploadedUrls.map((url, index) => ({
        image_url: url,
        sort_order: currentCount + index,
        name: files[index].originalname,
      }));

      await OfficeSlide.bulkCreate(SlideData); // bulkCreate > 레코드 여러 개 한 번에 생성

      res.status(200).json({ urls: uploadedUrls });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "서버에서 이미지 받기 실패" });
    }
  },
];

exports.GetAboutImgUpload = async (req, res) => {
  try {
    const slides = await AboutSlide.findAll({
      order: [["sort_order", "ASC"]], // 슬라이드 순서대로 정렬
    });
    res.status(200).json({ slides });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "AboutSlide 슬라이드 목록 조회 실패" });
  }
};
exports.GetOfficeImgUpload = async (req, res) => {
  try {
    const slides = await OfficeSlide.findAll({
      order: [["sort_order", "ASC"]], // 슬라이드 순서대로 정렬
    });
    res.status(200).json({ slides });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "WriteSlide 슬라이드 목록 조회 실패" });
  }
};

exports.EditAboutImgUpload = async (req, res) => {
  const newArray = req.body;
  const tx = await sequelize.transaction();
  try {
    await AboutSlide.destroy({ where: {}, transaction: tx });
    await AboutSlide.bulkCreate(newArray, { transaction: tx });
    await tx.commit();
    res.status(200).json({ message: newArray });
  } catch (err) {
    await tx.rollback();
    console.error(err);
    res.status(500).json({ message: "AboutSlide 슬라이드 목록 수정 실패" });
  }
};
exports.EditOfficeImgUpload = async (req, res) => {
  const newArray = req.body;
  const tx = await sequelize.transaction();
  try {
    await OfficeSlide.destroy({ where: {}, transaction: tx });
    await OfficeSlide.bulkCreate(newArray, { transaction: tx });
    await tx.commit();
    res.status(200).json({ message: newArray });
  } catch (err) {
    await tx.rollback();
    console.error(err);
    res.status(500).json({ message: "OfficeSlide 슬라이드 목록 수정 실패" });
  }
};

exports.PostAboutWrite = async (req, res) => {
  try {
    const content =
      typeof req.body.content === "string" ? req.body.content : "";

    const existing = await AboutWrite.findOne({ where: { id: 1 } });
    if (existing) {
      await existing.update({ content });
    } else {
      await AboutWrite.create({ id: 1, content });
    }
    return res.status(200).json({ message: "저장 및 업데이트 완료" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "About 페이지 텍스트 수정 실패(서버)" });
  }
};

exports.PostOfficeWrite = async (req, res) => {
  try {
    const content =
      typeof req.body.content === "string" ? req.body.content : "";

    const existing = await OfficeWrite.findOne({ where: { id: 1 } });
    if (existing) {
      await existing.update({ content });
    } else {
      await OfficeWrite.create({ id: 1, content });
    }
    return res.status(200).json({ message: "저장 및 업데이트 완료" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Office 페이지 텍스트 수정 실패(서버)" });
  }
};

exports.GetAboutWrite = async (req, res) => {
  try {
    const existing = await AboutWrite.findOne({ where: { id: 1 } });
    if (!existing) {
      // 초기 페이지 로딩 시에 row가 없으면 기본값으로 응답
      return res.status(200).json({ result: { content: "" } });
    }
    return res.status(200).json({ result: existing });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "About 페이지 텍스트 가져오기 실패(서버)" });
  }
};
// /schools, /transfer 페이지는 디자인(H1/H2 구조, 통계박스 등)은 코드에 고정하고,
// admin은 필드별 문구만 수정한다. row가 없을 때는 처음 작성했던 실제 사실 기반
// 문구를 기본값으로 응답해서 빈 화면이 뜨지 않도록 한다.
const DEFAULT_SCHOOLS_CONTENT = {
  intro:
    "드림유학원은 해외의대 중에서도 한국 보건복지부가 인정한 우즈베키스탄 의과대학(우즈벡의대)의 신입학·편입학 수속을 지원하는 유학원입니다. 타슈켄트, 사마르칸트, 안디잔 등 우즈베키스탄 주요 도시의 의과대학 정보를 소개합니다.",
  tashkent_body:
    "우즈베키스탄의 수도 타슈켄트에는 타슈켄트 국립의과대학교(옛 타슈켄트 의과대학과 타슈켄트 소아의과대학이 통합)와, 새롭게 한국 보건복지부 인정 외국 의과대학 목록에 등록된 Central Asian University(CAU) 의과대학이 있습니다.\n드림유학원은 타슈켄트 현지 사무소를 직접 운영하며, 서류 준비부터 비자, 현지 정착까지 신입학·편입학 전 과정을 관리합니다.",
  samarkand_body:
    "드림유학원은 사마르칸트 국립의과대학교(Samarkand State Medical University)와 공식 MOU를 체결한 대한민국 공식 파트너 유학원입니다. 사마르칸트는 2,700년 역사를 가진 실크로드의 중심 도시로, 온화한 기후와 안정된 치안, 타슈켄트보다 저렴한 생활비를 갖춘 교육 도시입니다.\n공식 MOU를 통해 학교와 직접 소통하며 입학 후에도 학생 관리를 지속할 수 있다는 점이 드림유학원을 통한 사마르칸트 의대 진학의 가장 큰 강점입니다.",
  // 부하라 지역 소개 문구는 사실 확인 전이라 기본값을 비워두고,
  // admin이 대학안내 문구 수정 화면에서 직접 채워 넣는다.
  andijan_body: "",
  stat_body:
    "국회 보건복지위원회 자료에 따르면 2001~2023년 외국 의대 졸업자의 한국 의사 국가고시 평균 합격률은 60.4%이며, 이 중 우즈베키스탄 의대 출신 합격률은 76.3%로 높은 수준을 기록했습니다.",
};

const DEFAULT_TRANSFER_CONTENT = {
  intro:
    "우즈베키스탄 의대는 신입학뿐만 아니라 편입학도 함께 모집합니다. 국내외 4년제 대학을 졸업했거나 졸업 예정인 분이라면, 처음부터 다시 시작하지 않고 의대편입을 통해 진학할 수 있습니다.",
  eligibility_body:
    "타슈켄트 국립의과대학교, 사마르칸트 국립의과대학교, 안디잔 국립의과대학교 등 한국 보건복지부가 인정한 우즈베키스탄 의과대학들이 신입학과 편입학을 동시에 모집합니다. 4년제 대학 학사 학위를 소지했거나 졸업 예정인 국내외 대학생이 편입 대상이 됩니다.",
  steps_body:
    "무료 상담 — 현재 학력과 상황에 맞는 편입 가능 여부 확인\n서류 준비 — 성적증명서 등 학교 제출용 서류 준비\n서류 제출 및 접수확인서 발급 — 학교의 공식 검토 및 승인\n입학허가서 발급 및 비자 신청\n출국 및 현지 정착 지원",
  procedure_note:
    "우즈베키스탄 의대는 통상 9월학기를 정규 입학 시즌으로 운영하며, 학기별로 지원 마감일이 정해져 있어 미리 상담을 시작하는 것이 좋습니다.",
  mou_notice_body:
    "해외의대 편입은 학교와 직접 소통할 수 있는 공식 파트너 유학원을 통해 진행하는 것이 중요합니다. 드림유학원은 사마르칸트 국립의과대학교와 공식 MOU를 체결한 대한민국 공식 파트너 유학원으로, 입학 이후의 학생 관리까지 책임집니다.",
  contact_note:
    "편입 관련 문의 및 성적증명서 제출은 uzbekdoctordream@gmail.com 으로도 보내주실 수 있습니다.",
};

const SCHOOLS_FIELDS = [
  "intro",
  "tashkent_body",
  "samarkand_body",
  "andijan_body",
  "stat_body",
];
const TRANSFER_FIELDS = [
  "intro",
  "eligibility_body",
  "steps_body",
  "procedure_note",
  "mou_notice_body",
  "contact_note",
];

const pickFields = (source, fields) =>
  fields.reduce((acc, key) => {
    acc[key] = typeof source[key] === "string" ? source[key] : "";
    return acc;
  }, {});

exports.PostSchoolsContent = async (req, res) => {
  try {
    const payload = pickFields(req.body, SCHOOLS_FIELDS);
    const existing = await SchoolsContent.findOne({ where: { id: 1 } });
    if (existing) {
      await existing.update(payload);
    } else {
      await SchoolsContent.create({ id: 1, ...payload });
    }
    return res.status(200).json({ message: "저장 및 업데이트 완료" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "대학안내 페이지 텍스트 수정 실패(서버)" });
  }
};

exports.PostTransferContent = async (req, res) => {
  try {
    const payload = pickFields(req.body, TRANSFER_FIELDS);
    const existing = await TransferContent.findOne({ where: { id: 1 } });
    if (existing) {
      await existing.update(payload);
    } else {
      await TransferContent.create({ id: 1, ...payload });
    }
    return res.status(200).json({ message: "저장 및 업데이트 완료" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "편입안내 페이지 텍스트 수정 실패(서버)" });
  }
};

exports.GetSchoolsContent = async (req, res) => {
  try {
    const existing = await SchoolsContent.findOne({ where: { id: 1 } });
    if (!existing) {
      return res.status(200).json({ result: DEFAULT_SCHOOLS_CONTENT });
    }
    return res.status(200).json({ result: existing });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "대학안내 페이지 텍스트 가져오기 실패(서버)" });
  }
};

exports.GetTransferContent = async (req, res) => {
  try {
    const existing = await TransferContent.findOne({ where: { id: 1 } });
    if (!existing) {
      return res.status(200).json({ result: DEFAULT_TRANSFER_CONTENT });
    }
    return res.status(200).json({ result: existing });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "편입안내 페이지 텍스트 가져오기 실패(서버)" });
  }
};

exports.GetOfficeWrite = async (req, res) => {
  try {
    const existing = await OfficeWrite.findOne({ where: { id: 1 } });

    if (!existing) {
      // 초기 페이지 로딩 시에 row가 없으면 기본값으로 응답
      return res.status(200).json({ result: { content: "" } });
    }
    return res.status(200).json({ result: existing });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Office 페이지 텍스트 가져오기 실패(서버)" });
  }
};

exports.getUserInfo = async (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: "로그인 필요" });
  try {
    // 사용자 토큰 제작시 사용했던 ID 추출
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userID;
    const userData = await User.findOne({ where: { sns_id: userId } });

    return res.status(200).json({ result: userData });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ message: "Office 페이지 텍스트 가져오기 실패(서버)" });
  }
};

exports.PostReservationSubmit = [
  upload.array("images", 100),
  async (req, res) => {
    const files = req.files;
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "로그인 필요" });
    try {
      // 사용자 토큰 제작시 사용했던 ID 추출
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const uploadedUrls = [];
      for (const file of files) {
        const ext = path.extname(file.originalname);
        const key = `uploads/${uuidv4()}${ext}`;

        // 이미지 압축
        const compressedBuffer = await sharp(file.buffer)
          .rotate()
          .resize({ width: 800 })
          .webp({ quality: 80 })
          .toBuffer();

        // s3 업로드
        const uploadParams = {
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: key,
          Body: compressedBuffer,
          ContentType: "image/webp",
        };

        await s3.send(new PutObjectCommand(uploadParams));

        const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
        uploadedUrls.push(fileUrl);
      }
      req.body.files = uploadedUrls;

      const submitData = {
        ...req.body,
        sns_id: decoded.userID,
        agreePrivacy: req.body.agreePrivacy === "true",
        file: JSON.stringify(uploadedUrls),
        is_confirmed: false,
      };

      await ReservationSubmit.create(submitData);

      res.status(201).json({ message: "예약 상담이 등록되었습니다." });
    } catch (err) {
      console.error(err);
      res
        .status(500)
        .json({ message: "Reservation 예약 상담 전송 실패(서버)" });
    }
  },
];

exports.GetReservationSubmit = async (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ message: "로그인 필요" });
  try {
    // 사용자 토큰 제작시 사용했던 ID 추출
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userID;
    const userData = await ReservationSubmit.findAll({
      where: { sns_id: userId },
    });

    return res.status(200).json({ result: userData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "내 신청내역 가져오기 실패(서버)" });
  }
};

exports.PostReservationDelete = async (req, res) => {
  try {
    const IdArr = req.body.deleteArray;
    if (!Array.isArray(IdArr) || IdArr.length === 0) {
      return res.status(400).json({ message: "삭제할 항목이 없습니다." });
    }

    // 관리자는 모든 예약을, 일반 사용자는 본인 예약만 삭제할 수 있다.
    // 남의 예약이 하나라도 섞여 있으면 아무것도 지우지 않는다.
    if (req.user.role !== "admin") {
      const uniqueIds = [...new Set(IdArr)];
      const ownedCount = await ReservationSubmit.count({
        where: { id: uniqueIds, sns_id: req.user.sns_id },
      });
      if (ownedCount !== uniqueIds.length) {
        return res.status(403).json({
          code: "FORBIDDEN",
          message: "본인의 예약만 삭제할 수 있습니다.",
        });
      }
    }

    await ReservationSubmit.destroy({ where: { id: IdArr } });
    res.status(200).json({ success: true, message: "삭제 성공" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "내 신청내역 삭제하기 실패(서버)" });
  }
};

exports.GetPageCount = async (req, res) => {
  const type = req.query.type;
  const page = req.query.page;
  const token = req.cookies.token;
  // 10개로 바꾸기
  // 한페이지에 받아올 아이템 수
  const limit = 10;

  // 시작 인덱스 구하기
  const startIndex = (page - 1) * limit;

  if (!token) return res.status(401).json({ message: "로그인 필요" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userID;
    let result;
    // 문자열에 따라 다른 조건으로 데이터를 탐색한다.
    switch (type) {
      case "mySubmitList":
        result = await ReservationSubmit.count({
          where: { sns_id: userId },
        });
        TotalItems = await ReservationSubmit.findAll({
          where: { sns_id: userId },
          limit: limit,
          offset: startIndex,
          order: [["createdAt", "DESC"]],
        });
        break;

      case "AdminSubmitList": {
        // 전체 예약(이름·연락처 포함)은 관리자만 볼 수 있다.
        const requester = await User.findOne({ where: { sns_id: userId } });
        if (!requester || requester.role !== "admin") {
          return res.status(403).json({
            code: "ADMIN_REQUIRED",
            message: "관리자 권한이 필요합니다.",
          });
        }
        result = await ReservationSubmit.count();
        TotalItems = await ReservationSubmit.findAll({
          limit: limit,
          offset: startIndex,
          order: [["createdAt", "DESC"]],
        });
        break;
      }

      case "QuestionSubmitList":
        result = await QuestionSubmit.count();
        TotalItems = (
          await QuestionSubmit.findAll({
            attributes: { exclude: ["privatePWD"] },
            limit: limit,
            offset: startIndex,
            order: [["createdAt", "DESC"]],
          })
        ).map(maskPrivateQuestion); // 비공개 글은 제목·내용·첨부를 비운다
        break;

      // case "GalleryImage":
      //   result = await GalleryImage.count();
      //   TotalItems = await GalleryImage.findAll({
      //     limit: limit,
      //     offset: startIndex,
      //   });
      //   break;

      default:
        return res.status(400).json({ message: "유효하지 않은 type" });
    }
    const NeedPage = Math.ceil(result / limit);

    return res.status(200).json({ result: NeedPage, TotalItems: TotalItems });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "신청 내역 개수 불러오기 실패(서버)" });
  }
};

exports.PostChangeState = async (req, res) => {
  const formId = req.body.formId;
  try {
    const getState = await ReservationSubmit.findOne({ where: { id: formId } });
    const response = await ReservationSubmit.update(
      { is_confirmed: !getState.is_confirmed },
      { where: { id: formId } }
    );

    res.status(200).json({ message: "상태가 업데이트되었습니다." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "확인 상태 변경하기 실패(서버)" });
  }
};

exports.PutUpdateConfirm = async (req, res) => {
  const ids = req.body.ids;
  try {
    const response = await ReservationSubmit.update(
      { is_confirmed: true },
      { where: { id: ids } }
    );

    res.status(200).json({ success: true, updatedCount: response[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "확인 상태 변경하기 실패(서버)" });
  }
};

exports.PutUnUpdateConfirm = async (req, res) => {
  const ids = req.body.ids;
  try {
    const response = await ReservationSubmit.update(
      { is_confirmed: false },
      { where: { id: ids } }
    );
    return res.status(200).json({ success: true, updatedCount: response[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "확인 상태 변경하기 실패(서버)" });
  }
};

exports.PostQuestionSubmit = [
  upload.array("images", 100),
  async (req, res) => {
    const form = req.body;
    const token = req.cookies.token;
    const files = req.files;

    if (!token) return res.status(401).json({ message: "로그인 필요" });
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const uploadedUrls = [];

      // 파일 저장 > 빈 배열일 경우 그냥 통과한다.
      for (const file of files) {
        const ext = path.extname(file.originalname);
        const key = `uploads/${uuidv4()}${ext}`;

        const compressedBuffer = await sharp(file.buffer)
          .rotate()
          .resize({ width: 800 })
          .webp({ quality: 80 })
          .toBuffer();

        const uploadParams = {
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: key,
          Body: compressedBuffer,
          ContentType: "image/webp",
        };

        await s3.send(new PutObjectCommand(uploadParams));

        const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
        uploadedUrls.push(fileUrl);
      }
      const isPrivate = req.body.private === "true";
      const submitData = {
        sns_id: decoded.userID,
        nickname: form.Id,
        title: form.title,
        message: form.message,
        file: uploadedUrls,
        isPrivate: isPrivate,
        privatePWD: form.privatePWD,
        is_confirmed: false,
      };

      await QuestionSubmit.create(submitData);

      res.status(201).json({ message: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "질문 등록하기 실패(서버)" });
    }
  },
];

exports.PostMatchPassword = async (req, res) => {
  // 비밀번호가 맞으면 비공개 질문과 답변을 함께 돌려준다.
  const password = String(req.body.password ?? "");
  const postId = String(req.body.postId ?? "");
  try {
    const now = Date.now();
    const fail = passwordFails.get(postId);
    if (fail && fail.lockedUntil > now) {
      const minutes = Math.ceil((fail.lockedUntil - now) / 60000);
      return res.status(429).json({
        code: "TOO_MANY_ATTEMPTS",
        match: false,
        message: `비밀번호를 여러 번 틀려 ${minutes}분 뒤에 다시 시도할 수 있습니다.`,
      });
    }

    const question = await QuestionSubmit.findOne({ where: { id: postId } });
    if (!question) {
      return res
        .status(404)
        .json({ match: false, message: "존재하지 않는 질문입니다." });
    }

    if (!question.privatePWD || question.privatePWD !== password) {
      // 잠금이 풀린 뒤에는 다시 0회부터 센다.
      const count = (fail && !fail.lockedUntil ? fail.count : 0) + 1;
      passwordFails.set(
        postId,
        count >= PASSWORD_MAX_FAILS
          ? { count: 0, lockedUntil: now + PASSWORD_LOCK_MS }
          : { count, lockedUntil: 0 }
      );
      return res.status(200).json({ match: false });
    }

    passwordFails.delete(postId);
    const answer = await Answer.findOne({ where: { question_id: question.id } });
    const result = question.toJSON();
    delete result.privatePWD;
    return res.status(200).json({ match: true, question: result, answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "비밀번호 확인 실패(서버)" });
  }
};

exports.GetMyReservation = async (req, res) => {
  const postId = req.body.postId;
  const token = req.cookies.token;
  if (!token) {
    return res.json({ code: "NO_TOKEN", message: "로그인이 필요합니다." });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const response = await ReservationSubmit.findOne({
      where: { id: postId, sns_id: decoded.userID },
    });
    return res.status(200).json({
      result: response,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "비밀번호 불러오기 실패(서버)" });
  }
};

exports.GetQuestion = async (req, res) => {
  const postId = req.params.id;
  try {
    // 비공개 글 비밀번호는 응답에 포함하지 않는다. (확인은 /Question/Password에서 서버가 한다)
    const result = await QuestionSubmit.findOne({
      where: { id: postId },
      attributes: { exclude: ["privatePWD"] },
    });
    if (!result) {
      return res.status(404).json({ message: "존재하지 않는 질문입니다." });
    }
    // 비공개 글은 관리자·작성자만 바로 볼 수 있다. 그 외에는 비밀번호 확인을 거친다.
    if (result.isPrivate && !canViewPrivate(result, await findUserFromToken(req))) {
      return res.status(403).json(PRIVATE_QUESTION);
    }
    return res.status(200).json({ result: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "질문 불러오기 실패(서버)" });
  }
};
exports.GetAnswer = async (req, res) => {
  const postId = req.params.id;
  try {
    // 비공개 질문의 답변도 질문과 같은 기준으로 보호한다.
    const question = await QuestionSubmit.findOne({
      where: { id: postId },
      attributes: ["id", "sns_id", "isPrivate"],
    });
    if (
      question?.isPrivate &&
      !canViewPrivate(question, await findUserFromToken(req))
    ) {
      return res.status(403).json(PRIVATE_QUESTION);
    }
    const result = await Answer.findOne({
      where: { question_id: postId },
    });
    return res.status(200).json({ result: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "답변 불러오기 실패(서버)" });
  }
};

exports.PostAnswerSubmit = async (req, res) => {
  const postId = req.params.id;
  const message = req.body.message;
  const data = {
    question_id: Number(postId),
    content: message,
  };
  try {
    // 사전에 존재하던 데이터를 가져와본다.
    const prevData = await Answer.findOne({ where: { question_id: postId } });
    let result;
    // 존재 여부에 따라 업데이트 or 새로 생성
    if (prevData) {
      await Answer.update(data, { where: { question_id: postId } });
      result = await Answer.findOne({ where: { question_id: postId } });
    } else {
      result = await Answer.create(data);
    }
    // 답변 추가했으니 질문 데이터에도 답변 확인 처리 해야한다.
    await QuestionSubmit.update(
      { is_confirmed: true },
      { where: { id: postId } }
    );
    return res.status(200).json({ success: true, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "답변 등록하기 실패(서버)" });
  }
};

exports.DeleteQuestion = async (req, res) => {
  const postId = req.params.id;
  try {
    const question = await QuestionSubmit.findOne({ where: { id: postId } });
    if (!question) {
      return res
        .status(404)
        .json({ success: false, message: "존재하지 않는 질문입니다." });
    }
    // 작성자 본인 또는 관리자만 삭제할 수 있다.
    if (req.user.role !== "admin" && question.sns_id !== req.user.sns_id) {
      return res.status(403).json({
        code: "FORBIDDEN",
        success: false,
        message: "본인이 작성한 질문만 삭제할 수 있습니다.",
      });
    }
    const result = await QuestionSubmit.destroy({ where: { id: postId } });
    return res.status(200).json({ success: true, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "질문 삭제하기 실패 (서버)" });
  }
};

exports.GetSearch = async (req, res) => {
  const { keyword, searchField } = req.query;

  // 화면에서 제공하는 검색 항목(제목, 글쓴이)만 허용한다.
  // 임의 컬럼(privatePWD, message 등)으로 검색해 비공개 정보를 추측하지 못하게 막는다.
  if (!["title", "nickname"].includes(searchField)) {
    return res
      .status(400)
      .json({ success: false, message: "지원하지 않는 검색 항목입니다." });
  }

  try {
    let where;
    if (searchField === "title") {
      where = keyword
        ? {
            isPrivate: false,
            [searchField]: { [Op.like]: `%${keyword}%` },
          }
        : {};
    } else {
      where = keyword
        ? {
            [searchField]: { [Op.like]: `%${keyword}%` },
          }
        : {};
    }

    const rows = await QuestionSubmit.findAll({
      where,
      attributes: { exclude: ["privatePWD"] },
      order: [["createdAt", "DESC"]],
    });
    // 작성자 검색은 비공개 글도 목록에 나오므로 본문을 비워서 보낸다.
    const result = rows.map(maskPrivateQuestion);
    res.status(200).json({ success: true, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "질문 검색하기 실패 (서버)" });
  }
};

exports.GetGalleryImgUpload = async (req, res) => {
  try {
    const slides = await GalleryImage.findAll({});
    res.status(200).json({ slides });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "갤러리 이미지 가져오기 실패 (서버)" });
  }
};

exports.PostGalleryImgUpload = [
  upload.array("images", 100),
  async (req, res) => {
    const files = req.files;
    if (!files)
      return res.status(400).json({ message: "제공된 파일이 없습니다." });
    try {
      const uploadedUrls = [];

      for (const file of files) {
        const ext = path.extname(file.originalname);
        const key = `uploads/${uuidv4()}${ext}`;

        // 파일 압축
        const compressedBuffer = await sharp(file.buffer)
          .rotate()
          .resize({ width: 800 })
          .webp({ quality: 80 })
          .toBuffer();

        const uploadParams = {
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: key,
          Body: compressedBuffer,
          ContentType: "image/webp",
        };

        await s3.send(new PutObjectCommand(uploadParams));

        const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
        uploadedUrls.push(fileUrl);
      }

      const SlideData = uploadedUrls.map((url, index) => ({
        name: files[index].originalname,
        image_url: url,
      }));

      await GalleryImage.bulkCreate(SlideData); // bulkCreate > 레코드 여러 개 한 번에 생성

      res.status(200).json({ urls: uploadedUrls });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "서버에서 이미지 받기 실패" });
    }
  },
];
exports.EditGalleryImgEdit = async (req, res) => {
  const newArray = req.body;
  const tx = await sequelize.transaction();
  try {
    await GalleryImage.destroy({ where: {}, transaction: tx });
    await GalleryImage.bulkCreate(newArray, { transaction: tx });
    await tx.commit();
    res.status(200).json({ message: newArray });
  } catch (err) {
    await tx.rollback();
    console.error(err);
    res.status(500).json({ message: "Gallery 슬라이드 목록 수정 실패" });
  }
};

exports.PostMainPage = [
  upload.array("images", 100),
  async (req, res) => {
    const files = req.files;
    const form = req.body;

    try {
      let Image_url;
      const uploadedUrls = [];
      if (files) {
        // 사진 파일 저장
        for (const file of files) {
          const ext = path.extname(file.originalname);

          const crypto = require("crypto");
          const hash = crypto
            .createHash("sha256")
            .update(file.buffer)
            .digest("hex");
          const key = `uploads/${hash}${ext}`;

          const compressedBuffer = await sharp(file.buffer)
            .rotate()
            .resize({ width: 800 })
            .webp({ quality: 80 })
            .toBuffer();

          const uploadParams = {
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: key,
            Body: compressedBuffer,
            ContentType: "image/webp",
          };

          await s3.send(new PutObjectCommand(uploadParams));

          const fileUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
          uploadedUrls.push(fileUrl);
        }
      }
      let image_url = uploadedUrls[0];

      // 이미지 미 첨부시 기존 이미지 사용
      if (!image_url) {
        const existing = await MainPage.findOne({
          where: { id: 1 },
          attributes: ["image_url"],
        });
        image_url = existing?.image_url || "defaultBanner.png"; // fallback 가능
      }

      const submitData = {
        title_main: form.title1,
        title_sub: form.title2,
        content: form.message,
        image_url,
      };
      const existing = await MainPage.findOne({ where: { id: 1 } });

      if (existing) {
        await MainPage.update(submitData, { where: { id: 1 } });
      } else {
        await MainPage.create({ id: 1, ...submitData });
      }
      const updatedData = await MainPage.findOne({ where: { id: 1 } });
      res
        .status(200)
        .json({ message: "메인페이지 저장 성공", updatedData: updatedData });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "메인화면 정보 수정 실패" });
    }
  },
];
exports.GetMainAbout = async (req, res) => {
  try {
    const result = await MainPage.findOne({
      where: { id: 1 },
    });
    return res.status(200).json({ result: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "답변 불러오기 실패(서버)" });
  }
};

exports.GetMainGallery = async (req, res) => {
  try {
    const count = await GalleryImage.count();
    if (count === 0) {
      return res.status(200).json({ success: false }); // 불러올 사진이 없습니다.
    }
    const result = await GalleryImage.findAll({
      limit: 8,
      offset: 0,
      order: sequelize.literal("RAND()"),
      // order: [["created_at", "DESC"]],
    });
    return res.status(200).json({ success: true, result: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "답변 불러오기 실패(서버)" });
  }
};

exports.GetGalleryPage = async (req, res) => {
  try {
    const count = await GalleryImage.count();
    if (count === 0) {
      return res.status(200).json({ success: false }); // 불러올 사진이 없습니다.
    }
    const result = await GalleryImage.findAll({});
    return res.status(200).json({ success: true, result: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "답변 불러오기 실패(서버)" });
  }
};

exports.GetGeocode = async (req, res) => {
  const { address } = req.query;
  if (!address) {
    return res.status(400).json({ error: "주소를 입력해주세요." });
  }
  try {
    const response = await axios.get(
      "https://maps.apigw.ntruss.com/map-geocode/v2/geocode",
      {
        headers: {
          "x-ncp-apigw-api-key-id": process.env.NAVER_MAP_CLIENT_ID,
          "x-ncp-apigw-api-key": process.env.NAVER_MAP_CLIENT_SECRET,
          Accept: "application/json",
        },
        params: {
          query: address,
        },
      }
    );
    res.json(response.data);
  } catch (error) {
    console.error("네이버 지오코딩 실패:", error.message);
    res.status(500).json({ error: "Geocoding failed" });
  }
};

exports.PostLocation = async (req, res) => {
  const { address, phone1, phone2, OPDays, startTime, endTime } = req.body;
  try {
    const count = await Location.count();
    if (!count) {
      await Location.create({
        address,
        phone1,
        phone2,
        op_days: OPDays,
        start_time: startTime,
        end_time: endTime,
      });
    } else {
      const existing = await Location.findOne();
      await existing.update({
        address,
        phone1,
        phone2,
        op_days: OPDays,
        start_time: startTime,
        end_time: endTime,
      });
    }
    res.status(200).json({ message: "오시는길 정보 저장 완료" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "오시는길 정보 수정 실패(서버)" });
  }
};

exports.GetLocation = async (req, res) => {
  try {
    const existing = await Location.findOne();
    res.status(200).json({ result: existing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "오시는길 정보 수정 실패(서버)" });
  }
};

exports.PostFooter = async (req, res) => {
  const { title, description } = req.body;
  try {
    const count = await Footer.count();
    if (!count) {
      await Footer.create({
        title,
        description,
      });
    } else {
      const existing = await Footer.findOne();
      await existing.update({
        title,
        description,
      });
    }
    res.status(200).json({ message: "푸터 정보 저장 완료" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "푸터 정보 저장 실패(서버)" });
  }
};
exports.GetFooter = async (req, res) => {
  try {
    const existing = await Footer.findOne();
    res.status(200).json({ result: existing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "오시는길 정보 수정 실패(서버)" });
  }
};
