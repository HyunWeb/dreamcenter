// 다국어 문구 점검: npm run i18n:check
//  1. 코드의 t("키") / i18n.t("키")가 ko.json에 모두 있는지
//  2. ko.json에 있는데 코드에서 안 쓰는 키 (경고)
//  3. 다른 언어 파일(ja.json 등)이 ko.json과 같은 키를 갖는지
//  4. 코드에 하드코딩된 한글이 남았는지 (주석, console.*, 언어 파일 제외)
// 규칙: 키는 항상 t("문자열 그대로")로 쓴다. 변수로 키를 만들면 1·2번이 못 잡는다.
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", "src");
const LOCALES = path.join(SRC, "i18n", "locales");

const flatten = (obj, prefix = "", out = {}) => {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
};

const walk = (dir, files = []) => {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, files);
    else if (/\.(ts|tsx)$/.test(name)) files.push(p);
  }
  return files;
};

// 주석을 지운다 (줄 번호는 유지)
const stripComments = (s) =>
  s
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

const ko = flatten(JSON.parse(fs.readFileSync(path.join(LOCALES, "ko.json"), "utf8")));
const used = new Map(); // key -> 처음 쓰인 위치
const hangul = [];
const KEY_RE = /\bt\(\s*["'`]([A-Za-z0-9_.]+)["'`]/g;

for (const file of walk(SRC)) {
  const rel = path.relative(SRC, file);
  const code = stripComments(fs.readFileSync(file, "utf8"));
  for (const m of code.matchAll(KEY_RE)) {
    if (!used.has(m[1])) {
      const line = code.slice(0, m.index).split("\n").length;
      used.set(m[1], `${rel}:${line}`);
    }
  }
  code.split("\n").forEach((line, i) => {
    if (/[가-힣]/.test(line) && !/console\.(log|error|warn|info)/.test(line)) {
      hangul.push(`${rel}:${i + 1}  ${line.trim().slice(0, 80)}`);
    }
  });
}

let errors = 0;
const missing = [...used].filter(([k]) => !(k in ko));
if (missing.length) {
  errors += missing.length;
  console.log(`\n[오류] ko.json에 없는 키 ${missing.length}개`);
  missing.forEach(([k, at]) => console.log(`  ${k}  (${at})`));
}

const unused = Object.keys(ko).filter((k) => !used.has(k));
if (unused.length) {
  console.log(`\n[경고] 코드에서 안 쓰는 키 ${unused.length}개`);
  unused.forEach((k) => console.log(`  ${k}`));
}

for (const name of fs.readdirSync(LOCALES)) {
  if (name === "ko.json" || !name.endsWith(".json")) continue;
  const other = flatten(JSON.parse(fs.readFileSync(path.join(LOCALES, name), "utf8")));
  const lack = Object.keys(ko).filter((k) => !(k in other));
  const extra = Object.keys(other).filter((k) => !(k in ko));
  if (lack.length || extra.length) {
    errors += lack.length;
    console.log(`\n[오류] ${name}: 빠진 키 ${lack.length}개, ko.json에 없는 키 ${extra.length}개`);
    lack.forEach((k) => console.log(`  빠짐: ${k}`));
    extra.forEach((k) => console.log(`  남음: ${k}`));
  }
}

if (hangul.length) {
  errors += hangul.length;
  console.log(`\n[오류] 코드에 남은 한글 ${hangul.length}줄`);
  hangul.forEach((h) => console.log(`  ${h}`));
}

console.log(
  `\n키 ${Object.keys(ko).length}개, 코드에서 사용 ${used.size}개 → ${errors ? `문제 ${errors}건` : "통과"}`
);
process.exit(errors ? 1 : 0);
