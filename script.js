// =====================================================
// Gerador de chaveiros de futebol - NuRIA
// Versão 22.1.0
//
// vermelho = corte
// azul     = gravação
// preto    = preenchimento opcional
//
// V22:
//
// - mantém a geometria e o padrão de saída da V21
// - corrige também a miniatura do SVG carregado quando não existe viewBox
// - a miniatura passa a usar o mesmo viewBox sintetizado usado pelo motor vetorial
// - aceita SVGs sem viewBox
// - quando houver width/height, cria automaticamente um viewBox equivalente
// - se também faltarem width/height, usa um viewport técnico temporário
// - a dimensão física final continua sendo definida pelo gerador
//   (30 mm de altura nominal por padrão no modo Chaveiro)
//
// PADRÃO DO ARQUIVO BAIXADO:
//
// chaveiro-herbert-corinthians.svg
// card-herbert-corinthians.svg
//
// Sem autor:
//
// chaveiro-aluno-corinthians.svg
// card-aluno-corinthians.svg
//
// Arquivos do football-logos.cc:
//
// spain_real-madrid-black-monochrome.football-logos.cc.svg
//
// vira:
//
// chaveiro-aluno-real-madrid.svg
//
// ou:
//
// chaveiro-herbert-real-madrid.svg
// =====================================================


// =====================================================
// DOM
// =====================================================

const inputArquivo =
    document.getElementById("arquivoSvg");

const nomeArquivo =
    document.getElementById("nomeArquivo");

const previewArquivo =
    document.getElementById("previewArquivo");

const inputTamanho =
    document.getElementById("tamanhoEscudo");

const valorTamanho =
    document.getElementById("valorTamanhoEscudo");

const inputBorda =
    document.getElementById("borda");

const valorBorda =
    document.getElementById("valorBorda");

const inputFuro =
    document.getElementById("furo");

const inputEspessuraArgola =
    document.getElementById("espessuraArgola");

const inputPosicaoArgola =
    document.getElementById("posicaoArgola");

const valorPosicaoArgola =
    document.getElementById("valorPosicaoArgola");

const inputPreenchimento =
    document.getElementById("preenchimentoPreto");

const inputIdentificarAutor =
    document.getElementById("identificarAutor");

const inputNomeAutor =
    document.getElementById("nomeAutor");

const formatoChaveiro =
    document.getElementById("formatoChaveiro");

const formatoCard =
    document.getElementById("formatoCard");

const controlesChaveiro =
    document.getElementById("controlesChaveiro");

const controlesCard =
    document.getElementById("controlesCard");

const inputCardLargura =
    document.getElementById("cardLargura");

const inputCardAltura =
    document.getElementById("cardAltura");

const inputCardRaio =
    document.getElementById("cardRaio");

const inputCardMargem =
    document.getElementById("cardMargem");

const inputCardArgola =
    document.getElementById("cardArgola");

const botaoGerar =
    document.getElementById("gerarChaveiro");

const botaoBaixar =
    document.getElementById("baixar");

const mensagem =
    document.getElementById("mensagem");

const statusPathKit =
    document.getElementById("statusPathKit");

const dimensoesFinais =
    document.getElementById("dimensoesFinais");

const mesaMedicao =
    document.getElementById("mesaMedicao");

const reguaHorizontal =
    document.getElementById("reguaHorizontal");

const reguaVertical =
    document.getElementById("reguaVertical");

const areaMedicao =
    document.getElementById("areaMedicao");

const pecaPreview =
    document.getElementById("pecaPreview");

const medidasPreview =
    document.getElementById("medidasPreview");


// =====================================================
// CONFIGURAÇÕES
// =====================================================

const PATHKIT_CDN =
    "https://cdn.jsdelivr.net/npm/pathkit-wasm@1.0.0/bin/";

const PX_POR_MM = 7;

const LARGURA_REGUA_VERTICAL = 38;

const ALTURA_REGUA_HORIZONTAL = 30;

const MARGEM_PRANCHETA_MM = 6;

const ESPESSURA_CORTE_MM = 0.15;

const ESPESSURA_GRAVACAO_MM = 0.08;

const ESPESSURA_GRAVACAO_PREVIEW_MM = 0.14;

const MARGEM_SVG_DOWNLOAD_MM = 2;


// =====================================================
// AUTOR
// =====================================================

const TAMANHO_AUTOR_MM = 2.82;

const TAMANHO_MIN_AUTOR_MM = 1.8;

const DISTANCIA_AUTOR_CORTE_MM = 5;

const MARGEM_AUTOR_LATERAL_MM = 2;


// =====================================================
// ESTADO
// =====================================================

let PathKit = null;

let pathKitPromise = null;

let svgOriginalText = "";

let nomeOriginalArquivo = "";

let nomeBaseArquivo = "time";

let dadosSvg = null;

let svgGerado = "";

let frameAtualizacao = null;

let geracaoAtual = 0;


// =====================================================
// HELPERS
// =====================================================

function proximoFrame() {

    return new Promise(
        resolve =>
            requestAnimationFrame(resolve)
    );
}


function definirMensagem(
    texto,
    erro = false
) {

    mensagem.textContent = texto;

    mensagem.style.color =
        erro
            ? "#a22"
            : "#666";
}


function atualizarStatusMotor(
    texto,
    tipo = ""
) {

    statusPathKit.textContent =
        texto;

    statusPathKit.classList.remove(
        "ok",
        "erro"
    );

    if (tipo) {

        statusPathKit.classList.add(
            tipo
        );
    }
}


function formatoAtual() {

    return formatoCard.checked
        ? "card"
        : "chaveiro";
}


function cardTemArgola() {

    if (
        formatoAtual() !== "card"
    ) {

        return true;
    }

    if (!inputCardArgola) {

        return true;
    }

    return inputCardArgola.checked;
}


// =====================================================
// NOME DO ARQUIVO
// =====================================================

function normalizarSlug(texto) {

    return String(texto || "")

        .normalize("NFD")

        .replace(
            /[\u0300-\u036f]/g,
            ""
        )

        .toLowerCase()

        .replace(
            /[^a-z0-9]+/g,
            "-"
        )

        .replace(
            /^-+|-+$/g,
            ""
        )

        .replace(
            /-{2,}/g,
            "-"
        );
}


// =====================================================
// EXTRAI O NOME DO CLUBE
// =====================================================

function obterNomeTimeArquivo(nomeArquivoOriginal) {

    let nome =
        String(
            nomeArquivoOriginal || ""
        )
            .trim()
            .replace(
                /\.svg$/i,
                ""
            );


    if (!nome) {

        return "time";
    }


    // =================================================
    // TRATAMENTO ESPECÍFICO:
    // football-logos.cc
    //
    // Exemplo:
    //
    // spain_real-madrid-black-monochrome.football-logos.cc
    //
    // 1. remove .football-logos.cc
    // 2. remove "spain_"
    // 3. remove "-black-monochrome"
    //
    // resultado:
    //
    // real-madrid
    // =================================================

    if (
        /\.?football-logos\.cc/i
            .test(nome)
    ) {

        nome =
            nome.replace(
                /\.?football-logos\.cc.*$/i,
                ""
            );


        /*
         * O football-logos.cc normalmente usa:
         *
         * pais_nome-do-clube...
         *
         * Ex.:
         *
         * spain_real-madrid
         * brazil_corinthians
         * england_liverpool
         *
         * Portanto removemos somente a parte
         * ANTES do primeiro "_".
         */

        const indiceUnderline =
            nome.indexOf("_");


        if (
            indiceUnderline >= 0 &&
            indiceUnderline <
            nome.length - 1
        ) {

            nome =
                nome.substring(
                    indiceUnderline + 1
                );
        }
    }


    // =================================================
    // REMOVE SUFIXOS DESCRITIVOS
    // =================================================

    nome =
        nome.replace(
            /[-_. ]+(black[-_. ]*monochrome)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(white[-_. ]*monochrome)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(black[-_. ]*and[-_. ]*white)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(monochrome)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(black)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(white)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(color)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(colour)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(colored)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(vector)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(logo)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(crest)$/i,
            ""
        );


    nome =
        nome.replace(
            /[-_. ]+(badge)$/i,
            ""
        );


    // =================================================
    // NORMALIZA
    // =================================================

    let slug =
        normalizarSlug(nome);


    if (!slug) {

        return "time";
    }


    // =================================================
    // REMOVE PALAVRAS GENÉRICAS
    // =================================================

    const ignorar =
        new Set([

            "logo",
            "logos",

            "escudo",
            "escudos",

            "crest",
            "badge",

            "football",
            "futebol",
            "soccer",

            "vector",
            "vetor",

            "monochrome",
            "monocromatico",

            "black",
            "white",

            "color",
            "colour",
            "colored",

            "official",
            "oficial",

            "image",
            "imagem",

            "download",

            "svg"
        ]);


    const partes =
        slug
            .split("-")
            .filter(Boolean);


    const partesLimpas =
        partes.filter(
            parte =>
                !ignorar.has(parte)
        );


    if (
        partesLimpas.length
    ) {

        slug =
            partesLimpas.join("-");
    }


    return slug || "time";
}


// =====================================================
// AUTOR PARA O NOME DO ARQUIVO
// =====================================================

function obterAutorArquivo() {

    if (
        inputIdentificarAutor.checked
    ) {

        const nome =
            normalizarSlug(
                inputNomeAutor.value
            );


        if (nome) {

            return nome;
        }
    }


    return "aluno";
}


// =====================================================
// NOME FINAL
// =====================================================

function gerarNomeArquivoDownload() {

    const formato =
        formatoAtual();


    const autor =
        obterAutorArquivo();


    const time =
        nomeBaseArquivo ||
        "time";


    return [
        formato,
        autor,
        time
    ].join("-") + ".svg";
}


// =====================================================
// XML
// =====================================================

function escaparXml(texto) {

    return String(texto || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}


// =====================================================
// AUTOR
// =====================================================

function obterNomeAutor() {

    if (
        !inputIdentificarAutor.checked
    ) {

        return "";
    }


    return inputNomeAutor.value
        .trim()
        .replace(/\s+/g, " ");
}


const canvasMedicaoTexto =
    document.createElement("canvas");


const contextoMedicaoTexto =
    canvasMedicaoTexto.getContext("2d");


function calcularFonteAutor(
    texto,
    larguraDisponivelMm
) {

    if (!texto) {

        return TAMANHO_AUTOR_MM;
    }


    contextoMedicaoTexto.font =
        "10.67px Arial";


    const larguraPx =
        contextoMedicaoTexto
            .measureText(texto)
            .width;


    const larguraMm =
        larguraPx *
        25.4 /
        96;


    if (
        larguraMm <=
        larguraDisponivelMm
    ) {

        return TAMANHO_AUTOR_MM;
    }


    return Math.max(

        TAMANHO_MIN_AUTOR_MM,

        TAMANHO_AUTOR_MM *
        larguraDisponivelMm /
        larguraMm
    );
}


function dadosAutor(bounds) {

    const nome =
        obterNomeAutor();


    if (!nome) {

        return null;
    }


    const tamanhoFonte =
        calcularFonteAutor(

            nome,

            Math.max(
                1,
                bounds.width -
                MARGEM_AUTOR_LATERAL_MM * 2
            )
        );


    return {

        nome,

        x:
            bounds.minX +
            bounds.width / 2,

        y:
            bounds.maxY +
            DISTANCIA_AUTOR_CORTE_MM,

        tamanhoFonte
    };
}


function markupAutor(bounds) {

    const dados =
        dadosAutor(bounds);


    if (!dados) {

        return "";
    }


    return `
<text
    id="autor"
    x="${dados.x}"
    y="${dados.y}"
    fill="#0000FF"
    stroke="none"
    font-family="Arial, Helvetica, sans-serif"
    font-size="${dados.tamanhoFonte}"
    text-anchor="middle"
    dominant-baseline="hanging"
>${escaparXml(dados.nome)}</text>
    `.trim();
}


function boundsVisual(bounds) {

    const autor =
        dadosAutor(bounds);


    if (!autor) {

        return {
            ...bounds
        };
    }


    const maxY =
        autor.y +
        autor.tamanhoFonte +
        1;


    return {

        minX:
            bounds.minX,

        minY:
            bounds.minY,

        maxX:
            bounds.maxX,

        maxY,

        width:
            bounds.width,

        height:
            maxY -
            bounds.minY
    };
}


// =====================================================
// CORES
// =====================================================

function corNormalizada(valor) {

    return String(valor || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "");
}


function corNenhuma(valor) {

    const v =
        corNormalizada(valor);


    return (
        !v ||
        v === "none" ||
        v === "transparent" ||
        v === "rgba(0,0,0,0)"
    );
}


// =====================================================
// DEDUPLICAÇÃO
// =====================================================

function normalizarPathString(d) {

    return String(d || "")
        .replace(/\s+/g, " ")
        .trim();
}


function adicionarPathUnico(
    lista,
    vistos,
    d
) {

    const chave =
        normalizarPathString(d);


    if (!chave) {

        return;
    }


    if (
        vistos.has(chave)
    ) {

        return;
    }


    vistos.add(chave);

    lista.push(d);
}


// =====================================================
// PATHKIT
// =====================================================

async function inicializarPathKit() {

    if (PathKit) {

        return PathKit;
    }


    if (pathKitPromise) {

        return pathKitPromise;
    }


    atualizarStatusMotor(
        "Carregando motor vetorial..."
    );


    pathKitPromise =
        PathKitInit({

            locateFile:
                file =>
                    PATHKIT_CDN +
                    file
        });


    try {

        PathKit =
            await pathKitPromise;


        atualizarStatusMotor(
            "Motor vetorial pronto",
            "ok"
        );


        return PathKit;
    }

    catch (erro) {

        pathKitPromise = null;


        atualizarStatusMotor(
            "Falha no motor vetorial",
            "erro"
        );


        throw erro;
    }
}


// =====================================================
// ELEMENTOS SVG
// =====================================================

function numeroAtributo(
    elemento,
    nome,
    padrao = 0
) {

    const valor =
        parseFloat(
            elemento.getAttribute(nome)
        );


    return Number.isFinite(valor)
        ? valor
        : padrao;
}


function pontosSvg(valor) {

    if (!valor) {

        return [];
    }


    const numeros =
        valor
            .trim()
            .split(/[\s,]+/)
            .map(Number)
            .filter(Number.isFinite);


    const pontos = [];


    for (
        let i = 0;
        i + 1 < numeros.length;
        i += 2
    ) {

        pontos.push({

            x:
                numeros[i],

            y:
                numeros[i + 1]
        });
    }


    return pontos;
}


function criarPathPorD(d) {

    if (!d) {

        return null;
    }


    return PathKit.FromSVGString(d);
}


function criarPathElemento(elemento) {

    const tag =
        elemento.tagName
            .toLowerCase();


    if (tag === "path") {

        return criarPathPorD(
            elemento.getAttribute("d")
        );
    }


    if (tag === "circle") {

        const cx =
            numeroAtributo(
                elemento,
                "cx"
            );

        const cy =
            numeroAtributo(
                elemento,
                "cy"
            );

        const r =
            numeroAtributo(
                elemento,
                "r"
            );


        return criarPathPorD(`
            M ${cx-r} ${cy}
            A ${r} ${r} 0 1 0 ${cx+r} ${cy}
            A ${r} ${r} 0 1 0 ${cx-r} ${cy}
            Z
        `);
    }


    if (tag === "ellipse") {

        const cx =
            numeroAtributo(
                elemento,
                "cx"
            );

        const cy =
            numeroAtributo(
                elemento,
                "cy"
            );

        const rx =
            numeroAtributo(
                elemento,
                "rx"
            );

        const ry =
            numeroAtributo(
                elemento,
                "ry"
            );


        return criarPathPorD(`
            M ${cx-rx} ${cy}
            A ${rx} ${ry} 0 1 0 ${cx+rx} ${cy}
            A ${rx} ${ry} 0 1 0 ${cx-rx} ${cy}
            Z
        `);
    }


    if (tag === "rect") {

        const x =
            numeroAtributo(
                elemento,
                "x"
            );

        const y =
            numeroAtributo(
                elemento,
                "y"
            );

        const w =
            numeroAtributo(
                elemento,
                "width"
            );

        const h =
            numeroAtributo(
                elemento,
                "height"
            );


        return criarPathPorD(`
            M ${x} ${y}
            L ${x+w} ${y}
            L ${x+w} ${y+h}
            L ${x} ${y+h}
            Z
        `);
    }


    if (tag === "line") {

        const x1 =
            numeroAtributo(
                elemento,
                "x1"
            );

        const y1 =
            numeroAtributo(
                elemento,
                "y1"
            );

        const x2 =
            numeroAtributo(
                elemento,
                "x2"
            );

        const y2 =
            numeroAtributo(
                elemento,
                "y2"
            );


        return criarPathPorD(`
            M ${x1} ${y1}
            L ${x2} ${y2}
        `);
    }


    if (
        tag === "polygon" ||
        tag === "polyline"
    ) {

        const pontos =
            pontosSvg(
                elemento.getAttribute(
                    "points"
                )
            );


        if (!pontos.length) {

            return null;
        }


        let d =
            `M ${pontos[0].x} ${pontos[0].y}`;


        for (
            let i = 1;
            i < pontos.length;
            i++
        ) {

            d +=
                ` L ${pontos[i].x} ${pontos[i].y}`;
        }


        if (
            tag === "polygon"
        ) {

            d += " Z";
        }


        return criarPathPorD(d);
    }


    return null;
}


// =====================================================
// FILL RULE
// =====================================================

function aplicarFillRule(
    path,
    elemento
) {

    if (!path) {

        return;
    }


    try {

        const estilo =
            getComputedStyle(elemento);


        const regra =
            (
                estilo.fillRule ||
                elemento.getAttribute(
                    "fill-rule"
                ) ||
                ""
            )
                .trim()
                .toLowerCase();


        if (
            regra === "evenodd" &&
            PathKit.FillType &&
            PathKit.FillType.EVENODD !== undefined
        ) {

            path.setFillType(
                PathKit.FillType.EVENODD
            );
        }

        else if (
            PathKit.FillType &&
            PathKit.FillType.WINDING !== undefined
        ) {

            path.setFillType(
                PathKit.FillType.WINDING
            );
        }
    }

    catch {

        // mantém padrão
    }
}


// =====================================================
// MATRIZES
// =====================================================

function matrizRelativa(
    root,
    elemento
) {

    try {

        const rootCTM =
            root.getCTM();


        const elementCTM =
            elemento.getCTM();


        if (
            !rootCTM ||
            !elementCTM
        ) {

            throw new Error(
                "CTM indisponível"
            );
        }


        const a =
            rootCTM
                .inverse()
                .multiply(
                    elementCTM
                );


        return [

            a.a,
            a.c,
            a.e,

            a.b,
            a.d,
            a.f,

            0,
            0,
            1
        ];
    }

    catch {

        return [

            1,0,0,
            0,1,0,
            0,0,1
        ];
    }
}


// =====================================================
// BOOLEANAS
// =====================================================

function opNovo(
    a,
    b,
    op
) {

    if (
        typeof PathKit.MakeFromOp ===
        "function"
    ) {

        const resultado =
            PathKit.MakeFromOp(
                a,
                b,
                op
            );


        if (resultado) {

            return resultado;
        }
    }


    const resultado =
        a.copy();


    resultado.op(
        b,
        op
    );


    return resultado;
}


function unirNoAcumulador(
    acumulado,
    geometria
) {

    if (!acumulado) {

        return geometria.copy();
    }


    const novo =
        opNovo(

            acumulado,

            geometria,

            PathKit.PathOp.UNION
        );


    acumulado.delete();


    return novo;
}


// =====================================================
// REGIÕES DE COR
// =====================================================

function subtrairAreaDasRegioes(
    regioes,
    area,
    preservarCor = null
) {

    const entradas =
        Array.from(
            regioes.entries()
        );


    for (
        const [cor, path]
        of entradas
    ) {

        if (
            preservarCor !== null &&
            cor === preservarCor
        ) {

            continue;
        }


        const novo =
            opNovo(

                path,

                area,

                PathKit.PathOp.DIFFERENCE
            );


        path.delete();


        regioes.set(
            cor,
            novo
        );
    }
}


function adicionarAreaNaCor(
    regioes,
    cor,
    area
) {

    const existente =
        regioes.get(cor);


    if (!existente) {

        regioes.set(
            cor,
            area.copy()
        );

        return;
    }


    const novo =
        opNovo(

            existente,

            area,

            PathKit.PathOp.UNION
        );


    existente.delete();


    regioes.set(
        cor,
        novo
    );
}


// =====================================================
// VISIBILIDADE
// =====================================================

function elementoIgnorado(elemento) {

    return Boolean(
        elemento.closest(
            "defs, clipPath, mask, symbol, marker, pattern"
        )
    );
}


function estiloVisivel(estilo) {

    if (
        estilo.display === "none"
    ) {

        return false;
    }


    if (
        estilo.visibility === "hidden"
    ) {

        return false;
    }


    const opacity =
        parseFloat(
            estilo.opacity
        );


    if (
        Number.isFinite(opacity) &&
        opacity <= 0
    ) {

        return false;
    }


    return true;
}


function possuiFill(estilo) {

    const fillOpacity =
        parseFloat(
            estilo.fillOpacity
        );


    return (
        !corNenhuma(estilo.fill) &&
        (
            !Number.isFinite(
                fillOpacity
            ) ||
            fillOpacity > 0
        )
    );
}


function possuiStroke(estilo) {

    const strokeOpacity =
        parseFloat(
            estilo.strokeOpacity
        );


    const largura =
        parseFloat(
            estilo.strokeWidth
        );


    return (
        !corNenhuma(estilo.stroke) &&
        (
            !Number.isFinite(
                strokeOpacity
            ) ||
            strokeOpacity > 0
        ) &&
        Number.isFinite(largura) &&
        largura > 0
    );
}


// =====================================================
// VIEWBOX COMPATÍVEL
// =====================================================

function comprimentoSvgParaPx(
    valor
) {

    const texto =
        String(
            valor || ""
        )
            .trim();


    if (!texto) {

        return NaN;
    }


    const match =
        texto.match(
            /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(px|pt|pc|mm|cm|in)?$/i
        );


    if (!match) {

        return NaN;
    }


    const numero =
        Number(
            match[1]
        );


    if (
        !Number.isFinite(
            numero
        ) ||
        numero <= 0
    ) {

        return NaN;
    }


    const unidade =
        (
            match[2] ||
            "px"
        )
            .toLowerCase();


    switch (
        unidade
    ) {

        case "in":
            return numero * 96;

        case "cm":
            return numero * 96 / 2.54;

        case "mm":
            return numero * 96 / 25.4;

        case "pt":
            return numero * 96 / 72;

        case "pc":
            return numero * 16;

        case "px":
        default:
            return numero;
    }
}


function parseViewBoxSvg(
    valor
) {

    const numeros =
        String(
            valor || ""
        )
            .trim()
            .split(
                /[\s,]+/
            )
            .filter(Boolean)
            .map(Number);


    if (
        numeros.length !== 4 ||
        numeros.some(
            numero =>
                !Number.isFinite(
                    numero
                )
        ) ||
        numeros[2] <= 0 ||
        numeros[3] <= 0
    ) {

        return null;
    }


    return numeros;
}


function resolverViewBoxSvg(
    root
) {

    const original =
        parseViewBoxSvg(
            root.getAttribute(
                "viewBox"
            )
        );


    if (original) {

        return {

            viewBox:
                original,

            sintetico:
                false,

            origem:
                "viewBox"
        };
    }


    /*
     * Muitos arquivos do football-logos.cc não trazem
     * viewBox, mas possuem width e height.
     *
     * SVG sem viewBox usa, por padrão, o próprio viewport
     * como sistema de coordenadas. Portanto podemos criar
     * um viewBox equivalente a partir dessas dimensões.
     */

    const largura =
        comprimentoSvgParaPx(
            root.getAttribute(
                "width"
            )
        );


    const altura =
        comprimentoSvgParaPx(
            root.getAttribute(
                "height"
            )
        );


    if (
        Number.isFinite(
            largura
        ) &&
        Number.isFinite(
            altura
        ) &&
        largura > 0 &&
        altura > 0
    ) {

        const viewBox = [
            0,
            0,
            largura,
            altura
        ];


        root.setAttribute(
            "viewBox",
            viewBox.join(" ")
        );


        return {

            viewBox,

            sintetico:
                true,

            origem:
                "width-height"
        };
    }


    /*
     * Último fallback:
     *
     * Se o SVG não informar viewBox nem dimensões físicas,
     * usamos um viewport técnico. A dimensão física do
     * chaveiro NÃO depende deste número: depois o PathKit
     * calcula os bounds reais da geometria e o gerador
     * normaliza o escudo para a altura escolhida pelo
     * usuário (30 mm por padrão).
     *
     * Isto atende SVGs vetoriais comuns baseados em
     * coordenadas absolutas. Arquivos baseados fortemente
     * em percentuais ainda podem exigir correção na origem.
     */

    const viewBox = [
        0,
        0,
        1000,
        1000
    ];


    root.setAttribute(
        "viewBox",
        viewBox.join(" ")
    );


    return {

        viewBox,

        sintetico:
            true,

        origem:
            "fallback"
    };
}


// =====================================================
// SVG -> GEOMETRIA
// =====================================================

function svgParaGeometriasPathKit(
    svgText
) {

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

        throw new Error(
            "O arquivo não pôde ser interpretado como SVG."
        );
    }


    const suporte =
        document.createElement(
            "div"
        );


    suporte.style.position =
        "fixed";

    suporte.style.left =
        "-100000px";

    suporte.style.top =
        "0";

    suporte.style.width =
        "1200px";

    suporte.style.height =
        "1200px";

    suporte.style.opacity =
        "0";

    suporte.style.pointerEvents =
        "none";

    suporte.style.overflow =
        "hidden";


    suporte.innerHTML =
        svgText;


    document.body.appendChild(
        suporte
    );


    const root =
        suporte.querySelector("svg");


    if (!root) {

        suporte.remove();


        throw new Error(
            "SVG sem elemento raiz."
        );
    }


    const infoViewBox =
        resolverViewBoxSvg(
            root
        );


    const viewBox =
        infoViewBox.viewBox;


    root.setAttribute(
        "width",
        `${Math.abs(viewBox[2])}px`
    );


    root.setAttribute(
        "height",
        `${Math.abs(viewBox[3])}px`
    );


    root.getBoundingClientRect();


    const elementos =
        Array.from(
            root.querySelectorAll(
                "path,circle,ellipse,rect,line,polygon,polyline"
            )
        );


    if (!elementos.length) {

        suporte.remove();


        throw new Error(
            "O SVG não contém formas vetoriais suportadas."
        );
    }


    let completo = null;


    const regioesCor =
        new Map();


    const partesStroke = [];


    const strokesVistos =
        new Set();


    try {

        for (
            const elemento
            of elementos
        ) {

            if (
                elementoIgnorado(
                    elemento
                )
            ) {

                continue;
            }


            const estilo =
                getComputedStyle(
                    elemento
                );


            if (
                !estiloVisivel(
                    estilo
                )
            ) {

                continue;
            }


            const temFill =
                possuiFill(
                    estilo
                );


            const temStroke =
                possuiStroke(
                    estilo
                );


            if (
                !temFill &&
                !temStroke
            ) {

                continue;
            }


            const base =
                criarPathElemento(
                    elemento
                );


            if (!base) {

                continue;
            }


            aplicarFillRule(
                base,
                elemento
            );


            const matriz =
                matrizRelativa(
                    root,
                    elemento
                );


            try {

                // =================================
                // FILL
                // =================================

                if (temFill) {

                    const areaFill =
                        base.copy();


                    areaFill.transform(
                        matriz
                    );


                    completo =
                        unirNoAcumulador(

                            completo,

                            areaFill
                        );


                    const corFill =
                        corNormalizada(
                            estilo.fill
                        );


                    subtrairAreaDasRegioes(

                        regioesCor,

                        areaFill,

                        temStroke
                            ? null
                            : corFill
                    );


                    if (!temStroke) {

                        adicionarAreaNaCor(

                            regioesCor,

                            corFill,

                            areaFill
                        );
                    }


                    areaFill.delete();
                }


                // =================================
                // STROKE
                // =================================

                if (temStroke) {

                    const largura =
                        parseFloat(
                            estilo.strokeWidth
                        );


                    const linha =
                        base.copy();


                    linha.transform(
                        matriz
                    );


                    const dLinha =
                        linha.toSVGString();


                    adicionarPathUnico(

                        partesStroke,

                        strokesVistos,

                        dLinha
                    );


                    linha.delete();


                    const areaStroke =
                        base.copy();


                    areaStroke.stroke({

                        width:
                            largura,

                        join:
                            PathKit
                                .StrokeJoin
                                .ROUND,

                        cap:
                            PathKit
                                .StrokeCap
                                .ROUND,

                        res_scale:
                            2
                    });


                    areaStroke.transform(
                        matriz
                    );


                    completo =
                        unirNoAcumulador(

                            completo,

                            areaStroke
                        );


                    areaStroke.delete();
                }
            }

            finally {

                base.delete();
            }
        }


        if (!completo) {

            throw new Error(
                "Nenhuma geometria vetorial utilizável foi encontrada no SVG."
            );
        }


        completo.simplify();


        const partesFill = [];


        const fillsVistos =
            new Set();


        for (
            const path
            of regioesCor.values()
        ) {

            try {

                path.simplify();


                const d =
                    path.toSVGString();


                adicionarPathUnico(

                    partesFill,

                    fillsVistos,

                    d
                );
            }

            finally {

                path.delete();
            }
        }


        regioesCor.clear();


        let preenchimentos =
            null;


        let tracos =
            null;


        if (
            partesFill.length
        ) {

            preenchimentos =
                PathKit.FromSVGString(
                    partesFill.join(" ")
                );
        }


        if (
            partesStroke.length
        ) {

            tracos =
                PathKit.FromSVGString(
                    partesStroke.join(" ")
                );
        }


        return {

            completo,

            preenchimentos,

            tracos,

            infoViewBox
        };
    }

    catch (erro) {

        if (completo) {

            completo.delete();

            completo = null;
        }


        for (
            const path
            of regioesCor.values()
        ) {

            try {

                path.delete();
            }

            catch {

                // ignora
            }
        }


        regioesCor.clear();


        throw erro;
    }

    finally {

        suporte.remove();
    }
}


// =====================================================
// DADOS BASE
// =====================================================

function prepararDadosSvg(
    svgText
) {

    const geo =
        svgParaGeometriasPathKit(
            svgText
        );


    const resultado = {

        dCompleto:
            geo.completo
                .toSVGString(),

        dPreenchimentos:
            geo.preenchimentos
                ? geo.preenchimentos
                    .toSVGString()
                : "",

        dTracos:
            geo.tracos
                ? geo.tracos
                    .toSVGString()
                : "",

        viewBoxSintetico:
            Boolean(
                geo.infoViewBox &&
                geo.infoViewBox.sintetico
            ),

        origemViewBox:
            geo.infoViewBox
                ? geo.infoViewBox.origem
                : "viewBox"
    };


    geo.completo.delete();


    if (
        geo.preenchimentos
    ) {

        geo.preenchimentos.delete();
    }


    if (
        geo.tracos
    ) {

        geo.tracos.delete();
    }


    return resultado;
}


// =====================================================
// TRANSFORMAÇÃO
// =====================================================

function pathsOriginais(dados) {

    return {

        completo:
            PathKit.FromSVGString(
                dados.dCompleto
            ),

        preenchimentos:
            dados.dPreenchimentos
                ? PathKit.FromSVGString(
                    dados.dPreenchimentos
                )
                : null,

        tracos:
            dados.dTracos
                ? PathKit.FromSVGString(
                    dados.dTracos
                )
                : null
    };
}


function transformarConjunto(
    conjunto,
    matriz
) {

    conjunto.completo.transform(
        matriz
    );


    if (
        conjunto.preenchimentos
    ) {

        conjunto.preenchimentos.transform(
            matriz
        );
    }


    if (
        conjunto.tracos
    ) {

        conjunto.tracos.transform(
            matriz
        );
    }


    return conjunto;
}


// =====================================================
// ESCUDO PARA CHAVEIRO
// =====================================================

function criarEscudoChaveiro(
    dados,
    alturaMm
) {

    const conjunto =
        pathsOriginais(
            dados
        );


    const b =
        conjunto.completo
            .computeTightBounds();


    const altura =
        b.fBottom -
        b.fTop;


    if (
        altura <= 0
    ) {

        throw new Error(
            "Não foi possível determinar o tamanho do logotipo."
        );
    }


    const escala =
        alturaMm /
        altura;


    const cx =
        (
            b.fLeft +
            b.fRight
        ) / 2;


    const cy =
        (
            b.fTop +
            b.fBottom
        ) / 2;


    return transformarConjunto(

        conjunto,

        [
            escala,
            0,
            -cx * escala,

            0,
            escala,
            -cy * escala,

            0,
            0,
            1
        ]
    );
}


// =====================================================
// ESCUDO PARA CARD
// =====================================================

function criarEscudoCard(
    dados,
    larguraCard,
    alturaCard,
    margem
) {

    const conjunto =
        pathsOriginais(
            dados
        );


    const b =
        conjunto.completo
            .computeTightBounds();


    const larguraOriginal =
        b.fRight -
        b.fLeft;


    const alturaOriginal =
        b.fBottom -
        b.fTop;


    if (
        larguraOriginal <= 0 ||
        alturaOriginal <= 0
    ) {

        throw new Error(
            "Não foi possível determinar o tamanho do logotipo."
        );
    }


    const larguraDisponivel =
        Math.max(
            1,
            larguraCard -
            margem * 2
        );


    const alturaDisponivel =
        Math.max(
            1,
            alturaCard -
            margem * 2
        );


    const escala =
        Math.min(

            larguraDisponivel /
            larguraOriginal,

            alturaDisponivel /
            alturaOriginal
        );


    const cx =
        (
            b.fLeft +
            b.fRight
        ) / 2;


    const cy =
        (
            b.fTop +
            b.fBottom
        ) / 2;


    return transformarConjunto(

        conjunto,

        [
            escala,
            0,
            -cx * escala,

            0,
            escala,
            -cy * escala,

            0,
            0,
            1
        ]
    );
}


// =====================================================
// EXPAND
// =====================================================

function expandirPath(
    original,
    distancia
) {

    const stroke =
        original.copy();


    stroke.stroke({

        width:
            distancia * 2,

        join:
            PathKit
                .StrokeJoin
                .ROUND,

        cap:
            PathKit
                .StrokeCap
                .ROUND,

        res_scale:
            2
    });


    const resultado =
        opNovo(

            original,

            stroke,

            PathKit.PathOp.UNION
        );


    stroke.delete();


    resultado.simplify();


    return resultado;
}


// =====================================================
// REMOVE HOLES
// =====================================================

function separarContornos(cmds) {

    const resultado = [];

    let atual = [];


    for (
        const cmd
        of cmds
    ) {

        if (
            cmd[0] ===
            PathKit.MOVE_VERB &&
            atual.length
        ) {

            resultado.push(
                atual
            );

            atual = [];
        }


        atual.push(
            cmd
        );


        if (
            cmd[0] ===
            PathKit.CLOSE_VERB
        ) {

            resultado.push(
                atual
            );

            atual = [];
        }
    }


    if (
        atual.length
    ) {

        resultado.push(
            atual
        );
    }


    return resultado;
}


function removerHoles(path) {

    const contornos =
        separarContornos(
            path.toCmds()
        );


    let acumulado = null;


    for (
        const comandos
        of contornos
    ) {

        const p =
            PathKit.FromCmds(
                comandos
            );


        if (!p) {

            continue;
        }


        if (
            PathKit.FillType &&
            PathKit.FillType.WINDING !== undefined
        ) {

            p.setFillType(
                PathKit.FillType.WINDING
            );
        }


        acumulado =
            unirNoAcumulador(

                acumulado,

                p
            );


        p.delete();
    }


    return acumulado ||
        path.copy();
}


// =====================================================
// CÍRCULO
// =====================================================

function criarCirculo(
    cx,
    cy,
    raio
) {

    return PathKit.FromSVGString(`
        M ${cx-raio} ${cy}

        A ${raio} ${raio}
        0 1 0
        ${cx+raio} ${cy}

        A ${raio} ${raio}
        0 1 0
        ${cx-raio} ${cy}

        Z
    `);
}


// =====================================================
// CARD
// =====================================================

function criarCard(
    largura,
    altura,
    raio
) {

    const x =
        -largura / 2;


    const y =
        -altura / 2;


    const r =
        Math.max(

            0,

            Math.min(
                raio,
                largura / 2,
                altura / 2
            )
        );


    if (r === 0) {

        return PathKit.FromSVGString(`
            M ${x} ${y}
            L ${x+largura} ${y}
            L ${x+largura} ${y+altura}
            L ${x} ${y+altura}
            Z
        `);
    }


    return PathKit.FromSVGString(`
        M ${x+r} ${y}

        L ${x+largura-r} ${y}

        A ${r} ${r}
        0 0 1
        ${x+largura} ${y+r}

        L ${x+largura} ${y+altura-r}

        A ${r} ${r}
        0 0 1
        ${x+largura-r} ${y+altura}

        L ${x+r} ${y+altura}

        A ${r} ${r}
        0 0 1
        ${x} ${y+altura-r}

        L ${x} ${y+r}

        A ${r} ${r}
        0 0 1
        ${x+r} ${y}

        Z
    `);
}


// =====================================================
// ARGOLA
// =====================================================

const contextoHitTest =
    document
        .createElement("canvas")
        .getContext("2d");


function encontrarTopoNoX(
    path,
    x
) {

    const b =
        path.computeTightBounds();


    const path2D =
        path.toPath2D();


    const inicio =
        b.fTop -
        (
            b.fBottom -
            b.fTop
        );


    const fim =
        b.fBottom;


    for (
        let i = 0;
        i <= 600;
        i++
    ) {

        const y =
            inicio +
            (
                fim -
                inicio
            ) *
            i /
            600;


        if (
            contextoHitTest
                .isPointInPath(
                    path2D,
                    x,
                    y,
                    "nonzero"
                )
        ) {

            return y;
        }
    }


    return b.fTop;
}


function encontrarTopoSuave(
    path,
    percentual
) {

    const b =
        path.computeTightBounds();


    const largura =
        b.fRight -
        b.fLeft;


    const x =
        b.fLeft +
        largura *
        percentual;


    let total = 0;

    let pesoTotal = 0;


    for (
        let i = -4;
        i <= 4;
        i++
    ) {

        const peso =
            1 -
            Math.abs(i) / 5;


        const xx =
            x +
            i *
            largura *
            0.006;


        total +=
            encontrarTopoNoX(
                path,
                xx
            ) *
            peso;


        pesoTotal += peso;
    }


    return {

        x,

        y:
            total /
            pesoTotal
    };
}


function adicionarArgola(
    base,
    holeDiameter,
    holeThickness,
    percentual
) {

    const ponto =
        encontrarTopoSuave(
            base,
            percentual
        );


    const raioInterno =
        holeDiameter / 2;


    const raioExterno =
        raioInterno +
        holeThickness;


    const sobreposicao =
        Math.max(
            0.6,
            holeThickness
        );


    const cy =
        ponto.y -
        raioExterno +
        sobreposicao;


    const externo =
        criarCirculo(
            ponto.x,
            cy,
            raioExterno
        );


    const unido =
        opNovo(

            base,

            externo,

            PathKit.PathOp.UNION
        );


    externo.delete();


    const interno =
        criarCirculo(
            ponto.x,
            cy,
            raioInterno
        );


    const final =
        opNovo(

            unido,

            interno,

            PathKit.PathOp.DIFFERENCE
        );


    unido.delete();

    interno.delete();


    final.simplify();


    return final;
}


// =====================================================
// BOUNDS
// =====================================================

function boundsPath(path) {

    const b =
        path.computeTightBounds();


    return {

        minX:
            b.fLeft,

        minY:
            b.fTop,

        maxX:
            b.fRight,

        maxY:
            b.fBottom,

        width:
            b.fRight -
            b.fLeft,

        height:
            b.fBottom -
            b.fTop
    };
}


// =====================================================
// GRAVAÇÃO
// =====================================================

function markupGravacao(
    dPreenchimentos,
    dTracos,
    preto,
    espessura
) {

    const partes = [];


    if (dTracos) {

        partes.push(`
<path
    d="${dTracos}"
    fill="none"
    stroke="#0000FF"
    stroke-width="${espessura}"
    stroke-linejoin="round"
    stroke-linecap="round"
/>
        `);
    }


    if (dPreenchimentos) {

        partes.push(`
<path
    d="${dPreenchimentos}"

    fill="${
        preto
            ? "#000000"
            : "none"
    }"

    stroke="#0000FF"

    stroke-width="${espessura}"

    stroke-linejoin="round"

    stroke-linecap="round"

    fill-rule="evenodd"
/>
        `);
    }


    return partes.join("\n");
}


// =====================================================
// RÉGUAS
// =====================================================

function gerarReguaHorizontal(
    largura
) {

    reguaHorizontal.innerHTML = "";


    reguaHorizontal.style.width =
        `${
            largura *
            PX_POR_MM
        }px`;


    for (
        let mm = 0;
        mm <= largura;
        mm++
    ) {

        const marca =
            document.createElement(
                "div"
            );


        marca.className =
            "tick-horizontal";


        if (
            mm % 10 === 0
        ) {

            marca.classList.add(
                "maior"
            );


            const label =
                document.createElement(
                    "span"
                );


            label.className =
                "label";


            label.textContent =
                mm;


            marca.appendChild(
                label
            );
        }

        else if (
            mm % 5 === 0
        ) {

            marca.classList.add(
                "medio"
            );
        }


        marca.style.left =
            `${
                mm *
                PX_POR_MM
            }px`;


        reguaHorizontal.appendChild(
            marca
        );
    }
}


function gerarReguaVertical(
    altura
) {

    reguaVertical.innerHTML = "";


    reguaVertical.style.height =
        `${
            altura *
            PX_POR_MM
        }px`;


    for (
        let mm = 0;
        mm <= altura;
        mm++
    ) {

        const marca =
            document.createElement(
                "div"
            );


        marca.className =
            "tick-vertical";


        if (
            mm % 10 === 0
        ) {

            marca.classList.add(
                "maior"
            );


            const label =
                document.createElement(
                    "span"
                );


            label.className =
                "label";


            label.textContent =
                mm;


            marca.appendChild(
                label
            );
        }

        else if (
            mm % 5 === 0
        ) {

            marca.classList.add(
                "medio"
            );
        }


        marca.style.top =
            `${
                mm *
                PX_POR_MM
            }px`;


        reguaVertical.appendChild(
            marca
        );
    }
}


// =====================================================
// PRANCHETA
// =====================================================

function atualizarPrancheta(
    svg,
    bounds
) {

    const visual =
        boundsVisual(
            bounds
        );


    const larguraPrancheta =
        Math.max(

            50,

            Math.ceil(
                (
                    visual.width +
                    MARGEM_PRANCHETA_MM * 2
                ) /
                10
            ) *
            10
        );


    const alturaPrancheta =
        Math.max(

            50,

            Math.ceil(
                (
                    visual.height +
                    MARGEM_PRANCHETA_MM * 2
                ) /
                10
            ) *
            10
        );


    const larguraPx =
        larguraPrancheta *
        PX_POR_MM;


    const alturaPx =
        alturaPrancheta *
        PX_POR_MM;


    mesaMedicao.style.width =
        `${
            larguraPx +
            LARGURA_REGUA_VERTICAL
        }px`;


    mesaMedicao.style.height =
        `${
            alturaPx +
            ALTURA_REGUA_HORIZONTAL
        }px`;


    areaMedicao.style.width =
        `${larguraPx}px`;


    areaMedicao.style.height =
        `${alturaPx}px`;


    areaMedicao.style.setProperty(
        "--grid-1",
        `${PX_POR_MM}px`
    );


    areaMedicao.style.setProperty(
        "--grid-5",
        `${PX_POR_MM * 5}px`
    );


    areaMedicao.style.setProperty(
        "--grid-10",
        `${PX_POR_MM * 10}px`
    );


    const w =
        visual.width *
        PX_POR_MM;


    const h =
        visual.height *
        PX_POR_MM;


    pecaPreview.style.width =
        `${w}px`;


    pecaPreview.style.height =
        `${h}px`;


    pecaPreview.style.left =
        `${
            (
                larguraPx -
                w
            ) /
            2
        }px`;


    pecaPreview.style.top =
        `${
            (
                alturaPx -
                h
            ) /
            2
        }px`;


    pecaPreview.innerHTML =
        svg;


    medidasPreview.textContent =
        `↔ ${
            bounds.width.toFixed(1)
        } mm   ↕ ${
            bounds.height.toFixed(1)
        } mm`;


    gerarReguaHorizontal(
        larguraPrancheta
    );


    gerarReguaVertical(
        alturaPrancheta
    );
}


// =====================================================
// GERAÇÃO
// =====================================================

async function gerarPreview(
    final = false
) {

    if (!dadosSvg) {

        return;
    }


    await inicializarPathKit();


    const id =
        ++geracaoAtual;


    let escudo = null;

    let base = null;

    let expandido = null;

    let semHoles = null;

    let corte = null;


    const formato =
        formatoAtual();


    try {

        // =========================================
        // CHAVEIRO
        // =========================================

        if (
            formato === "chaveiro"
        ) {

            escudo =
                criarEscudoChaveiro(

                    dadosSvg,

                    Number(
                        inputTamanho.value
                    )
                );


            expandido =
                expandirPath(

                    escudo.completo,

                    Number(
                        inputBorda.value
                    )
                );


            semHoles =
                removerHoles(
                    expandido
                );


            base =
                semHoles;
        }


        // =========================================
        // CARD
        // =========================================

        else {

            const largura =
                Number(
                    inputCardLargura.value
                );


            const altura =
                Number(
                    inputCardAltura.value
                );


            const raio =
                Number(
                    inputCardRaio.value
                );


            const margem =
                Number(
                    inputCardMargem.value
                );


            escudo =
                criarEscudoCard(

                    dadosSvg,

                    largura,

                    altura,

                    margem
                );


            base =
                criarCard(

                    largura,

                    altura,

                    raio
                );
        }


        // =========================================
        // ARGOLA
        // =========================================

        if (
            formato === "card" &&
            !cardTemArgola()
        ) {

            corte =
                base.copy();
        }

        else {

            corte =
                adicionarArgola(

                    base,

                    Number(
                        inputFuro.value
                    ),

                    Number(
                        inputEspessuraArgola.value
                    ),

                    Number(
                        inputPosicaoArgola.value
                    ) /
                    100
                );
        }


        // =========================================
        // PATHS
        // =========================================

        const dCorte =
            corte.toSVGString();


        const dFill =
            escudo.preenchimentos
                ? escudo.preenchimentos
                    .toSVGString()
                : "";


        const dStroke =
            escudo.tracos
                ? escudo.tracos
                    .toSVGString()
                : "";


        const bounds =
            boundsPath(
                corte
            );


        dimensoesFinais.textContent =
            `Dimensões finais: ${
                bounds.width.toFixed(1)
            } × ${
                bounds.height.toFixed(1)
            } mm`;


        const gravacaoPreview =
            markupGravacao(

                dFill,

                dStroke,

                false,

                ESPESSURA_GRAVACAO_PREVIEW_MM
            );


        const gravacaoFinal =
            markupGravacao(

                dFill,

                dStroke,

                final &&
                inputPreenchimento.checked,

                ESPESSURA_GRAVACAO_MM
            );


        const autor =
            markupAutor(
                bounds
            );


        const visual =
            boundsVisual(
                bounds
            );


        // =========================================
        // PREVIEW
        // =========================================

        const svgPreview =
            `
<svg
    xmlns="http://www.w3.org/2000/svg"

    viewBox="${visual.minX} ${visual.minY} ${visual.width} ${visual.height}"

    width="100%"

    height="100%"

    preserveAspectRatio="xMidYMid meet"

    shape-rendering="geometricPrecision"
>

    <path
        d="${dCorte}"

        fill="none"

        stroke="#FF0000"

        stroke-width="${ESPESSURA_CORTE_MM}"

        stroke-linejoin="round"

        stroke-linecap="round"
    />


    ${gravacaoPreview}


    ${autor}

</svg>
            `.trim();


        // =========================================
        // DOWNLOAD
        // =========================================

        if (final) {

            const m =
                MARGEM_SVG_DOWNLOAD_MM;


            const x =
                visual.minX -
                m;


            const y =
                visual.minY -
                m;


            const w =
                visual.width +
                m * 2;


            const h =
                visual.height +
                m * 2;


            svgGerado =
                `
<svg
    xmlns="http://www.w3.org/2000/svg"

    viewBox="${x} ${y} ${w} ${h}"

    width="${w.toFixed(3)}mm"

    height="${h.toFixed(3)}mm"

    preserveAspectRatio="xMinYMin meet"

    shape-rendering="geometricPrecision"
>

    <!-- VERMELHO = CORTE -->

    <path
        d="${dCorte}"

        fill="none"

        stroke="#FF0000"

        stroke-width="${ESPESSURA_CORTE_MM}"

        stroke-linejoin="round"

        stroke-linecap="round"
    />


    <!-- AZUL / PRETO = GRAVAÇÃO -->

    ${gravacaoFinal}


    <!-- AUTOR -->

    ${autor}

</svg>
                `.trim();


            botaoBaixar.disabled =
                false;


            definirMensagem(
                `Arquivo pronto: ${
                    gerarNomeArquivoDownload()
                }`
            );
        }

        else {

            svgGerado = "";


            botaoBaixar.disabled =
                true;


            definirMensagem(

                formato === "card"

                    ? (
                        cardTemArgola()

                            ? "Prévia do card atualizada."

                            : "Prévia do card sem argola atualizada."
                    )

                    : (
                        dadosSvg.viewBoxSintetico

                            ? (
                                dadosSvg.origemViewBox === "width-height"

                                    ? "Prévia do chaveiro atualizada. O SVG não possui viewBox; width/height foram usados automaticamente."
                                    : "Prévia do chaveiro atualizada. O SVG não possui viewBox nem dimensões; foi aplicado um viewport técnico e o tamanho final foi normalizado."
                            )

                            : "Prévia do chaveiro atualizada."
                    )
            );
        }


        if (
            id !== geracaoAtual
        ) {

            return;
        }


        atualizarPrancheta(
            svgPreview,
            bounds
        );
    }

    catch (erro) {

        console.error(
            erro
        );


        definirMensagem(
            "Erro: " +
            erro.message,
            true
        );
    }

    finally {

        if (corte) {

            corte.delete();
        }


        if (
            formato === "card" &&
            base
        ) {

            base.delete();
        }


        if (semHoles) {

            semHoles.delete();
        }


        if (expandido) {

            expandido.delete();
        }


        if (escudo) {

            escudo.completo.delete();


            if (
                escudo.preenchimentos
            ) {

                escudo.preenchimentos
                    .delete();
            }


            if (
                escudo.tracos
            ) {

                escudo.tracos
                    .delete();
            }
        }
    }
}


// =====================================================
// DOWNLOAD
// =====================================================

function baixarSvg() {

    if (!svgGerado) {

        return;
    }


    const blob =
        new Blob(

            [
                '<?xml version="1.0" encoding="UTF-8"?>\n' +
                svgGerado
            ],

            {
                type:
                    "image/svg+xml;charset=utf-8"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href =
        url;


    // =============================================
    // NOME FINAL PADRONIZADO
    // =============================================

    link.download =
        gerarNomeArquivoDownload();


    document.body.appendChild(
        link
    );


    link.click();


    link.remove();


    URL.revokeObjectURL(
        url
    );
}


// =====================================================
// ATUALIZAÇÃO
// =====================================================

function solicitarAtualizacao() {

    svgGerado = "";


    botaoBaixar.disabled =
        true;


    if (!dadosSvg) {

        return;
    }


    if (
        frameAtualizacao !== null
    ) {

        return;
    }


    frameAtualizacao =
        requestAnimationFrame(
            async () => {

                frameAtualizacao =
                    null;


                await gerarPreview(
                    false
                );
            }
        );
}


// =====================================================
// ARGOLA
// =====================================================

function atualizarControlesArgola() {

    const habilitar =
        formatoAtual() === "chaveiro" ||
        cardTemArgola();


    inputFuro.disabled =
        !habilitar;


    inputEspessuraArgola.disabled =
        !habilitar;


    inputPosicaoArgola.disabled =
        !habilitar;
}


// =====================================================
// FORMATO
// =====================================================

function atualizarInterfaceFormato() {

    const card =
        formatoAtual() === "card";


    controlesCard.classList.toggle(
        "hidden",
        !card
    );


    controlesChaveiro.classList.toggle(
        "hidden",
        card
    );


    if (card) {

        inputPosicaoArgola.value =
            50;


        valorPosicaoArgola.textContent =
            "50%";
    }

    else {

        inputPosicaoArgola.value =
            25;


        valorPosicaoArgola.textContent =
            "25%";
    }


    atualizarControlesArgola();


    solicitarAtualizacao();
}


// =====================================================
// ARQUIVO
// =====================================================

async function carregarArquivo(
    arquivo
) {

    if (!arquivo) {

        return;
    }


    nomeOriginalArquivo =
        arquivo.name;


    nomeArquivo.textContent =
        arquivo.name;


    /*
     * Aqui o nome do clube já é
     * extraído e limpo.
     */

    nomeBaseArquivo =
        obterNomeTimeArquivo(
            arquivo.name
        );


    console.log(
        "Arquivo original:",
        arquivo.name
    );


    console.log(
        "Clube identificado:",
        nomeBaseArquivo
    );


    svgOriginalText =
        await arquivo.text();


    previewArquivo.innerHTML =
        svgOriginalText;


    const svg =
        previewArquivo.querySelector(
            "svg"
        );


    if (!svg) {

        throw new Error(
            "SVG inválido."
        );
    }


    /*
     * A miniatura lateral precisa receber o mesmo
     * tratamento dos SVGs sem viewBox.
     *
     * Antes da V22, width/height eram removidos logo
     * abaixo. Em um SVG sem viewBox isso fazia o
     * navegador assumir o viewport padrão de 300 × 150,
     * truncando, por exemplo, arquivos altos como Bahia
     * e São Paulo.
     *
     * Agora sintetizamos o viewBox ANTES de retirar
     * width/height. Assim o desenho inteiro é escalado
     * para caber no painel, sem alterar o arquivo
     * original utilizado na geração.
     */

    const infoViewBoxPreview =
        resolverViewBoxSvg(
            svg
        );


    svg.removeAttribute(
        "width"
    );


    svg.removeAttribute(
        "height"
    );


    svg.setAttribute(
        "preserveAspectRatio",
        "xMidYMid meet"
    );


    svg.setAttribute(
        "width",
        "100%"
    );


    svg.setAttribute(
        "height",
        "100%"
    );


    svg.style.display =
        "block";


    svg.style.maxWidth =
        "100%";


    svg.style.maxHeight =
        "100%";


    console.log(
        "ViewBox da prévia:",
        infoViewBoxPreview.viewBox.join(" "),
        infoViewBoxPreview.sintetico
            ? `(sintetizado: ${infoViewBoxPreview.origem})`
            : "(original)"
    );


    await inicializarPathKit();


    definirMensagem(
        `Carregando: ${nomeBaseArquivo}`
    );


    await proximoFrame();


    dadosSvg =
        prepararDadosSvg(
            svgOriginalText
        );


    botaoGerar.disabled =
        false;


    await gerarPreview(
        false
    );
}


// =====================================================
// EVENTOS
// =====================================================

inputArquivo.addEventListener(
    "change",
    async event => {

        try {

            await carregarArquivo(
                event.target.files[0]
            );
        }

        catch (erro) {

            console.error(
                erro
            );


            definirMensagem(
                erro.message,
                true
            );
        }
    }
);


formatoChaveiro.addEventListener(
    "change",
    atualizarInterfaceFormato
);


formatoCard.addEventListener(
    "change",
    atualizarInterfaceFormato
);


if (inputCardArgola) {

    inputCardArgola.addEventListener(
        "change",
        () => {

            atualizarControlesArgola();


            solicitarAtualizacao();
        }
    );
}


inputTamanho.addEventListener(
    "input",
    () => {

        valorTamanho.textContent =
            `${
                Number(
                    inputTamanho.value
                ).toFixed(0)
            } mm`;


        solicitarAtualizacao();
    }
);


inputBorda.addEventListener(
    "input",
    () => {

        valorBorda.textContent =
            `${
                Number(
                    inputBorda.value
                ).toFixed(1)
            } mm`;


        solicitarAtualizacao();
    }
);


[
    inputCardLargura,
    inputCardAltura,
    inputCardRaio,
    inputCardMargem,
    inputFuro,
    inputEspessuraArgola
]
.forEach(
    input => {

        input.addEventListener(
            "input",
            solicitarAtualizacao
        );
    }
);


inputPosicaoArgola.addEventListener(
    "input",
    () => {

        valorPosicaoArgola.textContent =
            `${
                inputPosicaoArgola.value
            }%`;


        solicitarAtualizacao();
    }
);


inputIdentificarAutor.addEventListener(
    "change",
    () => {

        inputNomeAutor.disabled =
            !inputIdentificarAutor.checked;


        solicitarAtualizacao();
    }
);


inputNomeAutor.addEventListener(
    "input",
    () => {

        inputNomeAutor.value =
            inputNomeAutor.value.replace(
                /[\r\n]+/g,
                " "
            );


        solicitarAtualizacao();
    }
);


inputPreenchimento.addEventListener(
    "change",
    solicitarAtualizacao
);


botaoGerar.addEventListener(
    "click",
    async () => {

        if (
            inputIdentificarAutor.checked &&
            !inputNomeAutor.value.trim()
        ) {

            definirMensagem(
                "Digite o nome do autor.",
                true
            );


            inputNomeAutor.focus();


            return;
        }


        botaoGerar.disabled =
            true;


        botaoGerar.textContent =
            "Gerando...";


        try {

            await gerarPreview(
                true
            );
        }

        finally {

            botaoGerar.disabled =
                false;


            botaoGerar.textContent =
                "Gerar";
        }
    }
);


botaoBaixar.addEventListener(
    "click",
    baixarSvg
);


// =====================================================
// INICIALIZAÇÃO
// =====================================================

function iniciarAplicacao() {

    inputNomeAutor.disabled =
        !inputIdentificarAutor.checked;


    valorTamanho.textContent =
        `${
            inputTamanho.value
        } mm`;


    valorBorda.textContent =
        `${
            Number(
                inputBorda.value
            ).toFixed(1)
        } mm`;


    valorPosicaoArgola.textContent =
        `${
            inputPosicaoArgola.value
        }%`;


    if (inputCardArgola) {

        inputCardArgola.checked =
            true;
    }


    atualizarInterfaceFormato();


    atualizarControlesArgola();


    inicializarPathKit()

        .catch(
            erro => {

                console.error(
                    erro
                );


                definirMensagem(
                    erro.message,
                    true
                );
            }
        );
}


iniciarAplicacao();
