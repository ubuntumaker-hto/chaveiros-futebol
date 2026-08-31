// =====================================================
// CONFIGURAÇÕES
// =====================================================

const MAX_HEIGHT_MM = 30;

/*
 * Resolução interna.
 *
 * 40 px/mm significa:
 *
 * 30 mm = 1200 pixels
 */

const PX_PER_MM = 40;


/*
 * Tolerância de simplificação do contorno
 * em pixels.
 *
 * 1.4 px / 40 px/mm = 0,035 mm
 */

const SIMPLIFY_TOLERANCE = 1.4;


// =====================================================
// ESTADO
// =====================================================

let currentSVGText = null;

let currentWidthMM = 0;

let currentHeightMM = 0;


// =====================================================
// ELEMENTOS
// =====================================================

const svgInput =
  document.getElementById("svgInput");

const preview =
  document.getElementById("preview");

const basePreview =
  document.getElementById("basePreview");

const info =
  document.getElementById("info");

const heightInfo =
  document.getElementById("heightInfo");

const widthInfo =
  document.getElementById("widthInfo");

const outlineControls =
  document.getElementById("outlineControls");

const marginInput =
  document.getElementById("marginInput");

const marginValue =
  document.getElementById("marginValue");

const generateBase =
  document.getElementById("generateBase");

const fileName =
  document.getElementById("fileName");

const vectorBadge =
  document.getElementById("vectorBadge");

const status =
  document.getElementById("status");


// =====================================================
// EVENTOS
// =====================================================

svgInput.addEventListener(
  "change",
  handleSVGUpload
);


marginInput.addEventListener(
  "input",
  () => {

    marginValue.textContent =
      Number(
        marginInput.value
      ).toFixed(1);

  }
);


generateBase.addEventListener(
  "click",
  generateKeychainBase
);


// =====================================================
// UPLOAD
// =====================================================

function handleSVGUpload(event) {

  const file =
    event.target.files[0];


  if (!file) {
    return;
  }


  if (
    !file.name
      .toLowerCase()
      .endsWith(".svg")
  ) {

    alert(
      "Selecione um arquivo SVG."
    );

    return;

  }


  fileName.textContent =
    file.name;


  const reader =
    new FileReader();


  reader.onload =
    function (e) {

      currentSVGText =
        e.target.result;


      processSVG(
        currentSVGText
      );

    };


  reader.readAsText(
    file
  );

}


// =====================================================
// PROCESSA SVG ORIGINAL
// =====================================================

function processSVG(svgText) {

  const parser =
    new DOMParser();


  const doc =
    parser.parseFromString(
      svgText,
      "image/svg+xml"
    );


  const parserError =
    doc.querySelector(
      "parsererror"
    );


  if (parserError) {

    alert(
      "Não foi possível interpretar o SVG."
    );

    return;

  }


  const svg =
    doc.documentElement;


  if (
    svg.tagName.toLowerCase()
    !== "svg"
  ) {

    alert(
      "O arquivo selecionado não é um SVG válido."
    );

    return;

  }


  const viewBox =
    svg.getAttribute(
      "viewBox"
    );


  if (!viewBox) {

    alert(
      "O SVG não possui viewBox."
    );

    return;

  }


  const values =
    viewBox
      .trim()
      .split(/[ ,]+/)
      .map(Number);


  if (
    values.length !== 4 ||
    values.some(
      value =>
        !Number.isFinite(value)
    )
  ) {

    alert(
      "viewBox inválido."
    );

    return;

  }


  const [
    minX,
    minY,
    originalWidth,
    originalHeight
  ] = values;


  if (
    originalWidth <= 0 ||
    originalHeight <= 0
  ) {

    alert(
      "Dimensões inválidas."
    );

    return;

  }


  // =================================================
  // NORMALIZA PARA 30 mm
  // =================================================

  const aspectRatio =
    originalWidth /
    originalHeight;


  currentHeightMM =
    MAX_HEIGHT_MM;


  currentWidthMM =
    MAX_HEIGHT_MM *
    aspectRatio;


  svg.setAttribute(
    "width",
    `${currentWidthMM}mm`
  );


  svg.setAttribute(
    "height",
    `${currentHeightMM}mm`
  );


  svg.setAttribute(
    "preserveAspectRatio",
    "xMidYMid meet"
  );


  // =================================================
  // PREVIEW
  // =================================================

  preview.innerHTML = "";


  preview.appendChild(
    document.importNode(
      svg,
      true
    )
  );


  // =================================================
  // INFORMAÇÕES
  // =================================================

  heightInfo.textContent =
    `${currentHeightMM.toFixed(2)} mm`;


  widthInfo.textContent =
    `${currentWidthMM.toFixed(2)} mm`;


  info.classList.remove(
    "hidden"
  );


  outlineControls.classList.remove(
    "hidden"
  );


  vectorBadge.classList.add(
    "hidden"
  );


  basePreview.innerHTML = `
    <span class="placeholder">
      Clique em "Gerar base vetorial"
    </span>
  `;


  status.classList.add(
    "hidden"
  );

}


// =====================================================
// GERA BASE
// =====================================================

async function generateKeychainBase() {

  if (!currentSVGText) {

    alert(
      "Carregue primeiro um SVG."
    );

    return;

  }


  const marginMM =
    Number(
      marginInput.value
    );


  generateBase.disabled =
    true;


  generateBase.textContent =
    "Gerando...";


  try {

    // ---------------------------------------------
    // máscara expandida
    // ---------------------------------------------

    const expandedCanvas =
      await createExpandedMask(
        currentSVGText,
        marginMM
      );


    // ---------------------------------------------
    // converte canvas em máscara binária
    // ---------------------------------------------

    const maskData =
      canvasToMask(
        expandedCanvas
      );


    // ---------------------------------------------
    // encontra todos os loops externos
    // ---------------------------------------------

    const loops =
      traceBoundaryLoops(
        maskData.mask,
        maskData.width,
        maskData.height
      );


    if (
      loops.length === 0
    ) {

      throw new Error(
        "Nenhum contorno foi encontrado."
      );

    }


    // ---------------------------------------------
    // ordena pelo tamanho geométrico
    // ---------------------------------------------

    loops.sort(
      (a, b) =>
        Math.abs(
          polygonArea(b)
        ) -
        Math.abs(
          polygonArea(a)
        )
    );


    /*
     * Usamos o maior perímetro.
     *
     * Com a margem adequada, estrelas,
     * escudo e demais componentes devem
     * estar unidos em uma única peça.
     */

    const outerLoop =
      loops[0];


    // ---------------------------------------------
    // simplificação vetorial
    // ---------------------------------------------

    const simplified =
      simplifyClosedPolygon(
        outerLoop,
        SIMPLIFY_TOLERANCE
      );


    // ---------------------------------------------
    // monta SVG vetorial
    // ---------------------------------------------

    showVectorBase(
      simplified,
      expandedCanvas.width,
      expandedCanvas.height,
      marginMM
    );


    vectorBadge.classList.remove(
      "hidden"
    );


    status.classList.remove(
      "hidden"
    );


    status.textContent =
      `Contorno vetorial gerado com ${
        simplified.length
      } pontos. ` +
      `Foram detectados ${
        loops.length
      } contorno(s).`;

  }
  catch (error) {

    console.error(
      error
    );


    alert(
      "Não foi possível gerar a base vetorial."
    );

  }
  finally {

    generateBase.disabled =
      false;


    generateBase.textContent =
      "Gerar base vetorial";

  }

}


// =====================================================
// GERA MÁSCARA EXPANDIDA
// =====================================================

async function createExpandedMask(
  svgText,
  marginMM
) {

  const logoWidthPX =
    Math.round(
      currentWidthMM *
      PX_PER_MM
    );


  const logoHeightPX =
    Math.round(
      currentHeightMM *
      PX_PER_MM
    );


  const marginPX =
    Math.round(
      marginMM *
      PX_PER_MM
    );


  const canvas =
    document.createElement(
      "canvas"
    );


  canvas.width =
    logoWidthPX +
    marginPX * 2;


  canvas.height =
    logoHeightPX +
    marginPX * 2;


  const ctx =
    canvas.getContext(
      "2d",
      {
        willReadFrequently: true
      }
    );


  // =================================================
  // SVG -> IMAGEM
  // =================================================

  const blob =
    new Blob(
      [svgText],
      {
        type:
          "image/svg+xml;charset=utf-8"
      }
    );


  const url =
    URL.createObjectURL(
      blob
    );


  const image =
    new Image();


  await new Promise(
    (
      resolve,
      reject
    ) => {

      image.onload =
        resolve;


      image.onerror =
        () => {

          reject(
            new Error(
              "Erro ao rasterizar SVG."
            )
          );

        };


      image.src =
        url;

    }
  );


  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );


  ctx.drawImage(
    image,

    marginPX,
    marginPX,

    logoWidthPX,
    logoHeightPX
  );


  URL.revokeObjectURL(
    url
  );


  // =================================================
  // CONVERTE EM SILHUETA
  // =================================================

  const imageData =
    ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );


  const data =
    imageData.data;


  for (
    let i = 0;
    i < data.length;
    i += 4
  ) {

    if (
      data[i + 3] > 15
    ) {

      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 255;

    }
    else {

      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 0;

    }

  }


  ctx.putImageData(
    imageData,
    0,
    0
  );


  return expandSilhouette(
    canvas,
    marginPX
  );

}


// =====================================================
// EXPANSÃO MORFOLÓGICA
// =====================================================

function expandSilhouette(
  sourceCanvas,
  radius
) {

  const output =
    document.createElement(
      "canvas"
    );


  output.width =
    sourceCanvas.width;


  output.height =
    sourceCanvas.height;


  const ctx =
    output.getContext(
      "2d"
    );


  ctx.clearRect(
    0,
    0,
    output.width,
    output.height
  );


  /*
   * Mais direções =
   * contorno mais suave.
   */

  const steps = 128;


  /*
   * Vários anéis evitam lacunas
   * no preenchimento.
   */

  const rings = 12;


  for (
    let ring = 1;
    ring <= rings;
    ring++
  ) {

    const currentRadius =
      radius *
      (
        ring /
        rings
      );


    for (
      let i = 0;
      i < steps;
      i++
    ) {

      const angle =
        (
          Math.PI *
          2 *
          i
        ) /
        steps;


      const x =
        Math.cos(
          angle
        ) *
        currentRadius;


      const y =
        Math.sin(
          angle
        ) *
        currentRadius;


      ctx.drawImage(
        sourceCanvas,
        x,
        y
      );

    }

  }


  ctx.drawImage(
    sourceCanvas,
    0,
    0
  );


  return output;

}


// =====================================================
// CANVAS -> MÁSCARA BINÁRIA
// =====================================================

function canvasToMask(
  canvas
) {

  const ctx =
    canvas.getContext(
      "2d",
      {
        willReadFrequently: true
      }
    );


  const imageData =
    ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    );


  const width =
    canvas.width;


  const height =
    canvas.height;


  const mask =
    new Uint8Array(
      width *
      height
    );


  for (
    let y = 0;
    y < height;
    y++
  ) {

    for (
      let x = 0;
      x < width;
      x++
    ) {

      const pixelIndex =
        (
          y *
          width +
          x
        );


      const rgbaIndex =
        pixelIndex *
        4;


      mask[pixelIndex] =
        imageData.data[
          rgbaIndex + 3
        ] > 127
          ? 1
          : 0;

    }

  }


  return {
    mask,
    width,
    height
  };

}


// =====================================================
// GERA ARESTAS DOS PIXELS DA SILHUETA
// =====================================================

function traceBoundaryLoops(
  mask,
  width,
  height
) {

  /*
   * Cada pixel preenchido possui até
   * quatro lados expostos.
   *
   * Esses lados formam os perímetros.
   */

  const edges =
    new Map();


  function isFilled(
    x,
    y
  ) {

    if (
      x < 0 ||
      y < 0 ||
      x >= width ||
      y >= height
    ) {

      return false;

    }


    return (
      mask[
        y * width + x
      ] === 1
    );

  }


  function key(
    x,
    y
  ) {

    return `${x},${y}`;

  }


  function addEdge(
    x1,
    y1,
    x2,
    y2
  ) {

    const start =
      key(
        x1,
        y1
      );


    if (
      !edges.has(start)
    ) {

      edges.set(
        start,
        []
      );

    }


    edges.get(
      start
    ).push({
      x: x2,
      y: y2
    });

  }


  // =================================================
  // CRIA ARESTAS EXPOSTAS
  // =================================================

  for (
    let y = 0;
    y < height;
    y++
  ) {

    for (
      let x = 0;
      x < width;
      x++
    ) {

      if (
        !isFilled(
          x,
          y
        )
      ) {
        continue;
      }


      // topo

      if (
        !isFilled(
          x,
          y - 1
        )
      ) {

        addEdge(
          x,
          y,
          x + 1,
          y
        );

      }


      // direita

      if (
        !isFilled(
          x + 1,
          y
        )
      ) {

        addEdge(
          x + 1,
          y,
          x + 1,
          y + 1
        );

      }


      // baixo

      if (
        !isFilled(
          x,
          y + 1
        )
      ) {

        addEdge(
          x + 1,
          y + 1,
          x,
          y + 1
        );

      }


      // esquerda

      if (
        !isFilled(
          x - 1,
          y
        )
      ) {

        addEdge(
          x,
          y + 1,
          x,
          y
        );

      }

    }

  }


  // =================================================
  // SEGUE AS ARESTAS E MONTA LOOPS
  // =================================================

  const loops = [];


  while (
    edges.size > 0
  ) {

    const firstEntry =
      edges.entries().next().value;


    if (!firstEntry) {
      break;
    }


    const [
      startKey,
      destinations
    ] = firstEntry;


    if (
      destinations.length === 0
    ) {

      edges.delete(
        startKey
      );

      continue;

    }


    const [
      startX,
      startY
    ] =
      startKey
        .split(",")
        .map(Number);


    const loop = [
      {
        x: startX,
        y: startY
      }
    ];


    let currentKey =
      startKey;


    let safety = 0;


    while (
      safety <
      width *
      height *
      4
    ) {

      safety++;


      const possible =
        edges.get(
          currentKey
        );


      if (
        !possible ||
        possible.length === 0
      ) {
        break;
      }


      const next =
        possible.pop();


      if (
        possible.length === 0
      ) {

        edges.delete(
          currentKey
        );

      }


      loop.push(
        next
      );


      currentKey =
        key(
          next.x,
          next.y
        );


      if (
        currentKey ===
        startKey
      ) {

        break;

      }

    }


    if (
      loop.length > 3
    ) {

      /*
       * Remove último ponto
       * se for igual ao primeiro.
       */

      const first =
        loop[0];


      const last =
        loop[
          loop.length - 1
        ];


      if (
        first.x === last.x &&
        first.y === last.y
      ) {

        loop.pop();

      }


      loops.push(
        loop
      );

    }

  }


  return loops;

}


// =====================================================
// ÁREA DE POLÍGONO
// =====================================================

function polygonArea(
  points
) {

  let area = 0;


  for (
    let i = 0;
    i < points.length;
    i++
  ) {

    const p1 =
      points[i];


    const p2 =
      points[
        (
          i + 1
        ) %
        points.length
      ];


    area +=
      p1.x *
      p2.y -
      p2.x *
      p1.y;

  }


  return area / 2;

}


// =====================================================
// DISTÂNCIA DE PONTO PARA SEGMENTO
// =====================================================

function pointSegmentDistance(
  point,
  start,
  end
) {

  const dx =
    end.x -
    start.x;


  const dy =
    end.y -
    start.y;


  if (
    dx === 0 &&
    dy === 0
  ) {

    return Math.hypot(
      point.x -
      start.x,

      point.y -
      start.y
    );

  }


  let t =
    (
      (
        point.x -
        start.x
      ) *
      dx +
      (
        point.y -
        start.y
      ) *
      dy
    ) /
    (
      dx * dx +
      dy * dy
    );


  t =
    Math.max(
      0,
      Math.min(
        1,
        t
      )
    );


  const projectedX =
    start.x +
    t * dx;


  const projectedY =
    start.y +
    t * dy;


  return Math.hypot(
    point.x -
    projectedX,

    point.y -
    projectedY
  );

}


// =====================================================
// RDP
// =====================================================

function simplifyRDP(
  points,
  tolerance
) {

  if (
    points.length <= 2
  ) {

    return points.slice();

  }


  const first =
    points[0];


  const last =
    points[
      points.length - 1
    ];


  let maxDistance = 0;

  let index = -1;


  for (
    let i = 1;
    i <
    points.length - 1;
    i++
  ) {

    const distance =
      pointSegmentDistance(
        points[i],
        first,
        last
      );


    if (
      distance >
      maxDistance
    ) {

      maxDistance =
        distance;

      index =
        i;

    }

  }


  if (
    maxDistance >
    tolerance
  ) {

    const left =
      simplifyRDP(
        points.slice(
          0,
          index + 1
        ),
        tolerance
      );


    const right =
      simplifyRDP(
        points.slice(
          index
        ),
        tolerance
      );


    return [
      ...left.slice(
        0,
        -1
      ),
      ...right
    ];

  }


  return [
    first,
    last
  ];

}


// =====================================================
// SIMPLIFICA POLÍGONO FECHADO
// =====================================================

function simplifyClosedPolygon(
  points,
  tolerance
) {

  if (
    points.length < 8
  ) {

    return points;

  }


  /*
   * Procuramos o ponto mais à esquerda
   * e o mais à direita.
   *
   * Dividimos o contorno em duas metades
   * antes de aplicar RDP.
   */


  let leftIndex = 0;

  let rightIndex = 0;


  for (
    let i = 1;
    i < points.length;
    i++
  ) {

    if (
      points[i].x <
      points[leftIndex].x
    ) {

      leftIndex = i;

    }


    if (
      points[i].x >
      points[rightIndex].x
    ) {

      rightIndex = i;

    }

  }


  function collectArc(
    start,
    end
  ) {

    const arc = [];


    let i = start;


    while (true) {

      arc.push(
        points[i]
      );


      if (
        i === end
      ) {
        break;
      }


      i =
        (
          i + 1
        ) %
        points.length;

    }


    return arc;

  }


  const arcA =
    collectArc(
      leftIndex,
      rightIndex
    );


  const arcB =
    collectArc(
      rightIndex,
      leftIndex
    );


  const simpleA =
    simplifyRDP(
      arcA,
      tolerance
    );


  const simpleB =
    simplifyRDP(
      arcB,
      tolerance
    );


  return [
    ...simpleA,
    ...simpleB.slice(
      1,
      -1
    )
  ];

}


// =====================================================
// CONVERTE POLÍGONO PARA PATH
// =====================================================

function polygonToPath(
  points
) {

  if (
    !points.length
  ) {

    return "";

  }


  let d =
    `M ${points[0].x.toFixed(2)} ` +
    `${points[0].y.toFixed(2)}`;


  for (
    let i = 1;
    i < points.length;
    i++
  ) {

    d +=
      ` L ${points[i].x.toFixed(2)} ` +
      `${points[i].y.toFixed(2)}`;

  }


  d += " Z";


  return d;

}


// =====================================================
// MOSTRA SVG VETORIAL
// =====================================================

function showVectorBase(
  points,
  canvasWidth,
  canvasHeight,
  marginMM
) {

  const totalWidthMM =
    currentWidthMM +
    marginMM * 2;


  const totalHeightMM =
    currentHeightMM +
    marginMM * 2;


  const svgNS =
    "http://www.w3.org/2000/svg";


  // =================================================
  // SVG FINAL
  // =================================================

  const outputSVG =
    document.createElementNS(
      svgNS,
      "svg"
    );


  outputSVG.setAttribute(
    "xmlns",
    svgNS
  );


  outputSVG.setAttribute(
    "viewBox",
    `0 0 ${canvasWidth} ${canvasHeight}`
  );


  outputSVG.setAttribute(
    "width",
    `${totalWidthMM}mm`
  );


  outputSVG.setAttribute(
    "height",
    `${totalHeightMM}mm`
  );


  outputSVG.setAttribute(
    "preserveAspectRatio",
    "xMidYMid meet"
  );


  // =================================================
  // PATH VERMELHO
  // =================================================

  const cutPath =
    document.createElementNS(
      svgNS,
      "path"
    );


  cutPath.setAttribute(
    "d",
    polygonToPath(
      points
    )
  );


  cutPath.setAttribute(
    "fill",
    "none"
  );


  cutPath.setAttribute(
    "stroke",
    "#ff0000"
  );


  /*
   * Em nosso viewBox:
   *
   * 1 unidade = 1 pixel interno
   *
   * 1 px / 40 px/mm =
   * 0,025 mm
   */

  cutPath.setAttribute(
    "stroke-width",
    "1"
  );


  cutPath.setAttribute(
    "stroke-linejoin",
    "round"
  );


  cutPath.setAttribute(
    "stroke-linecap",
    "round"
  );


  cutPath.setAttribute(
    "id",
    "corte-externo"
  );


  outputSVG.appendChild(
    cutPath
  );


  // =================================================
  // ESCUDO ORIGINAL
  // =================================================

  const parser =
    new DOMParser();


  const doc =
    parser.parseFromString(
      currentSVGText,
      "image/svg+xml"
    );


  const originalSVG =
    doc.documentElement;


  const marginPX =
    Math.round(
      marginMM *
      PX_PER_MM
    );


  const logoWidthPX =
    Math.round(
      currentWidthMM *
      PX_PER_MM
    );


  const logoHeightPX =
    Math.round(
      currentHeightMM *
      PX_PER_MM
    );


  originalSVG.setAttribute(
    "x",
    marginPX
  );


  originalSVG.setAttribute(
    "y",
    marginPX
  );


  originalSVG.setAttribute(
    "width",
    logoWidthPX
  );


  originalSVG.setAttribute(
    "height",
    logoHeightPX
  );


  originalSVG.setAttribute(
    "preserveAspectRatio",
    "xMidYMid meet"
  );


  const importedLogo =
    document.importNode(
      originalSVG,
      true
    );


  importedLogo.setAttribute(
    "id",
    "escudo-original"
  );


  outputSVG.appendChild(
    importedLogo
  );


  // =================================================
  // EXIBE
  // =================================================

  basePreview.innerHTML =
    "";


  basePreview.appendChild(
    outputSVG
  );

}
