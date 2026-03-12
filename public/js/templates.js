const Templates = (() => {
  const WIDTH = 567;
  const HEIGHT = 756;
  const CENTER_X = WIDTH / 2; // 283.5
  const PADDING = { top: 50, bottom: 50, left: 55, right: 55 };
  const CONTENT_WIDTH = WIDTH - PADDING.left - PADDING.right; // 457

  function createBaseTextElements() {
    return {
      eventName: {
        fontSize: 16,
        fontWeight: '400',
        yRatio: 0.09,
        maxWidth: CONTENT_WIDTH * 0.8, // 366
        anchor: 'middle',
        letterSpacing: 0
      },
      awardName: {
        fontSize: 44,
        fontWeight: '700',
        yRatio: 0.20,
        maxWidth: CONTENT_WIDTH * 0.9, // 411
        anchor: 'middle',
        letterSpacing: 0
      },
      recipientName: {
        fontSize: 28,
        fontWeight: '400',
        yRatio: 0.32,
        maxWidth: CONTENT_WIDTH * 0.8, // 366
        anchor: 'middle',
        letterSpacing: 4
      },
      bodyText: {
        fontSize: 13,
        fontWeight: '400',
        yRatio: 0.46,
        maxWidth: CONTENT_WIDTH * 0.82, // 375
        anchor: 'middle',
        lineHeight: 1.9,
        letterSpacing: 0
      },
      dateText: {
        fontSize: 13,
        fontWeight: '400',
        yRatio: 0.72,
        maxWidth: CONTENT_WIDTH * 0.65, // 297
        anchor: 'middle',
        letterSpacing: 0
      },
      orgName: {
        fontSize: 13,
        fontWeight: '400',
        yRatio: 0.80,
        maxWidth: CONTENT_WIDTH * 0.65, // 297
        anchor: 'middle',
        letterSpacing: 0
      },
      representativeName: {
        fontSize: 13,
        fontWeight: '400',
        yRatio: 0.87,
        maxWidth: CONTENT_WIDTH * 0.65, // 297
        anchor: 'middle',
        letterSpacing: 0
      }
    };
  }

  const templates = {
    a: {
      id: 'a',
      name: 'シンプルな線枠',
      borderFile: 'templates/border-a.svg',
      borderStyle: 'simple-line'
    },
    b: {
      id: 'b',
      name: '二重線枠',
      borderFile: 'templates/border-b.svg',
      borderStyle: 'double-line'
    },
    c: {
      id: 'c',
      name: '葉の装飾枠',
      borderFile: 'templates/border-c.svg',
      borderStyle: 'leaf'
    },
    d: {
      id: 'd',
      name: '花の装飾枠',
      borderFile: 'templates/border-d.svg',
      borderStyle: 'floral'
    },
    e: {
      id: 'e',
      name: 'オーナメント枠',
      borderFile: 'templates/border-e.svg',
      borderStyle: 'ornamental'
    },
    f: {
      id: 'f',
      name: '幾何学模様枠',
      borderFile: 'templates/border-f.svg',
      borderStyle: 'geometric'
    }
  };

  function getTemplate(id) {
    const tmpl = templates[id];
    if (!tmpl) return null;
    return {
      ...tmpl,
      width: WIDTH,
      height: HEIGHT,
      centerX: CENTER_X,
      padding: { ...PADDING },
      contentWidth: CONTENT_WIDTH,
      textElements: createBaseTextElements()
    };
  }

  function getAllTemplateIds() {
    return Object.keys(templates);
  }

  return {
    getTemplate,
    getAllTemplateIds
  };
})();
