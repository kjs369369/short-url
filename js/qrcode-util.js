/**
 * QR코드 생성 및 커스터마이징 유틸리티
 * - CDN으로 로드된 글로벌 qrcode 함수 사용
 */

/**
 * QR코드를 캔버스에 렌더링
 * @param {HTMLCanvasElement} canvas - 대상 캔버스
 * @param {string} url - 인코딩할 URL
 * @param {Object} options - 렌더링 옵션
 * @param {number} options.size - 캔버스 크기 (px)
 * @param {string} options.fgColor - 전경색 (hex)
 * @param {string} options.bgColor - 배경색 (hex)
 * @param {HTMLImageElement|null} options.logo - 로고 이미지
 * @returns {HTMLCanvasElement}
 */
export function renderQR(canvas, url, options) {
  const { size = 256, fgColor = '#ffffff', bgColor = '#000000', logo = null } = options;

  // QR 데이터 생성 (typeNumber=0: 자동, errorCorrectionLevel='M')
  const qr = window.qrcode(0, 'M');
  qr.addData(url);
  qr.make();

  const ctx = canvas.getContext('2d');
  const moduleCount = qr.getModuleCount();
  const cellSize = size / moduleCount;

  // 캔버스 크기 설정
  canvas.width = size;
  canvas.height = size;

  // 배경 채우기
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, size, size);

  // QR 모듈 그리기
  ctx.fillStyle = fgColor;
  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (qr.isDark(row, col)) {
        ctx.fillRect(
          col * cellSize,
          row * cellSize,
          Math.ceil(cellSize),
          Math.ceil(cellSize),
        );
      }
    }
  }

  // 로고 오버레이 (약 25% 크기, 흰색 패딩 포함)
  if (logo) {
    const logoSize = size * 0.25;
    const padding = logoSize * 0.08;
    const totalSize = logoSize + padding * 2;
    const x = (size - totalSize) / 2;
    const y = (size - totalSize) / 2;

    // 흰색 패딩 배경
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, totalSize, totalSize);

    // 로고 이미지
    ctx.drawImage(logo, x + padding, y + padding, logoSize, logoSize);
  }

  return canvas;
}

/**
 * QR코드 캔버스를 PNG로 다운로드
 * @param {HTMLCanvasElement} canvas - 대상 캔버스
 * @param {string} [filename='qr-code.png'] - 파일명
 */
export function downloadQR(canvas, filename = 'qr-code.png') {
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = filename;
  link.click();
}
