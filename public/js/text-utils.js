const TextUtils = (() => {
  let ctx = null;

  // 行頭禁止文字
  const LINE_START_PROHIBITED = '）」』】〕〉》｝〗〙〛、。，．・：；？！ー～…‥っゃゅょぁぃぅぇぉッャュョァィゥェォ';
  // 行末禁止文字
  const LINE_END_PROHIBITED = '（「『【〔〈《｛〖〘〚';
  // 自然な改行ポイント（この文字の後ろで改行しやすい）
  const NATURAL_BREAK_CHARS = '、。，．をにはでがとのへもやからまたけれどばなりれ';

  function init() {
    const canvas = document.createElement('canvas');
    ctx = canvas.getContext('2d');
  }

  function measureWidth(text, fontSize, fontWeight) {
    ctx.font = `${fontWeight} ${fontSize}px 'Noto Sans JP', sans-serif`;
    return ctx.measureText(text).width;
  }

  function fitFontSize(text, baseFontSize, maxWidth, fontWeight, minFontSize = 8) {
    let fontSize = baseFontSize;
    while (fontSize > minFontSize) {
      const width = measureWidth(text, fontSize, fontWeight);
      if (width <= maxWidth) {
        return fontSize;
      }
      fontSize -= 0.5;
    }
    return minFontSize;
  }

  function isLineStartProhibited(ch) {
    return LINE_START_PROHIBITED.includes(ch);
  }

  function isLineEndProhibited(ch) {
    return LINE_END_PROHIBITED.includes(ch);
  }

  function isNaturalBreak(ch) {
    return NATURAL_BREAK_CHARS.includes(ch);
  }

  function applyKinsoku(currentLine, nextChar) {
    // 次の文字が行頭禁止文字 → 現在行に含める
    if (nextChar && isLineStartProhibited(nextChar)) {
      return { line: currentLine + nextChar, consumed: true };
    }
    // 現在行の最後の文字が行末禁止文字 → 次の行に送る
    if (currentLine.length > 0 && isLineEndProhibited(currentLine[currentLine.length - 1])) {
      const lastChar = currentLine[currentLine.length - 1];
      return { line: currentLine.slice(0, -1), pushToNext: lastChar, consumed: false };
    }
    return { line: currentLine, consumed: false };
  }

  function scoreBreakPosition(text, pos, avgLen) {
    let score = 0;
    // 助詞・句読点の後ろ
    if (pos > 0 && isNaturalBreak(text[pos - 1])) {
      score += 5;
    }
    // 行頭禁止文字の前 (次の文字が行頭禁止)
    if (pos < text.length && isLineStartProhibited(text[pos])) {
      score -= 20;
    }
    // 行末禁止文字
    if (pos > 0 && isLineEndProhibited(text[pos - 1])) {
      score -= 20;
    }
    // 行長の均等さ
    const deviation = Math.abs(pos - avgLen);
    score -= 0.5 * deviation;
    return score;
  }

  function balanceLines(lines, fontSize, maxWidth, fontWeight) {
    const fullText = lines.join('');
    const totalChars = fullText.length;
    const lineCount = lines.length;
    const avgCharsPerLine = totalChars / lineCount;

    const result = [];
    let remaining = fullText;

    for (let i = 0; i < lineCount - 1; i++) {
      let targetLen = Math.round(avgCharsPerLine);

      // maxWidth超過チェック
      while (targetLen > 1 && measureWidth(remaining.slice(0, targetLen), fontSize, fontWeight) > maxWidth) {
        targetLen--;
      }

      // 前後3文字の範囲で最適な改行位置を探索
      let bestPos = targetLen;
      let bestScore = -Infinity;

      const searchStart = Math.max(1, targetLen - 3);
      const searchEnd = Math.min(remaining.length - 1, targetLen + 3);

      for (let pos = searchStart; pos <= searchEnd; pos++) {
        const score = scoreBreakPosition(remaining, pos, avgCharsPerLine);
        if (score > bestScore) {
          bestScore = score;
          bestPos = pos;
        }
      }

      let line = remaining.slice(0, bestPos);
      remaining = remaining.slice(bestPos);

      // 禁則処理
      if (remaining.length > 0 && isLineStartProhibited(remaining[0])) {
        line += remaining[0];
        remaining = remaining.slice(1);
      }
      if (line.length > 0 && isLineEndProhibited(line[line.length - 1])) {
        remaining = line[line.length - 1] + remaining;
        line = line.slice(0, -1);
      }

      result.push(line);
    }

    // 最終行
    if (remaining.length > 0) {
      // 最終行がmaxWidth超過なら追加分割
      if (measureWidth(remaining, fontSize, fontWeight) > maxWidth) {
        const extraLines = splitToFit(remaining, fontSize, maxWidth, fontWeight);
        result.push(...extraLines);
      } else {
        result.push(remaining);
      }
    }

    return result;
  }

  function splitToFit(text, fontSize, maxWidth, fontWeight) {
    const lines = [];
    let current = '';

    for (const ch of text) {
      const test = current + ch;
      if (measureWidth(test, fontSize, fontWeight) > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) {
      lines.push(current);
    }
    return lines;
  }

  function wrapText(text, fontSize, maxWidth, fontWeight) {
    // Phase 1: 1行チェック
    if (measureWidth(text, fontSize, fontWeight) <= maxWidth) {
      return [text];
    }

    // Phase 2: 幅ベース分割
    const lines = [];
    let currentLine = '';

    for (const ch of text) {
      const testLine = currentLine + ch;
      if (measureWidth(testLine, fontSize, fontWeight) > maxWidth && currentLine.length > 0) {
        // 禁則処理
        const kinsoku = applyKinsoku(currentLine, ch);
        if (kinsoku.consumed) {
          lines.push(kinsoku.line);
          currentLine = '';
          continue;
        }
        if (kinsoku.pushToNext) {
          lines.push(kinsoku.line);
          currentLine = kinsoku.pushToNext + ch;
          continue;
        }
        lines.push(currentLine);
        currentLine = ch;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }

    // Phase 3: 行バランス調整
    if (lines.length > 1) {
      return balanceLines(lines, fontSize, maxWidth, fontWeight);
    }

    return lines;
  }

  function formatRecipientName(name) {
    if (!name || name.trim() === '') return name;

    // 末尾に「殿」または「様」がある場合 → 半角→全角スペース統一のみ
    if (/[殿様]$/.test(name.trim())) {
      return name.replace(/ /g, '\u3000');
    }

    // スペースがある場合 → 全角スペースに統一し「　殿」を付与
    if (/[\s\u3000]/.test(name)) {
      return name.replace(/[\s\u3000]+/g, '\u3000') + '\u3000殿';
    }

    // スペースがない場合 → そのまま「　殿」を付与
    return name + '\u3000殿';
  }

  return {
    init,
    measureWidth,
    fitFontSize,
    wrapText,
    formatRecipientName
  };
})();
