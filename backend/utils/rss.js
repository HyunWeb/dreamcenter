// 블로그 RSS·Atom 피드를 소식 목록 형태로 바꾼다.
// 네이버 블로그(RSS 2.0)뿐 아니라 다른 블로그 서비스도 주소만 바꿔 연결할 수 있게,
// 서비스마다 다른 썸네일 위치와 Atom 형식을 함께 처리한다.
const { parseStringPromise } = require("xml2js");

// xml2js는 속성이 있는 태그를 { _: 글자, $: 속성 } 객체로 준다.
const text = (value) => {
  const v = Array.isArray(value) ? value[0] : value;
  if (v == null) return "";
  if (typeof v === "string") return v;
  return typeof v._ === "string" ? v._ : "";
};
const attr = (value, name) => {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.$ ? v.$[name] : undefined;
};

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decodeEntities = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code) => {
    if (code[0] === "#") {
      const n =
        code[1].toLowerCase() === "x"
          ? parseInt(code.slice(2), 16)
          : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });

// HTML 태그를 모두 지우고 공백을 정리한 설명문
const toPlainText = (html) =>
  decodeEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

const firstImgSrc = (html) => {
  const m = html.match(/<img[^>]*src=["']([^"']+)["']/i);
  return m ? decodeEntities(m[1]) : null;
};

// 썸네일 찾는 순서: media:thumbnail → media:content(이미지) → enclosure(이미지) → 본문 첫 이미지
const findImage = (item, html) => {
  // url 속성으로 주는 곳과 태그 안 글자로 주는 곳(note)이 있다.
  const thumb =
    attr(item["media:thumbnail"], "url") || text(item["media:thumbnail"]).trim();
  if (thumb) return thumb;

  for (const media of item["media:content"] || []) {
    const url = attr(media, "url");
    const type = attr(media, "type") || "";
    const medium = attr(media, "medium") || "";
    if (url && (medium === "image" || type.startsWith("image/"))) return url;
  }
  for (const enc of item.enclosure || []) {
    const url = attr(enc, "url");
    if (url && (attr(enc, "type") || "").startsWith("image/")) return url;
  }
  return firstImgSrc(html);
};

// 기존 화면 형식 유지: 2026.11.25.14:05
// 서버(컨테이너)는 UTC로 돌기 때문에 시간대를 지정해서 만든다.
// 지정하지 않으면 9시간 이르게, 자정 무렵 글은 하루 전 날짜로 표시된다.
const SITE_TIMEZONE = process.env.SITE_TIMEZONE || "Asia/Seoul";
const formatDate = (raw) => {
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: SITE_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((p) => [p.type, p.value])
  );
  return `${parts.year}.${parts.month}.${parts.day}.${parts.hour}:${parts.minute}`;
};

const fromRssItem = (item) => {
  const html = text(item["content:encoded"]) || text(item.description);
  return {
    title: toPlainText(text(item.title)),
    link: text(item.link).trim(),
    date: formatDate(text(item.pubDate) || text(item["dc:date"])),
    description: toPlainText(text(item.description) || html),
    img: findImage(item, html),
  };
};

const fromAtomEntry = (entry) => {
  const links = entry.link || [];
  const alternate =
    links.find((l) => !attr(l, "rel") || attr(l, "rel") === "alternate") ||
    links[0];
  const html = text(entry.content) || text(entry.summary);
  return {
    title: toPlainText(text(entry.title)),
    link: attr(alternate, "href") || "",
    date: formatDate(text(entry.published) || text(entry.updated)),
    description: toPlainText(text(entry.summary) || html),
    img: findImage(entry, html),
  };
};

// RSS 2.0, RSS 1.0(RDF), Atom을 지원한다.
const parseFeed = async (xml) => {
  const parsed = await parseStringPromise(xml);
  if (parsed.rss) {
    return (parsed.rss.channel?.[0]?.item || []).map(fromRssItem);
  }
  if (parsed["rdf:RDF"]) {
    return (parsed["rdf:RDF"].item || []).map(fromRssItem);
  }
  if (parsed.feed) {
    return (parsed.feed.entry || []).map(fromAtomEntry);
  }
  throw new Error("지원하지 않는 피드 형식");
};

module.exports = { parseFeed, toPlainText };
