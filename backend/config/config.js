require("dotenv").config();

const development = {
  username: process.env.DB_USER_DEV,
  password: process.env.DB_PASSWORD_DEV,
  database: process.env.DB_NAME_DEV,
  host: process.env.DB_HOST_DEV,
  port: process.env.DB_PORT || 3306,
  dialect: process.env.DB_DIALECT,
  timezone: process.env.DB_TIMEZONE,
  logging: console.log,
};

const test = {};
const production = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  dialect: process.env.DB_DIALECT,
  timezone: process.env.DB_TIMEZONE,
  logging: console.log,
  // MySQL 8 기본 인증(caching_sha2_password)은 첫 접속 때 암호화된 통로가 필요하다.
  // mysql2 3.15+는 TLS 없이 공개 키를 받는 것을 막으므로 TLS로 접속한다
  // (DB는 같은 Docker 네트워크 안의 컨테이너, 인증서는 MySQL이 자동 생성한 자체 서명).
  dialectOptions: { ssl: { rejectUnauthorized: false } },
};

module.exports = { development, production };
