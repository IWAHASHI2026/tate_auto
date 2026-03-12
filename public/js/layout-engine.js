const LayoutEngine = (() => {
  const ELEMENT_ORDER = [
    'eventName', 'awardName', 'recipientName',
    'bodyText', 'dateText', 'orgName', 'representativeName'
  ];

  // 要素間の余白の重み付け
  // index 0: 上端→eventName, 1: eventName→awardName, ...
  const GAP_WEIGHTS = [
    0.6,  // 上端
    1.5,  // イベント名 → 賞名
    1.8,  // 賞名 → 受賞者名
    1.5,  // 受賞者名 → 本文
    1.8,  // 本文 → 日付
    0.6,  // 日付 → 団体名
    0.5,  // 団体名 → 代表者名
    0.6   // 下端
  ];

  function calculateLayout(textData, template) {
    const { width, height, centerX, padding, textElements } = template;
    const elements = [];

    for (const type of ELEMENT_ORDER) {
      const text = textData[type] || '';
      if (!text.trim()) continue;

      const elemDef = textElements[type];
      let displayText = text;
      let lines = [text];
      let fontSize = elemDef.fontSize;

      // 受賞者名フォーマット
      if (type === 'recipientName') {
        displayText = TextUtils.formatRecipientName(text);
        lines = [displayText];
      }

      // フォントサイズ自動調整
      fontSize = TextUtils.fitFontSize(
        displayText, elemDef.fontSize, elemDef.maxWidth, elemDef.fontWeight
      );

      // 本文のみ自動改行
      if (type === 'bodyText') {
        lines = TextUtils.wrapText(displayText, fontSize, elemDef.maxWidth, elemDef.fontWeight);
      }

      elements.push({
        type,
        text: displayText,
        x: centerX,
        y: height * elemDef.yRatio, // 初期Y位置
        fontSize,
        fontWeight: elemDef.fontWeight,
        anchor: elemDef.anchor,
        lines,
        letterSpacing: elemDef.letterSpacing || 0,
        lineHeight: elemDef.lineHeight || null
      });
    }

    // 垂直余白分配
    adjustVerticalSpacing(elements, template);

    return { width, height, elements };
  }

  function getElementHeight(elem) {
    if (elem.lines.length > 1 && elem.lineHeight) {
      return elem.fontSize * elem.lineHeight * elem.lines.length;
    }
    return elem.fontSize * 1.2;
  }

  function adjustVerticalSpacing(elements, template) {
    if (elements.length === 0) return;

    const { height, padding } = template;
    const availableHeight = height - padding.top - padding.bottom;

    // 全要素の合計高さ
    let totalContentHeight = 0;
    for (const elem of elements) {
      totalContentHeight += getElementHeight(elem);
    }

    // 存在する要素に対応するgapの重みを構築
    // gapは: 上端, 要素間(n-1個), 下端 = n+1個
    const gapWeights = [];

    // 上端の重み
    gapWeights.push(GAP_WEIGHTS[0]);

    // 要素間の重み - ELEMENT_ORDERでのインデックスに基づく
    for (let i = 1; i < elements.length; i++) {
      const prevIdx = ELEMENT_ORDER.indexOf(elements[i - 1].type);
      // prevIdx + 1 がGAP_WEIGHTSでの対応する重み
      const weightIdx = prevIdx + 1;
      gapWeights.push(GAP_WEIGHTS[weightIdx] || 1.0);
    }

    // 下端の重み
    gapWeights.push(GAP_WEIGHTS[GAP_WEIGHTS.length - 1]);

    const totalWeight = gapWeights.reduce((sum, w) => sum + w, 0);
    const totalGap = availableHeight - totalContentHeight;

    // 各gapのサイズを計算
    const gaps = gapWeights.map(w => Math.max(totalGap * (w / totalWeight), 3));

    // Y座標を割り当て
    let currentY = padding.top + gaps[0];

    for (let i = 0; i < elements.length; i++) {
      const elem = elements[i];
      const elemHeight = getElementHeight(elem);

      if (elem.lines.length > 1 && elem.lineHeight) {
        // 複数行の場合、最初の行のY座標を設定
        elem.y = Math.round((currentY + elem.fontSize) * 10) / 10;
      } else {
        // 単一行の場合、ベースラインを要素の中央に
        elem.y = Math.round((currentY + elemHeight * 0.85) * 10) / 10;
      }

      currentY += elemHeight;

      // 次の要素との間のgap
      if (i < elements.length - 1) {
        currentY += gaps[i + 1];
      }
    }
  }

  return { calculateLayout };
})();
