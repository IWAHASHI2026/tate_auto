document.addEventListener('DOMContentLoaded', () => {
  // フォント読み込み完了を待つ
  document.fonts.ready.then(() => {
    TextUtils.init();
    initApp();
  });
});

function initApp() {
  // DOM要素取得
  const templateBtns = document.querySelectorAll('.template-btn');
  const eventNameInput = document.getElementById('eventName');
  const awardNameInput = document.getElementById('awardName');
  const recipientNameInput = document.getElementById('recipientName');
  const bodyTextInput = document.getElementById('bodyText');
  const dateTextInput = document.getElementById('dateText');
  const orgNameInput = document.getElementById('orgName');
  const representativeNameInput = document.getElementById('representativeName');
  const downloadBtn = document.getElementById('downloadBtn');
  const previewContainer = document.getElementById('previewContainer');

  let selectedTemplateId = 'a';
  let debounceTimer = null;

  // テンプレート選択
  templateBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      templateBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedTemplateId = btn.dataset.template;
      updatePreview();
    });
  });

  // テキスト入力（debounce 150ms）
  const inputs = [
    eventNameInput, awardNameInput, recipientNameInput,
    bodyTextInput, dateTextInput, orgNameInput, representativeNameInput
  ];

  inputs.forEach(input => {
    input.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(updatePreview, 150);
    });
  });

  // ダウンロード
  downloadBtn.addEventListener('click', downloadSvg);

  function getTextData() {
    return {
      eventName: eventNameInput.value,
      awardName: awardNameInput.value,
      recipientName: recipientNameInput.value,
      bodyText: bodyTextInput.value,
      dateText: dateTextInput.value,
      orgName: orgNameInput.value,
      representativeName: representativeNameInput.value
    };
  }

  async function updatePreview() {
    const textData = getTextData();
    const template = Templates.getTemplate(selectedTemplateId);
    const layout = LayoutEngine.calculateLayout(textData, template);
    const svgHtml = await SvgRenderer.renderForPreview(layout, template);
    previewContainer.innerHTML = svgHtml;
  }

  async function downloadSvg() {
    const textData = getTextData();
    const template = Templates.getTemplate(selectedTemplateId);
    const layout = LayoutEngine.calculateLayout(textData, template);
    const svgString = await SvgRenderer.render(layout, template);

    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const awardName = textData.awardName || '表彰';
    const recipientName = textData.recipientName || '受賞者';
    const fileName = `${awardName}_${recipientName}_${selectedTemplateId}.svg`;

    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // 初回プレビュー描画
  updatePreview();
}
