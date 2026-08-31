// =====================================================
// CONFIGURAÇÕES
// =====================================================

const DEFAULT_SIZE_MM = 30;

const SAFE_AREA_MM = 5;

const PX_PER_MM = 40;


/*
 * Argola
 */

const RING_OUTER_DIAMETER_MM = 6;

const RING_HOLE_DIAMETER_MM = 3;

const RING_OVERLAP_MM = 1.5;


/*
 * Simplificação do vetor final.
 */

const SIMPLIFY_TOLERANCE = 1.4;


/*
 * Espessura visual da linha vermelha
 * no canvas de preview.
 */

const PREVIEW_LINE_PX = 5;


// =====================================================
// ESTADO
// =====================================================

let currentSVGText = null;

let currentWidthMM = 0;

let currentHeightMM = DEFAULT_SIZE_MM;

let originalAspectRatio = 1;


/*
 * Base sem argola.
 */

let baseCache = null;


/*
 * Vetor final calculado em segundo plano.
 *
 * Mais tarde utilizaremos isso
 * para exportar o SVG.
 */

let finalVectorData = null;


/*
 * Controle das gerações assíncronas.
 */

let generationId = 0;


/*
 * Timers.
 */

let sizeTimer = null;

let marginTimer = null;

let vectorTimer = null;


/*
 * requestAnimationFrame do preview.
 */

let previewAnimationFrame = null;


// =====================================================
// ELEMENTOS
// =====================================================

const svgInput =
  document.getElementById(
    "svgInput"
  );

const preview =
  document.getElementById(
    "preview"
  );

const basePreview =
  document.getElementById(
    "basePreview"
  );

const info =
  document.getElementById(
    "info"
  );

const heightInfo =
  document.getElementById(
    "heightInfo"
  );

const widthInfo =
  document.getElementById(
    "widthInfo"
  );

const outlineControls =
  document.getElementById(
    "outlineControls"
  );

const sizeInput =
  document.getElementById(
    "sizeInput"
  );

const sizeValue =
  document.getElementById(
    "sizeValue"
  );

const sizeBadge =
  document.getElementById(
    "sizeBadge"
  );

const marginInput =
  document.getElementById(
    "marginInput"
  );

const marginValue =
  document.getElementById(
    "marginValue"
  );

const ringPosition =
  document.getElementById(
    "ringPosition"
  );

const ringPositionValue =
  document.getElementById(
    "ringPositionValue"
  );

const generateBase =
  document.getElementById(
    "generateBase"
  );

const fileName =
  document.getElementById(
    "fileName"
  );

const vectorBadge =
  document.getElementById(
    "vectorBadge"
  );

const status =
  document.getElementById(
    "status"
  );


// =====================================================
// EVENTOS
// =====================================================

svgInput.addEventListener(
  "change",
  handleSVGUpload
);


// =====================================================
// TAMANHO
// =====================================================

sizeInput.addEventListener(
  "input",
  () => {

    const sizeMM =
      Number(
        sizeInput.value
      );


    currentHeightMM =
      sizeMM;


    currentWidthMM =
      sizeMM *
      originalAspectRatio;


    sizeValue.textContent =
      sizeMM.toFixed(0);


    sizeBadge.textContent =
      `${sizeMM.toFixed(0)} mm`;


    heightInfo.textContent =
      `${currentHeightMM.toFixed(2)} mm`;


    widthInfo.textContent =
      `${currentWidthMM.toFixed(2)} mm`;


    updateOriginalPreviewSize();


    clearTimeout(
      sizeTimer
    );


    sizeTimer =
      setTimeout(
        async () => {

          baseCache =
            null;


          await rebuildBaseAndPreview();

        },
        100
      );

  }
);


// =====================================================
// MARGEM
// =====================================================

marginInput.addEventListener(
  "input",
  () => {

    marginValue.textContent =
      Number(
        marginInput.value
      ).toFixed(1);


    clearTimeout(
      marginTimer
    );


    marginTimer =
      setTimeout(
        async () => {

          baseCache =
            null;


          await rebuildBaseAndPreview();

        },
        100
      );

  }
);


// =====================================================
// ARGOLA
// =====================================================

ringPosition.addEventListener(
  "input",
  () => {

    ringPositionValue.textContent =
      ringPosition.value;


    /*
     * A parte VISUAL é atualizada
     * imediatamente.
     */

    schedulePreviewRender();


    /*
     * A parte vetorial é calculada
     * posteriormente e não modifica
     * a pré-visualização.
     */

    scheduleVectorGeneration();

  }
);


// =====================================================
// BOTÃO
// =====================================================

generateBase.addEventListener(
  "click",
  async () => {

    await rebuildBaseAndPreview(
      true
    );

  }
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


      baseCache =
        null;


      finalVectorData =
        null;


      processSVG(
        currentSVGText
      );

    };


  reader.readAsText(
    file
  );

}


// =====================================================
// PROCESSA SVG
// =====================================================

function processSVG(svgText) {

  const parser =
    new DOMParser();


  const doc =
    parser.parseFromString(
      svgText,
      "image/svg+xml"
    );


  if (
    doc.querySelector(
      "parsererror"
    )
  ) {

    alert(
      "Não foi possível interpretar o SVG."
    );

    return;
  }


  const svg =
    doc.documentElement;


  if (
    svg.tagName.toLowerCase() !==
    "svg"
  ) {

    alert(
      "O arquivo não é um SVG válido."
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


  const originalWidth =
    values[2];


  const originalHeight =
    values[3];


  if (
    originalWidth <= 0 ||
    originalHeight <= 0
  ) {

    alert(
      "Dimensões inválidas."
    );

    return;
  }


  originalAspectRatio =
    originalWidth /
    originalHeight;


  currentHeightMM =
    Number(
      sizeInput.value
    );


  currentWidthMM =
    currentHeightMM *
    originalAspectRatio;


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


  preview.innerHTML =
    "";


  preview.appendChild(
    document.importNode(
      svg,
      true
    )
  );


  sizeValue.textContent =
    currentHeightMM.toFixed(0);


  sizeBadge.textContent =
    `${currentHeightMM.toFixed(0)} mm`;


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
      Clique em "Gerar chaveiro"
    </span>
  `;


  status.classList.add(
    "hidden"
  );

}


// =====================================================
// TAMANHO DO PREVIEW ORIGINAL
// =====================================================

function updateOriginalPreviewSize() {

  const svg =
    preview.querySelector(
      "svg"
    );


  if (!svg) {
    return;
  }


  svg.setAttribute(
    "width",
    `${currentWidthMM}mm`
  );


  svg.setAttribute(
    "height",
    `${currentHeightMM}mm`
  );

}


// =====================================================
// RECONSTRÓI BASE
// =====================================================

async function rebuildBaseAndPreview(
  manual = false
) {

  if (!currentSVGText) {

    if (manual) {

      alert(
        "Carregue primeiro um SVG."
      );

    }

    return;
  }


  const myGeneration =
    ++generationId;


  const marginMM =
    Number(
      marginInput.value
    );


  if (manual) {

    generateBase.disabled =
      true;


    generateBase.textContent =
      "Gerando...";

  }


  try {

    const result =
      await createExpandedMask(
        currentSVGText,
        marginMM
      );


    if (
      myGeneration !==
      generationId
    ) {

      return;
    }


    baseCache = {

      marginMM,

      sizeMM:
        currentHeightMM,

      canvas:
        result.canvas,

      logoImage:
        result.logoImage,

      logoOffsetX:
        result.logoOffsetX,

      logoOffsetY:
        result.logoOffsetY,

      logoWidthPX:
        result.logoWidthPX,

      logoHeightPX:
        result.logoHeightPX,

      bodyLeft:
        result.bodyLeft,

      bodyRight:
        result.bodyRight

    };


    /*
     * Renderiza imediatamente.
     */

    renderKeychainPreview();


    /*
     * Gera vetor em segundo plano.
     */

    scheduleVectorGeneration(
      true
    );

  }
  catch (error) {

    console.error(
      error
    );


    if (manual) {

      alert(
        "Não foi possível gerar o chaveiro."
      );

    }

  }
  finally {

    if (manual) {

      generateBase.disabled =
        false;


      generateBase.textContent =
        "Gerar chaveiro";

    }

  }

}


// =====================================================
// requestAnimationFrame
// =====================================================

function schedulePreviewRender() {

  if (!baseCache) {
    return;
  }


  if (
    previewAnimationFrame !==
    null
  ) {

    cancelAnimationFrame(
      previewAnimationFrame
    );

  }


  previewAnimationFrame =
    requestAnimationFrame(
      () => {

        previewAnimationFrame =
          null;


        renderKeychainPreview();

      }
    );

}


// =====================================================
// PREVIEW DO CHAVEIRO
// =====================================================

function renderKeychainPreview() {

  if (!baseCache) {
    return;
  }


  const position =
    Number(
      ringPosition.value
    ) / 100;


  const ring =
    calculateRingPositionSmooth(
      baseCache.canvas,
      position
    );


  /*
   * Canvas de trabalho:
   *
   * base + argola já unidas.
   */

  const workingMask =
    cloneCanvas(
      baseCache.canvas
    );


  addRingToMask(
    workingMask,
    ring
  );


  /*
   * Canvas exibido na página.
   */

  let displayCanvas =
    basePreview.querySelector(
      "canvas"
    );


  if (!displayCanvas) {

    basePreview.innerHTML =
      "";


    displayCanvas =
      document.createElement(
        "canvas"
      );


    basePreview.appendChild(
      displayCanvas
    );

  }


  displayCanvas.width =
    workingMask.width;


  displayCanvas.height =
    workingMask.height;


  const ctx =
    displayCanvas.getContext(
      "2d"
    );


  ctx.clearRect(
    0,
    0,
    displayCanvas.width,
    displayCanvas.height
  );


  /*
   * Desenha SOMENTE o contorno vermelho
   * da máscara unificada.
   */

  drawMaskOutline(
    workingMask,
    ctx,
    PREVIEW_LINE_PX
  );


  /*
   * Furo da argola.
   */

  ctx.save();


  ctx.strokeStyle =
    "#ff0000";


  ctx.lineWidth =
    PREVIEW_LINE_PX;


  ctx.beginPath();


  ctx.arc(
    ring.x,
    ring.y,
    ring.innerRadius,
    0,
    Math.PI * 2
  );


  ctx.stroke();


  ctx.restore();


  /*
   * Escudo original por cima.
   */

  ctx.drawImage(
    baseCache.logoImage,

    baseCache.logoOffsetX,
    baseCache.logoOffsetY,

    baseCache.logoWidthPX,
    baseCache.logoHeightPX
  );

}


// =====================================================
// DESENHA CONTORNO RASTER
// =====================================================

function drawMaskOutline(
  maskCanvas,
  destinationContext,
  thickness
) {

  const outline =
    document.createElement(
      "canvas"
    );


  outline.width =
    maskCanvas.width;


  outline.height =
    maskCanvas.height;


  const ctx =
    outline.getContext(
      "2d"
    );


  /*
   * Desenha cópias deslocadas
   * ao redor da máscara.
   */

  const steps =
    24;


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


    ctx.drawImage(
      maskCanvas,

      Math.cos(
        angle
      ) *
      thickness,

      Math.sin(
        angle
      ) *
      thickness
    );

  }


  /*
   * Tudo vira vermelho.
   */

  ctx.globalCompositeOperation =
    "source-in";


  ctx.fillStyle =
    "#ff0000";


  ctx.fillRect(
    0,
    0,
    outline.width,
    outline.height
  );


  /*
   * Remove a parte interna.
   */

  ctx.globalCompositeOperation =
    "destination-out";


  ctx.drawImage(
    maskCanvas,
    0,
    0
  );


  ctx.globalCompositeOperation =
    "source-over";


  destinationContext.drawImage(
    outline,
    0,
    0
  );

}


// =====================================================
// AGENDA VETORIZAÇÃO
// =====================================================

function scheduleVectorGeneration(
  immediate = false
) {

  if (!baseCache) {
    return;
  }


  clearTimeout(
    vectorTimer
  );


  vectorTimer =
    setTimeout(
      () => {

        generateFinalVector();

      },
      immediate
        ? 10
        : 180
    );

}


// =====================================================
// GERA VETOR FINAL
// =====================================================

function generateFinalVector() {

  if (!baseCache) {
    return;
  }


  const position =
    Number(
      ringPosition.value
    ) / 100;


  const ring =
    calculateRingPositionSmooth(
      baseCache.canvas,
      position
    );


  const workingCanvas =
    cloneCanvas(
      baseCache.canvas
    );


  addRingToMask(
    workingCanvas,
    ring
  );


  const maskData =
    canvasToMask(
      workingCanvas
    );


  const loops =
    traceBoundaryLoops(
      maskData.mask,
      maskData.width,
      maskData.height
    );


  if (
    loops.length === 0
  ) {

    return;
  }


  loops.sort(
    (a, b) =>
      Math.abs(
        polygonArea(b)
      ) -
      Math.abs(
        polygonArea(a)
      )
  );


  const outerLoop =
    simplifyClosedPolygon(
      loops[0],
      SIMPLIFY_TOLERANCE
    );


  /*
   * Guardamos o SVG vetorial lógico,
   * mas NÃO trocamos o preview.
   *
   * Portanto não ocorre nenhum salto
   * visual depois do movimento.
   */

  finalVectorData = {

    points:
      outerLoop,

    ring,

    width:
      workingCanvas.width,

    height:
      workingCanvas.height,

    logoOffsetX:
      baseCache.logoOffsetX,

    logoOffsetY:
      baseCache.logoOffsetY

  };


  vectorBadge.classList.remove(
    "hidden"
  );


  status.classList.remove(
    "hidden"
  );


  status.textContent =
    `Chaveiro vetorial atualizado. ` +
    `Tamanho: ${currentHeightMM.toFixed(0)} mm · ` +
    `Margem: ${Number(
      marginInput.value
    ).toFixed(1)} mm · ` +
    `Contorno: ${outerLoop.length} pontos.`;

}


// =====================================================
// CRIA BASE EXPANDIDA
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


  const safePX =
    Math.round(
      SAFE_AREA_MM *
      PX_PER_MM
    );


  const ringDiameterPX =
    Math.round(
      RING_OUTER_DIAMETER_MM *
      PX_PER_MM
    );


  const logoOffsetX =
    safePX +
    marginPX;


  const logoOffsetY =
    safePX +
    ringDiameterPX +
    marginPX;


  const canvas =
    document.createElement(
      "canvas"
    );


  canvas.width =
    logoWidthPX +
    marginPX * 2 +
    safePX * 2;


  canvas.height =
    logoHeightPX +
    marginPX * 2 +
    ringDiameterPX +
    safePX * 2;


  const ctx =
    canvas.getContext(
      "2d",
      {
        willReadFrequently: true
      }
    );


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
        reject;


      image.src =
        url;

    }
  );


  ctx.drawImage(
    image,

    logoOffsetX,
    logoOffsetY,

    logoWidthPX,
    logoHeightPX
  );


  URL.revokeObjectURL(
    url
  );


  /*
   * Imagem original para preview.
   */

  const logoImage =
    image;


  /*
   * Transforma desenho em silhueta.
   */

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

      data[i] =
        0;

      data[i + 1] =
        0;

      data[i + 2] =
        0;

      data[i + 3] =
        255;

    }
    else {

      data[i + 3] =
        0;

    }

  }


  ctx.putImageData(
    imageData,
    0,
    0
  );


  const expanded =
    expandSilhouette(
      canvas,
      marginPX
    );


  return {

    canvas:
      expanded,

    logoImage,

    logoOffsetX,

    logoOffsetY,

    logoWidthPX,

    logoHeightPX,

    bodyLeft:
      safePX,

    bodyRight:
      safePX +
      marginPX * 2 +
      logoWidthPX

  };

}


// =====================================================
// EXPANSÃO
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


  const steps =
    96;


  const rings =
    10;


  for (
    let ring = 1;
    ring <= rings;
    ring++
  ) {

    const r =
      radius *
      ring /
      rings;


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


      ctx.drawImage(
        sourceCanvas,

        Math.cos(
          angle
        ) *
        r,

        Math.sin(
          angle
        ) *
        r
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
// CLONA CANVAS
// =====================================================

function cloneCanvas(source) {

  const canvas =
    document.createElement(
      "canvas"
    );


  canvas.width =
    source.width;


  canvas.height =
    source.height;


  canvas
    .getContext("2d")
    .drawImage(
      source,
      0,
      0
    );


  return canvas;

}


// =====================================================
// TOPO DA SILHUETA
// =====================================================

function findTopPixel(
  data,
  width,
  height,
  x
) {

  x =
    Math.round(
      x
    );


  if (
    x < 0 ||
    x >= width
  ) {

    return null;
  }


  for (
    let y = 0;
    y < height;
    y++
  ) {

    const alpha =
      data[
        (
          y *
          width +
          x
        ) *
        4 +
        3
      ];


    if (
      alpha > 127
    ) {

      return y;
    }

  }


  return null;

}


// =====================================================
// POSIÇÃO SUAVE DA ARGOLA
// =====================================================

function calculateRingPositionSmooth(
  canvas,
  position
) {

  const ctx =
    canvas.getContext(
      "2d",
      {
        willReadFrequently: true
      }
    );


  const data =
    ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    ).data;


  const desiredX =
    baseCache.bodyLeft +
    (
      baseCache.bodyRight -
      baseCache.bodyLeft
    ) *
    position;


  const smoothingRadius =
    Math.round(
      1.2 *
      PX_PER_MM
    );


  const sampleStep =
    Math.round(
      0.1 *
      PX_PER_MM
    );


  let weightedY =
    0;


  let totalWeight =
    0;


  for (
    let offset =
      -smoothingRadius;

    offset <=
      smoothingRadius;

    offset +=
      sampleStep
  ) {

    const y =
      findTopPixel(
        data,
        canvas.width,
        canvas.height,
        desiredX +
        offset
      );


    if (
      y === null
    ) {

      continue;
    }


    /*
     * Curva suave de peso.
     */

    const normalized =
      Math.abs(
        offset
      ) /
      smoothingRadius;


    const weight =
      Math.cos(
        normalized *
        Math.PI /
        2
      ) ** 2;


    weightedY +=
      y *
      weight;


    totalWeight +=
      weight;

  }


  let surfaceY;


  if (
    totalWeight > 0
  ) {

    surfaceY =
      weightedY /
      totalWeight;

  }
  else {

    surfaceY =
      findNearestTop(
        data,
        canvas.width,
        canvas.height,
        desiredX
      );

  }


  const outerRadius =
    RING_OUTER_DIAMETER_MM /
    2 *
    PX_PER_MM;


  const innerRadius =
    RING_HOLE_DIAMETER_MM /
    2 *
    PX_PER_MM;


  const overlap =
    RING_OVERLAP_MM *
    PX_PER_MM;


  return {

    x:
      desiredX,

    y:
      surfaceY -
      outerRadius +
      overlap,

    outerRadius,

    innerRadius

  };

}


// =====================================================
// TOPO MAIS PRÓXIMO
// =====================================================

function findNearestTop(
  data,
  width,
  height,
  desiredX
) {

  const center =
    Math.round(
      desiredX
    );


  for (
    let distance = 0;
    distance < width;
    distance++
  ) {

    const left =
      center -
      distance;


    const right =
      center +
      distance;


    if (
      left >= 0
    ) {

      const y =
        findTopPixel(
          data,
          width,
          height,
          left
        );


      if (
        y !== null
      ) {

        return y;
      }

    }


    if (
      right < width
    ) {

      const y =
        findTopPixel(
          data,
          width,
          height,
          right
        );


      if (
        y !== null
      ) {

        return y;
      }

    }

  }


  return (
    SAFE_AREA_MM +
    RING_OUTER_DIAMETER_MM
  ) *
  PX_PER_MM;

}


// =====================================================
// ARGOLA NA MÁSCARA
// =====================================================

function addRingToMask(
  canvas,
  ring
) {

  const ctx =
    canvas.getContext(
      "2d"
    );


  ctx.fillStyle =
    "#000000";


  ctx.beginPath();


  ctx.arc(
    ring.x,
    ring.y,
    ring.outerRadius,
    0,
    Math.PI * 2
  );


  ctx.fill();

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


  const mask =
    new Uint8Array(
      canvas.width *
      canvas.height
    );


  for (
    let i = 0;
    i < mask.length;
    i++
  ) {

    mask[i] =
      imageData.data[
        i * 4 +
        3
      ] > 127
        ? 1
        : 0;

  }


  return {

    mask,

    width:
      canvas.width,

    height:
      canvas.height

  };

}


// =====================================================
// CONTORNOS
// =====================================================

function traceBoundaryLoops(
  mask,
  width,
  height
) {

  const edges =
    new Map();


  function filled(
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
        y *
        width +
        x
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

    const k =
      key(
        x1,
        y1
      );


    if (
      !edges.has(k)
    ) {

      edges.set(
        k,
        []
      );

    }


    edges.get(k).push({

      x:
        x2,

      y:
        y2

    });

  }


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
        !filled(
          x,
          y
        )
      ) {

        continue;
      }


      if (
        !filled(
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


      if (
        !filled(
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


      if (
        !filled(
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


      if (
        !filled(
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


  const loops =
    [];


  while (
    edges.size > 0
  ) {

    const firstEntry =
      edges.entries()
        .next()
        .value;


    if (!firstEntry) {
      break;
    }


    const startKey =
      firstEntry[0];


    const [
      startX,
      startY
    ] =
      startKey
        .split(",")
        .map(Number);


    const loop = [{

      x:
        startX,

      y:
        startY

    }];


    let currentKey =
      startKey;


    let safety =
      0;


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
// ÁREA
// =====================================================

function polygonArea(
  points
) {

  let area =
    0;


  for (
    let i = 0;
    i < points.length;
    i++
  ) {

    const a =
      points[i];


    const b =
      points[
        (
          i + 1
        ) %
        points.length
      ];


    area +=
      a.x *
      b.y -
      b.x *
      a.y;

  }


  return area / 2;

}


// =====================================================
// DISTÂNCIA PONTO -> SEGMENTO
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


  const px =
    start.x +
    t *
    dx;


  const py =
    start.y +
    t *
    dy;


  return Math.hypot(
    point.x -
    px,

    point.y -
    py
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


  let maxDistance =
    0;


  let index =
    -1;


  for (
    let i = 1;
    i < points.length - 1;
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


  let leftIndex =
    0;


  let rightIndex =
    0;


  for (
    let i = 1;
    i < points.length;
    i++
  ) {

    if (
      points[i].x <
      points[leftIndex].x
    ) {

      leftIndex =
        i;

    }


    if (
      points[i].x >
      points[rightIndex].x
    ) {

      rightIndex =
        i;

    }

  }


  function collectArc(
    start,
    end
  ) {

    const arc =
      [];


    let i =
      start;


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


  const a =
    simplifyRDP(
      collectArc(
        leftIndex,
        rightIndex
      ),
      tolerance
    );


  const b =
    simplifyRDP(
      collectArc(
        rightIndex,
        leftIndex
      ),
      tolerance
    );


  return [

    ...a,

    ...b.slice(
      1,
      -1
    )

  ];

}


// =====================================================
// PATH SVG
// =====================================================

function polygonToPath(
  points
) {

  if (
    points.length === 0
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


  return d +
    " Z";

}
