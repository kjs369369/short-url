import { getAll, save, findByCode, remove, clearAll, generateId } from './storage.js';
import { generateEnglishSlug, generateKoreanSlug, normalizeUrl, isValidUrl, validateCustomSlug } from './shortener.js';
import { renderQR, downloadQR } from './qrcode-util.js';

// --- 리다이렉트 체크 (즉시 실행) ---
const hash = location.hash.slice(1);
if (hash) {
  const entry = findByCode(hash);
  if (entry) {
    location.replace(entry.originalUrl);
    // 리다이렉트 시 나머지 앱 초기화 중단
  }
}

if (!hash || !findByCode(hash)) {
  initApp();
}

function initApp() {
  // --- DOM 요소 ---
  const customSlugInput = document.getElementById('customSlug');
  const urlInput = document.getElementById('urlInput');
  const urlError = document.getElementById('urlError');
  const toggleBtns = document.querySelectorAll('.toggle-btn');
  const generateBtn = document.getElementById('generateBtn');
  const resultCard = document.getElementById('resultCard');
  const shortUrlEl = document.getElementById('shortUrl');
  const copyBtn = document.getElementById('copyBtn');
  const historyList = document.getElementById('historyList');
  const emptyHistory = document.getElementById('emptyHistory');
  const clearAllBtn = document.getElementById('clearAllBtn');

  // --- QR코드 관련 DOM ---
  const qrCanvas = document.getElementById('qrCanvas');
  const qrFgColor = document.getElementById('qrFgColor');
  const qrBgColor = document.getElementById('qrBgColor');
  const qrSize = document.getElementById('qrSize');
  const qrSizeLabel = document.getElementById('qrSizeLabel');
  const qrLogoInput = document.getElementById('qrLogo');
  const downloadQrBtn = document.getElementById('downloadQrBtn');

  let currentQrUrl = '';
  let currentLogo = null;

  // --- 모드 상태 ---
  let currentMode = 'ko';

  // --- 모드 토글 ---
  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;
    });
  });

  // --- 단축 URL 생성 ---
  generateBtn.addEventListener('click', () => {
    const url = urlInput.value.trim();

    // URL 유효성 검사
    if (!url || !isValidUrl(url)) {
      urlError.textContent = '유효한 URL을 입력해주세요';
      return;
    }
    urlError.textContent = '';

    const customSlug = customSlugInput.value.trim();
    let shortCode;
    let type;

    if (customSlug) {
      // 커스텀 슬러그 검증
      if (!validateCustomSlug(customSlug)) {
        urlError.textContent = '슬러그는 한글/영문/숫자/하이픈 2~30자만 가능합니다';
        return;
      }
      if (findByCode(customSlug)) {
        urlError.textContent = '이미 사용 중인 주소입니다';
        return;
      }
      shortCode = customSlug;
      type = 'custom';
    } else {
      // 자동 생성
      const generator = currentMode === 'ko' ? generateKoreanSlug : generateEnglishSlug;
      shortCode = generator();
      let tries = 0;
      while (findByCode(shortCode) && tries < 10) {
        shortCode = generator();
        tries++;
      }
      type = currentMode;
    }

    // 저장
    save({
      id: generateId(),
      originalUrl: normalizeUrl(url),
      shortCode,
      type,
      createdAt: new Date().toISOString(),
    });

    // 결과 카드 표시
    resultCard.classList.remove('hidden');
    resultCard.classList.add('show');

    const fullUrl = `${location.origin}${location.pathname}#${shortCode}`;
    shortUrlEl.textContent = fullUrl;

    // QR코드 렌더링
    currentQrUrl = fullUrl;
    renderCurrentQR();

    // 히스토리 갱신 및 입력 초기화
    renderHistory();
    urlInput.value = '';
    customSlugInput.value = '';
  });

  // --- 복사 버튼 ---
  copyBtn.addEventListener('click', () => {
    const text = shortUrlEl.textContent;
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = '✅ 복사됨';
      setTimeout(() => {
        copyBtn.textContent = '📋 복사';
      }, 2000);
    });
  });

  // --- QR코드 렌더링 ---
  function renderCurrentQR() {
    if (!currentQrUrl) return;
    renderQR(qrCanvas, currentQrUrl, {
      size: parseInt(qrSize.value),
      fgColor: qrFgColor.value,
      bgColor: qrBgColor.value,
      logo: currentLogo,
    });
  }

  // --- QR코드 커스터마이징 이벤트 ---
  qrFgColor.addEventListener('input', renderCurrentQR);
  qrBgColor.addEventListener('input', renderCurrentQR);
  qrSize.addEventListener('input', () => {
    qrSizeLabel.textContent = qrSize.value + 'px';
    renderCurrentQR();
  });
  qrLogoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) { currentLogo = null; renderCurrentQR(); return; }
    const img = new Image();
    img.onload = () => { currentLogo = img; renderCurrentQR(); };
    img.src = URL.createObjectURL(file);
  });
  downloadQrBtn.addEventListener('click', () => {
    downloadQR(qrCanvas, 'qr-code.png');
  });

  // --- 히스토리 렌더링 ---
  function renderHistory() {
    const entries = getAll();
    historyList.innerHTML = '';

    if (entries.length === 0) {
      emptyHistory.style.display = '';
      clearAllBtn.style.display = 'none';
      return;
    }

    emptyHistory.style.display = 'none';
    clearAllBtn.style.display = '';

    entries.forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'history-item';

      const truncatedUrl =
        entry.originalUrl.length > 35
          ? entry.originalUrl.slice(0, 35) + '...'
          : entry.originalUrl;

      const fullShortUrl = `${location.origin}${location.pathname}#${entry.shortCode}`;

      li.innerHTML = `
        <div class="history-info">
          <span class="history-original" title="${entry.originalUrl}">${truncatedUrl}</span>
          <span class="history-arrow">&rarr;</span>
          <span class="history-short">${entry.shortCode}</span>
        </div>
        <div class="history-actions">
          <button class="btn-icon btn-copy" title="복사">📋</button>
          <button class="btn-icon btn-delete" title="삭제">🗑️</button>
        </div>
      `;

      // 복사 버튼
      li.querySelector('.btn-copy').addEventListener('click', () => {
        navigator.clipboard.writeText(fullShortUrl);
      });

      // 삭제 버튼
      li.querySelector('.btn-delete').addEventListener('click', () => {
        remove(entry.id);
        renderHistory();
      });

      historyList.appendChild(li);
    });
  }

  // --- 전체 삭제 ---
  clearAllBtn.addEventListener('click', () => {
    if (confirm('모든 기록을 삭제하시겠습니까?')) {
      clearAll();
      renderHistory();
      resultCard.classList.add('hidden');
      resultCard.classList.remove('show');
    }
  });

  // --- 초기 렌더링 ---
  document.addEventListener('DOMContentLoaded', () => {
    renderHistory();
  });

  // DOMContentLoaded가 이미 발생한 경우 대비
  if (document.readyState !== 'loading') {
    renderHistory();
  }
}
