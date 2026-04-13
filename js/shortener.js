// URL 단축 엔진 - 영문/한글 슬러그 생성

// 혼동되는 문자 제외 (0, O, I, l, 1)
const ENGLISH_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';

// 한글 단어 풀 (50개 이상)
const KOREAN_WORDS = {
  nature: ['하늘', '바다', '별', '달', '숲', '강', '꽃', '산', '구름', '바람', '눈', '비', '안개', '노을', '무지개', '호수', '섬', '파도', '햇빛', '새벽'],
  colors: ['파랑', '빨강', '하양', '초록', '보라', '노랑', '분홍', '은빛', '금빛', '검정'],
  things: ['사랑', '희망', '빛', '길', '나무', '돌', '새', '고양이', '여우', '토끼', '나비', '소리', '향기', '시간', '꿈', '웃음', '여행', '음악', '책', '우산'],
};

const ALL_KOREAN_WORDS = [
  ...KOREAN_WORDS.nature,
  ...KOREAN_WORDS.colors,
  ...KOREAN_WORDS.things,
];

/**
 * 영문 랜덤 슬러그 생성
 * @param {number} length - 슬러그 길이 (기본값: 5)
 * @returns {string}
 */
export function generateEnglishSlug(length = 5) {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += ENGLISH_CHARS.charAt(Math.floor(Math.random() * ENGLISH_CHARS.length));
  }
  return result;
}

/**
 * 한글 랜덤 슬러그 생성 (2개 단어 조합)
 * @returns {string} 예: "하늘바다", "별빛사랑"
 */
export function generateKoreanSlug() {
  const word1 = ALL_KOREAN_WORDS[Math.floor(Math.random() * ALL_KOREAN_WORDS.length)];
  const word2 = ALL_KOREAN_WORDS[Math.floor(Math.random() * ALL_KOREAN_WORDS.length)];
  return word1 + word2;
}

/**
 * URL 정규화 - http(s):// 없으면 https:// 추가
 * @param {string} url
 * @returns {string}
 */
export function normalizeUrl(url) {
  if (!/^https?:\/\//i.test(url)) {
    return 'https://' + url;
  }
  return url;
}

/**
 * URL 유효성 검사
 * @param {string} url
 * @returns {boolean}
 */
export function isValidUrl(url) {
  try {
    new URL(normalizeUrl(url));
    return true;
  } catch {
    return false;
  }
}

/**
 * 커스텀 슬러그 유효성 검사
 * 한글, 영문, 숫자, 하이픈 허용 (2~30자)
 * @param {string} slug
 * @returns {boolean}
 */
export function validateCustomSlug(slug) {
  return /^[가-힣a-zA-Z0-9-]{2,30}$/.test(slug);
}
