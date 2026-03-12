const SvgRenderer = (() => {
  const FONT_FAMILY = "'Noto Sans JP', 'Hiragino Sans', 'Yu Gothic', sans-serif";
  const TEXT_COLOR = '#1a1a1a';
  const BG_COLOR = '#ffffff';
  const BORDER_MARGIN = 20;

  // 枠SVGキャッシュ
  const borderCache = {};

  async function fetchBorderSvg(templateId, borderFile) {
    if (borderCache[templateId]) {
      return borderCache[templateId];
    }
    try {
      const response = await fetch(borderFile);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      // SVGの中身（<svg>タグの内側）を取得
      const match = text.match(/<svg[^>]*>([\s\S]*)<\/svg>/i);
      if (match) {
        borderCache[templateId] = match[1];
        return match[1];
      }
      throw new Error('Invalid SVG');
    } catch (e) {
      console.warn(`Border SVG load failed for ${templateId}, using fallback:`, e);
      return null;
    }
  }

  function renderBorderFallback(borderStyle, width, height) {
    const m = BORDER_MARGIN;
    const w = width - m * 2;
    const h = height - m * 2;

    switch (borderStyle) {
      case 'simple-line':
        return `
          <rect x="${m}" y="${m}" width="${w}" height="${h}" rx="2" ry="2"
                fill="none" stroke="${TEXT_COLOR}" stroke-width="1.5"/>
          <line x1="${m}" y1="${m}" x2="${m + 15}" y2="${m + 15}" stroke="${TEXT_COLOR}" stroke-width="1"/>
          <line x1="${width - m}" y1="${m}" x2="${width - m - 15}" y2="${m + 15}" stroke="${TEXT_COLOR}" stroke-width="1"/>
          <line x1="${m}" y1="${height - m}" x2="${m + 15}" y2="${height - m - 15}" stroke="${TEXT_COLOR}" stroke-width="1"/>
          <line x1="${width - m}" y1="${height - m}" x2="${width - m - 15}" y2="${height - m - 15}" stroke="${TEXT_COLOR}" stroke-width="1"/>`;

      case 'double-line':
        return `
          <rect x="${m}" y="${m}" width="${w}" height="${h}" rx="2" ry="2"
                fill="none" stroke="${TEXT_COLOR}" stroke-width="2"/>
          <rect x="${m + 10}" y="${m + 10}" width="${w - 20}" height="${h - 20}" rx="1" ry="1"
                fill="none" stroke="${TEXT_COLOR}" stroke-width="0.8"/>`;

      case 'leaf': {
        let leaves = '';
        // 基本矩形枠
        leaves += `<rect x="${m}" y="${m}" width="${w}" height="${h}" rx="2" ry="2"
                         fill="none" stroke="${TEXT_COLOR}" stroke-width="1.5"/>`;
        // 下部中央に12個の葉
        const cx = width / 2;
        const cy = height - m - 10;
        for (let i = 0; i < 12; i++) {
          const angle = (i * 30) * Math.PI / 180;
          const lx = cx + Math.cos(angle) * 25;
          const ly = cy + Math.sin(angle) * 12;
          const rot = (i * 30) - 90;
          leaves += `<path d="M0,0 C3,-8 8,-12 0,-18 C-8,-12 -3,-8 0,0Z"
                           transform="translate(${lx},${ly}) rotate(${rot}) scale(0.8)"
                           fill="#4a7c59" opacity="0.7"/>
                     <line x1="0" y1="0" x2="0" y2="-16"
                           transform="translate(${lx},${ly}) rotate(${rot}) scale(0.8)"
                           stroke="#4a7c59" stroke-width="0.5" opacity="0.5"/>`;
        }
        // 左下角に5個の葉
        for (let i = 0; i < 5; i++) {
          const angle = (i * 18 + 225) * Math.PI / 180;
          const lx = m + 20 + Math.cos(angle) * 20;
          const ly = height - m - 20 + Math.sin(angle) * 20;
          const rot = (i * 18 + 225) - 90;
          leaves += `<path d="M0,0 C3,-8 8,-12 0,-18 C-8,-12 -3,-8 0,0Z"
                           transform="translate(${lx},${ly}) rotate(${rot}) scale(0.7)"
                           fill="#4a7c59" opacity="0.7"/>`;
        }
        // 右下角に5個の葉
        for (let i = 0; i < 5; i++) {
          const angle = (i * 18 + 270) * Math.PI / 180;
          const lx = width - m - 20 + Math.cos(angle) * 20;
          const ly = height - m - 20 + Math.sin(angle) * 20;
          const rot = (i * 18 + 270) - 90;
          leaves += `<path d="M0,0 C3,-8 8,-12 0,-18 C-8,-12 -3,-8 0,0Z"
                           transform="translate(${lx},${ly}) rotate(${rot}) scale(0.7)"
                           fill="#4a7c59" opacity="0.7"/>`;
        }
        return leaves;
      }

      case 'floral': {
        let floral = '';
        floral += `<rect x="${m}" y="${m}" width="${w}" height="${h}" rx="2" ry="2"
                         fill="none" stroke="${TEXT_COLOR}" stroke-width="1.5"/>`;
        // 6箇所: 四隅 + 上下中央
        const positions = [
          [m + 10, m + 10],
          [width - m - 10, m + 10],
          [m + 10, height - m - 10],
          [width - m - 10, height - m - 10],
          [width / 2, m + 5],
          [width / 2, height - m - 5]
        ];
        for (const [fx, fy] of positions) {
          // 6枚の花弁
          for (let p = 0; p < 6; p++) {
            const angle = (p * 60) * Math.PI / 180;
            const px = fx + Math.cos(angle) * 6;
            const py = fy + Math.sin(angle) * 6;
            floral += `<circle cx="${px}" cy="${py}" r="4" fill="${TEXT_COLOR}" opacity="0.15"/>`;
          }
          // 中心円
          floral += `<circle cx="${fx}" cy="${fy}" r="3" fill="${TEXT_COLOR}" opacity="0.3"/>`;
        }
        return floral;
      }

      case 'ornamental': {
        let orn = '';
        // 二重矩形枠
        orn += `<rect x="${m}" y="${m}" width="${w}" height="${h}" rx="2" ry="2"
                       fill="none" stroke="#333" stroke-width="1.5"/>`;
        orn += `<rect x="${m + 8}" y="${m + 8}" width="${w - 16}" height="${h - 16}" rx="1" ry="1"
                       fill="none" stroke="#333" stroke-width="0.5"/>`;
        // 上部中央オーナメント
        const topCx = width / 2;
        const topCy = m + 4;
        orn += `<path d="M${topCx - 30},${topCy} Q${topCx - 15},${topCy - 10} ${topCx},${topCy} Q${topCx + 15},${topCy - 10} ${topCx + 30},${topCy}"
                       fill="none" stroke="#333" stroke-width="1.2" opacity="0.6"/>`;
        orn += `<circle cx="${topCx}" cy="${topCy - 5}" r="2.5" fill="#333" opacity="0.6"/>`;
        // 下部中央オーナメント
        const botCy = height - m - 4;
        orn += `<path d="M${topCx - 30},${botCy} Q${topCx - 15},${botCy + 10} ${topCx},${botCy} Q${topCx + 15},${botCy + 10} ${topCx + 30},${botCy}"
                       fill="none" stroke="#333" stroke-width="1.2" opacity="0.6"/>`;
        return orn;
      }

      case 'geometric': {
        let geo = '';
        geo += `<rect x="${m}" y="${m}" width="${w}" height="${h}"
                       fill="none" stroke="${TEXT_COLOR}" stroke-width="1.5"/>`;
        // 四隅にL字型太線
        const len = 20;
        const sw = 3;
        // 左上
        geo += `<line x1="${m}" y1="${m}" x2="${m + len}" y2="${m}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        geo += `<line x1="${m}" y1="${m}" x2="${m}" y2="${m + len}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        // 右上
        geo += `<line x1="${width - m}" y1="${m}" x2="${width - m - len}" y2="${m}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        geo += `<line x1="${width - m}" y1="${m}" x2="${width - m}" y2="${m + len}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        // 左下
        geo += `<line x1="${m}" y1="${height - m}" x2="${m + len}" y2="${height - m}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        geo += `<line x1="${m}" y1="${height - m}" x2="${m}" y2="${height - m - len}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        // 右下
        geo += `<line x1="${width - m}" y1="${height - m}" x2="${width - m - len}" y2="${height - m}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        geo += `<line x1="${width - m}" y1="${height - m}" x2="${width - m}" y2="${height - m - len}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        // 上下中央に太線アクセント
        const accentLen = 60;
        geo += `<line x1="${width / 2 - accentLen / 2}" y1="${m}" x2="${width / 2 + accentLen / 2}" y2="${m}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        geo += `<line x1="${width / 2 - accentLen / 2}" y1="${height - m}" x2="${width / 2 + accentLen / 2}" y2="${height - m}" stroke="${TEXT_COLOR}" stroke-width="${sw}"/>`;
        return geo;
      }

      default:
        return `<rect x="${m}" y="${m}" width="${w}" height="${h}" rx="2" ry="2"
                       fill="none" stroke="${TEXT_COLOR}" stroke-width="1.5"/>`;
    }
  }

  async function renderBorderAsync(template) {
    const svgContent = await fetchBorderSvg(template.id, template.borderFile);
    if (svgContent) {
      return `<g id="border">${svgContent}</g>`;
    }
    return `<g id="border">${renderBorderFallback(template.borderStyle, template.width, template.height)}</g>`;
  }

  function renderTextElement(elem) {
    const commonAttrs = `x="${elem.x}" text-anchor="${elem.anchor}"
      font-family="${FONT_FAMILY}"
      font-weight="${elem.fontWeight}" fill="${TEXT_COLOR}"`;

    const letterSpacingAttr = elem.letterSpacing ? ` letter-spacing="${elem.letterSpacing}"` : '';

    if (elem.lines.length > 1 && elem.lineHeight) {
      // 複数行テキスト（本文）
      const tspans = elem.lines.map((line, i) => {
        const lineY = Math.round((elem.y + i * elem.fontSize * elem.lineHeight) * 10) / 10;
        return `  <tspan x="${elem.x}" y="${lineY}">${escapeXml(line)}</tspan>`;
      }).join('\n');

      return `<text ${commonAttrs} font-size="${elem.fontSize}"${letterSpacingAttr}>
${tspans}
</text>`;
    }

    // 単一行テキスト
    return `<text ${commonAttrs}
      y="${elem.y}" font-size="${elem.fontSize}"${letterSpacingAttr}>${escapeXml(elem.lines[0] || elem.text)}</text>`;
  }

  function escapeXml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  async function renderForPreview(layout, template) {
    const border = await renderBorderAsync(template);
    const texts = layout.elements.map(renderTextElement).join('\n');

    return `<svg width="100%" viewBox="0 0 ${layout.width} ${layout.height}"
  xmlns="http://www.w3.org/2000/svg">
  <rect width="${layout.width}" height="${layout.height}" fill="${BG_COLOR}"/>
  ${border}
  ${texts}
</svg>`;
  }

  async function render(layout, template) {
    const border = await renderBorderAsync(template);
    const texts = layout.elements.map(renderTextElement).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     width="${layout.width}" height="${layout.height}"
     viewBox="0 0 ${layout.width} ${layout.height}">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&amp;display=swap');
    </style>
  </defs>
  <rect width="${layout.width}" height="${layout.height}" fill="${BG_COLOR}"/>
  ${border}
  ${texts}
</svg>`;
  }

  return {
    renderForPreview,
    render
  };
})();
