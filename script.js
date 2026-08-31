// =====================================================
// Gerador de chaveiros de futebol - NuRIA
// Versão 6
//
// vermelho = corte
// azul     = gravação
// preto    = preenchimento opcional
//
// Autor:
// checkbox desmarcado por padrão;
// campo de nome desabilitado até ativação;
// nome 5 mm abaixo da linha inferior de corte.
//
// Argola padrão:
// furo 3,0 mm + borda radial 0,75 mm
// = 4,5 mm de diâmetro externo.
// =====================================================


// =====================================================
// DOM
// =====================================================

const inputArquivo =
    document.getElementById(
        "arquivoSvg"
    );


const nomeArquivo =
    document.getElementById(
        "nomeArquivo"
    );


const previewArquivo =
    document.getElementById(
        "previewArquivo"
    );


const inputTamanho =
    document.getElementById(
        "tamanhoEscudo"
    );


const valorTamanho =
    document.getElementById(
        "valorTamanhoEscudo"
    );


const inputBorda =
    document.getElementById(
        "borda"
    );


const valorBorda =
    document.getElementById(
        "valorBorda"
    );


const inputFuro =
    document.getElementById(
        "furo"
    );


const inputEspessuraArgola =
    document.getElementById(
        "espessuraArgola"
    );


const inputPosicaoArgola =
    document.getElementById(
        "posicaoArgola"
    );


const valorPosicaoArgola =
    document.getElementById(
        "valorPosicaoArgola"
    );


const inputPreenchimento =
    document.getElementById(
        "preenchimentoPreto"
    );


const inputIdentificarAutor =
    document.getElementById(
        "identificarAutor"
    );


const inputNomeAutor =
    document.getElementById(
        "nomeAutor"
    );


const botaoGerar =
    document.getElementById(
        "gerarChaveiro"
    );


const botaoBaixar =
    document.getElementById(
        "baixar"
    );


const mensagem =
    document.getElementById(
        "mensagem"
    );


const statusPathKit =
    document.getElementById(
        "statusPathKit"
    );


const dimensoesFinais =
    document.getElementById(
        "dimensoesFinais"
    );


const mesaMedicao =
    document.getElementById(
        "mesaMedicao"
    );


const reguaHorizontal =
    document.getElementById(
        "reguaHorizontal"
    );


const reguaVertical =
    document.getElementById(
        "reguaVertical"
    );


const areaMedicao =
    document.getElementById(
        "areaMedicao"
    );


const pecaPreview =
    document.getElementById(
        "pecaPreview"
    );


const medidasPreview =
    document.getElementById(
        "medidasPreview"
    );


// =====================================================
// CONFIGURAÇÕES
// =====================================================

const PATHKIT_CDN =
    "https://cdn.jsdelivr.net/npm/pathkit-wasm@1.0.0/bin/";


const PX_POR_MM =
    7;


const LARGURA_REGUA_VERTICAL =
    38;


const ALTURA_REGUA_HORIZONTAL =
    30;


const MARGEM_PRANCHETA_MM =
    6;


const ESPESSURA_CORTE_MM =
    0.15;


const ESPESSURA_GRAVACAO_MM =
    0.12;


const MARGEM_SVG_DOWNLOAD_MM =
    2;


// =====================================================
// AUTOR
// =====================================================

const TAMANHO_AUTOR_MM =
    2.82;


const TAMANHO_MIN_AUTOR_MM =
    1.8;


const DISTANCIA_AUTOR_CORTE_MM =
    5;


const MARGEM_AUTOR_LATERAL_MM =
    2;


// =====================================================
// ESTADO
// =====================================================

let PathKit =
    null;


let pathKitPromise =
    null;


let svgOriginalText =
    "";


let nomeBaseArquivo =
    "chaveiro_futebol";


let dadosSvg =
    null;


let svgGerado =
    "";


let frameAtualizacao =
    null;


let geracaoAtual =
    0;


// =====================================================
// UTILITÁRIOS
// =====================================================

function proximoFrame() {

    return new Promise(
        resolve =>
            requestAnimationFrame(
                resolve
            )
    );
}


function definirMensagem(
    texto,
    erro = false
) {

    mensagem.textContent =
        texto;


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


// =====================================================
// XML
// =====================================================

function escaparXml(
    texto
) {

    return String(
        texto || ""
    )

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&apos;"
        );
}


// =====================================================
// AUTOR
// =====================================================

function obterNomeAutor() {

    if (
        !inputIdentificarAutor ||
        !inputNomeAutor
    ) {

        return "";
    }


    if (
        !inputIdentificarAutor.checked
    ) {

        return "";
    }


    return inputNomeAutor.value

        .trim()

        .replace(
            /\s+/g,
            " "
        );
}


// =====================================================
// MEDIÇÃO DO TEXTO
// =====================================================

const canvasMedicaoTexto =
    document.createElement(
        "canvas"
    );


const contextoMedicaoTexto =
    canvasMedicaoTexto.getContext(
        "2d"
    );


function calcularFonteAutor(
    texto,
    larguraDisponivelMm
) {

    if (
        !texto ||
        larguraDisponivelMm <= 0
    ) {

        return TAMANHO_AUTOR_MM;
    }


    const fontePx =
        8 *
        96 /
        72;


    contextoMedicaoTexto.font =
        `${fontePx}px Arial, Helvetica, sans-serif`;


    const larguraPx =
        contextoMedicaoTexto
            .measureText(
                texto
            )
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


    const escala =
        larguraDisponivelMm /
        larguraMm;


    return Math.max(

        TAMANHO_MIN_AUTOR_MM,

        TAMANHO_AUTOR_MM *
        escala
    );
}


// =====================================================
// DADOS DO AUTOR
// =====================================================

function dadosAutor(
    bounds
) {

    const nome =
        obterNomeAutor();


    if (!nome) {

        return null;
    }


    const larguraDisponivel =
        Math.max(

            1,

            bounds.width -
            MARGEM_AUTOR_LATERAL_MM *
            2
        );


    const tamanhoFonte =
        calcularFonteAutor(
            nome,
            larguraDisponivel
        );


    const x =
        bounds.minX +
        bounds.width /
        2;


    const y =
        bounds.maxY +
        DISTANCIA_AUTOR_CORTE_MM;


    return {

        nome,

        x,

        y,

        tamanhoFonte
    };
}


// =====================================================
// MARKUP DO AUTOR
// =====================================================

function markupAutor(
    bounds
) {

    const dados =
        dadosAutor(
            bounds
        );


    if (!dados) {

        return "";
    }


    const nomeSeguro =
        escaparXml(
            dados.nome
        );


    return `
        <text
            id="autor"
            x="${dados.x}"
            y="${dados.y}"
            fill="#0000FF"
            stroke="none"
            font-family="Arial, Helvetica, sans-serif"
            font-size="${dados.tamanhoFonte}"
            font-weight="normal"
            text-anchor="middle"
            dominant-baseline="hanging"
        >${nomeSeguro}</text>
    `;
}


// =====================================================
// BOUNDS VISUAIS
// =====================================================

function boundsVisual(
    boundsCorte
) {

    const autor =
        dadosAutor(
            boundsCorte
        );


    if (!autor) {

        return {

            ...boundsCorte
        };
    }


    const maxY =
        autor.y +
        autor.tamanhoFonte +
        1;


    return {

        minX:
            boundsCorte.minX,

        minY:
            boundsCorte.minY,

        maxX:
            boundsCorte.maxX,

        maxY,

        width:
            boundsCorte.width,

        height:
            maxY -
            boundsCorte.minY
    };
}


// =====================================================
// COR
// =====================================================

function corNormalizada(
    valor
) {

    return (
        valor ||
        ""
    )

        .trim()

        .toLowerCase()

        .replace(
            /\s+/g,
            ""
        );
}


function corNenhuma(
    valor
) {

    const v =
        corNormalizada(
            valor
        );


    return (

        !v ||

        v === "none" ||

        v === "transparent" ||

        v ===
        "rgba(0,0,0,0)"
    );
}


function corBranca(
    valor
) {

    const v =
        corNormalizada(
            valor
        );


    return (

        v === "#fff" ||

        v === "#ffffff" ||

        v === "white" ||

        v ===
        "rgb(255,255,255)" ||

        v ===
        "rgba(255,255,255,1)"
    );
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
        (
            async () => {

                if (
                    typeof PathKitInit !==
                    "function"
                ) {

                    throw new Error(
                        "A biblioteca PathKit não foi carregada."
                    );
                }


                const kit =
                    await PathKitInit({

                        locateFile:
                            file =>
                                PATHKIT_CDN +
                                file
                    });


                if (!kit) {

                    throw new Error(
                        "O PathKit não pôde ser inicializado."
                    );
                }


                PathKit =
                    kit;


                atualizarStatusMotor(

                    "Motor vetorial pronto",

                    "ok"
                );


                return PathKit;
            }
        )();


    try {

        return await pathKitPromise;
    }

    catch (
        erro
    ) {

        pathKitPromise =
            null;


        atualizarStatusMotor(

            "Falha ao carregar o motor vetorial",

            "erro"
        );


        throw erro;
    }
}


// =====================================================
// SVG PRIMITIVE -> PATHKIT
// =====================================================

function numeroAtributo(
    elemento,
    nome,
    padrao = 0
) {

    const valor =
        parseFloat(
            elemento.getAttribute(
                nome
            )
        );


    return Number.isFinite(
        valor
    )
        ? valor
        : padrao;
}


function pontosSvg(
    valor
) {

    if (!valor) {

        return [];
    }


    const numeros =
        valor

            .trim()

            .split(
                /[\s,]+/
            )

            .map(
                Number
            )

            .filter(
                Number.isFinite
            );


    const resultado =
        [];


    for (
        let i = 0;
        i + 1 < numeros.length;
        i += 2
    ) {

        resultado.push({

            x:
                numeros[i],

            y:
                numeros[i + 1]
        });
    }


    return resultado;
}


function criarPathPorD(
    d
) {

    if (!d) {

        return null;
    }


    return PathKit.FromSVGString(
        d
    ) || null;
}


function criarPathElemento(
    elemento
) {

    const tag =
        elemento.tagName
            .toLowerCase();


    if (
        tag === "path"
    ) {

        return criarPathPorD(
            elemento.getAttribute(
                "d"
            )
        );
    }


    if (
        tag === "circle"
    ) {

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


        return criarPathPorD(
            `
            M ${cx - r} ${cy}
            A ${r} ${r} 0 1 0 ${cx + r} ${cy}
            A ${r} ${r} 0 1 0 ${cx - r} ${cy}
            Z
            `
        );
    }


    if (
        tag === "ellipse"
    ) {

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


        return criarPathPorD(
            `
            M ${cx - rx} ${cy}
            A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy}
            A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy}
            Z
            `
        );
    }


    if (
        tag === "rect"
    ) {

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


        return criarPathPorD(
            `
            M ${x} ${y}
            L ${x + w} ${y}
            L ${x + w} ${y + h}
            L ${x} ${y + h}
            Z
            `
        );
    }


    if (
        tag === "line"
    ) {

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


        return criarPathPorD(
            `
            M ${x1} ${y1}
            L ${x2} ${y2}
            `
        );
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


        if (
            !pontos.length
        ) {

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

            d +=
                " Z";
        }


        return criarPathPorD(
            d
        );
    }


    return null;
}


// =====================================================
// MATRIZ RELATIVA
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

            throw new Error();
        }


        const relativa =
            rootCTM

                .inverse()

                .multiply(
                    elementCTM
                );


        return [

            relativa.a,
            relativa.c,
            relativa.e,

            relativa.b,
            relativa.d,
            relativa.f,

            0,
            0,
            1
        ];
    }

    catch {

        return [

            1, 0, 0,

            0, 1, 0,

            0, 0, 1
        ];
    }
}


// =====================================================
// OPERAÇÕES PATHKIT
// =====================================================

function opNovo(
    a,
    b,
    operacao
) {

    if (
        typeof PathKit.MakeFromOp ===
        "function"
    ) {

        const resultado =
            PathKit.MakeFromOp(
                a,
                b,
                operacao
            );


        if (
            resultado
        ) {

            return resultado;
        }
    }


    const resultado =
        a.copy();


    const ok =
        resultado.op(
            b,
            operacao
        );


    if (
        ok === false
    ) {

        resultado.delete();


        throw new Error(
            "Falha numa operação geométrica."
        );
    }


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


function subtrairDoAcumulador(
    acumulado,
    geometria
) {

    if (!acumulado) {

        return null;
    }


    const novo =
        opNovo(

            acumulado,

            geometria,

            PathKit.PathOp.DIFFERENCE
        );


    acumulado.delete();


    return novo;
}


// =====================================================
// SVG -> PATHKIT
// =====================================================

function svgParaGeometriasPathKit(
    svgText
) {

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
        "1000px";


    suporte.style.height =
        "1000px";


    suporte.style.opacity =
        "0";


    suporte.style.pointerEvents =
        "none";


    suporte.innerHTML =
        svgText;


    document.body.appendChild(
        suporte
    );


    const root =
        suporte.querySelector(
            "svg"
        );


    if (!root) {

        suporte.remove();


        throw new Error(
            "SVG inválido."
        );
    }


    const viewBoxRaw =
        root.getAttribute(
            "viewBox"
        );


    if (!viewBoxRaw) {

        suporte.remove();


        throw new Error(
            "O SVG não possui viewBox."
        );
    }


    const viewBox =
        viewBoxRaw

            .trim()

            .split(
                /[\s,]+/
            )

            .map(
                Number
            );


    root.setAttribute(
        "width",
        `${viewBox[2]}px`
    );


    root.setAttribute(
        "height",
        `${viewBox[3]}px`
    );


    root.getBoundingClientRect();


    const elementos =
        Array.from(
            root.querySelectorAll(
                "path, circle, ellipse, rect, line, polygon, polyline"
            )
        );


    let completo =
        null;


    let preenchimentos =
        null;


    let tracos =
        null;


    function aplicarMascaraBranca(
        geometria
    ) {

        completo =
            subtrairDoAcumulador(
                completo,
                geometria
            );


        preenchimentos =
            subtrairDoAcumulador(
                preenchimentos,
                geometria
            );


        tracos =
            subtrairDoAcumulador(
                tracos,
                geometria
            );
    }


    try {

        for (
            const elemento
            of elementos
        ) {

            const estilo =
                getComputedStyle(
                    elemento
                );


            const fill =
                estilo.fill;


            const stroke =
                estilo.stroke;


            const temFill =
                !corNenhuma(
                    fill
                );


            const temStroke =
                !corNenhuma(
                    stroke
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


            const matriz =
                matrizRelativa(
                    root,
                    elemento
                );


            try {

                if (
                    temFill
                ) {

                    const preenchido =
                        base.copy();


                    preenchido.transform(
                        matriz
                    );


                    if (
                        corBranca(
                            fill
                        )
                    ) {

                        aplicarMascaraBranca(
                            preenchido
                        );
                    }

                    else {

                        preenchimentos =
                            unirNoAcumulador(
                                preenchimentos,
                                preenchido
                            );


                        completo =
                            unirNoAcumulador(
                                completo,
                                preenchido
                            );
                    }


                    preenchido.delete();
                }


                if (
                    temStroke
                ) {

                    const largura =
                        parseFloat(
                            estilo.strokeWidth
                        );


                    if (
                        Number.isFinite(
                            largura
                        ) &&
                        largura > 0
                    ) {

                        const contorno =
                            base.copy();


                        contorno.stroke({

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


                        contorno.transform(
                            matriz
                        );


                        if (
                            corBranca(
                                stroke
                            )
                        ) {

                            aplicarMascaraBranca(
                                contorno
                            );
                        }

                        else {

                            tracos =
                                unirNoAcumulador(
                                    tracos,
                                    contorno
                                );


                            completo =
                                unirNoAcumulador(
                                    completo,
                                    contorno
                                );
                        }


                        contorno.delete();
                    }
                }
            }

            finally {

                base.delete();
            }
        }


        if (!completo) {

            throw new Error(
                "Nenhuma geometria encontrada."
            );
        }


        completo.simplify();


        if (
            preenchimentos
        ) {

            preenchimentos.simplify();
        }


        if (
            tracos
        ) {

            tracos.simplify();
        }


        return {

            completo,

            preenchimentos,

            tracos
        };
    }

    finally {

        suporte.remove();
    }
}


// =====================================================
// PREPARAR DADOS
// =====================================================

function prepararDadosSvg(
    svgText
) {

    const geometrias =
        svgParaGeometriasPathKit(
            svgText
        );


    try {

        return {

            dCompleto:
                geometrias
                    .completo
                    .toSVGString(),

            dPreenchimentos:
                geometrias
                    .preenchimentos

                    ? geometrias
                        .preenchimentos
                        .toSVGString()

                    : "",

            dTracos:
                geometrias
                    .tracos

                    ? geometrias
                        .tracos
                        .toSVGString()

                    : ""
        };
    }

    finally {

        geometrias
            .completo
            .delete();


        if (
            geometrias.preenchimentos
        ) {

            geometrias
                .preenchimentos
                .delete();
        }


        if (
            geometrias.tracos
        ) {

            geometrias
                .tracos
                .delete();
        }
    }
}


// =====================================================
// ESCALA
// =====================================================

function criarEscudoEscalado(
    dados,
    alturaMm
) {

    const completo =
        PathKit.FromSVGString(
            dados.dCompleto
        );


    const preenchimentos =
        dados.dPreenchimentos

            ? PathKit.FromSVGString(
                dados.dPreenchimentos
            )

            : null;


    const tracos =
        dados.dTracos

            ? PathKit.FromSVGString(
                dados.dTracos
            )

            : null;


    const b =
        completo.computeTightBounds();


    const altura =
        b.fBottom -
        b.fTop;


    const escala =
        alturaMm /
        altura;


    const cx =
        (
            b.fLeft +
            b.fRight
        ) /
        2;


    const cy =
        (
            b.fTop +
            b.fBottom
        ) /
        2;


    const matriz = [

        escala,
        0,
        -cx * escala,

        0,
        escala,
        -cy * escala,

        0,
        0,
        1
    ];


    completo.transform(
        matriz
    );


    if (
        preenchimentos
    ) {

        preenchimentos.transform(
            matriz
        );
    }


    if (
        tracos
    ) {

        tracos.transform(
            matriz
        );
    }


    return {

        completo,

        preenchimentos,

        tracos
    };
}


// =====================================================
// EXPAND
// =====================================================

function expandirPath(
    original,
    distancia
) {

    const expandido =
        original.copy();


    expandido.stroke({

        width:
            distancia *
            2,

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


    const unido =
        opNovo(

            expandido,

            original,

            PathKit.PathOp.UNION
        );


    expandido.delete();


    unido.simplify();


    return unido;
}


// =====================================================
// REMOVE HOLES
// =====================================================

function separarContornos(
    cmds
) {

    const contornos =
        [];


    let atual =
        [];


    for (
        const cmd
        of cmds
    ) {

        if (
            cmd[0] ===
            PathKit.MOVE_VERB &&
            atual.length
        ) {

            contornos.push(
                atual
            );


            atual =
                [];
        }


        atual.push(
            cmd
        );


        if (
            cmd[0] ===
            PathKit.CLOSE_VERB
        ) {

            contornos.push(
                atual
            );


            atual =
                [];
        }
    }


    if (
        atual.length
    ) {

        contornos.push(
            atual
        );
    }


    return contornos;
}


function removerHoles(
    path
) {

    const contornos =
        separarContornos(
            path.toCmds()
        );


    let acumulado =
        null;


    for (
        const cmds
        of contornos
    ) {

        const contorno =
            PathKit.FromCmds(
                cmds
            );


        if (!contorno) {

            continue;
        }


        contorno.setFillType(
            PathKit.FillType.WINDING
        );


        acumulado =
            unirNoAcumulador(
                acumulado,
                contorno
            );


        contorno.delete();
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

    return PathKit.FromSVGString(
        `
        M ${cx - raio} ${cy}

        A ${raio} ${raio}
        0 1 0
        ${cx + raio} ${cy}

        A ${raio} ${raio}
        0 1 0
        ${cx - raio} ${cy}

        Z
        `
    );
}


// =====================================================
// ARGOLA
// =====================================================

const contextoHitTest =
    document
        .createElement(
            "canvas"
        )
        .getContext(
            "2d"
        );


function encontrarTopoNoX(
    path,
    x
) {

    const bounds =
        path.computeTightBounds();


    const path2D =
        path.toPath2D();


    const inicio =
        bounds.fTop -
        bounds.fBottom +
        bounds.fTop;


    const fim =
        bounds.fBottom;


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


    return bounds.fTop;
}


function encontrarTopoSuave(
    path,
    percentual
) {

    const bounds =
        path.computeTightBounds();


    const largura =
        bounds.fRight -
        bounds.fLeft;


    const x =
        bounds.fLeft +
        largura *
        percentual;


    let soma =
        0;


    let pesoTotal =
        0;


    for (
        let i = -4;
        i <= 4;
        i++
    ) {

        const dx =
            i *
            largura *
            0.006;


        const peso =
            1 -
            Math.abs(
                i
            ) /
            5;


        soma +=
            encontrarTopoNoX(
                path,
                x +
                dx
            ) *
            peso;


        pesoTotal +=
            peso;
    }


    return {

        x,

        y:
            soma /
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
        holeDiameter /
        2;


    const raioExterno =
        raioInterno +
        holeThickness;


    const sobreposicao =
        Math.max(
            0.6,
            holeThickness
        );


    const cx =
        ponto.x;


    const cy =
        ponto.y -
        raioExterno +
        sobreposicao;


    const externo =
        criarCirculo(
            cx,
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
            cx,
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

function boundsPath(
    path
) {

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
    usarPreto
) {

    const partes =
        [];


    if (
        dTracos
    ) {

        partes.push(
            `
            <path
                d="${dTracos}"
                fill="#0000FF"
                stroke="none"
                fill-rule="evenodd"
            />
            `
        );
    }


    if (
        dPreenchimentos
    ) {

        partes.push(
            `
            <path
                d="${dPreenchimentos}"

                fill="${
                    usarPreto
                        ? "#000000"
                        : "none"
                }"

                stroke="#0000FF"

                stroke-width="${ESPESSURA_GRAVACAO_MM}"

                stroke-linecap="round"

                stroke-linejoin="round"

                fill-rule="evenodd"
            />
            `
        );
    }


    return partes.join(
        "\n"
    );
}


// =====================================================
// RÉGUAS
// =====================================================

function gerarReguaHorizontal(
    larguraMm
) {

    reguaHorizontal.innerHTML =
        "";


    reguaHorizontal.style.width =
        `${
            larguraMm *
            PX_POR_MM
        }px`;


    for (
        let mm = 0;
        mm <= larguraMm;
        mm++
    ) {

        const marca =
            document.createElement(
                "div"
            );


        marca.className =
            "tick-horizontal";


        if (
            mm %
            10 ===
            0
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
            mm %
            5 ===
            0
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
    alturaMm
) {

    reguaVertical.innerHTML =
        "";


    reguaVertical.style.height =
        `${
            alturaMm *
            PX_POR_MM
        }px`;


    for (
        let mm = 0;
        mm <= alturaMm;
        mm++
    ) {

        const marca =
            document.createElement(
                "div"
            );


        marca.className =
            "tick-vertical";


        if (
            mm %
            10 ===
            0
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
            mm %
            5 ===
            0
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
    svgPreview,
    boundsCorte
) {

    const visual =
        boundsVisual(
            boundsCorte
        );


    const larguraPranchetaMm =
        Math.max(

            50,

            Math.ceil(
                (
                    visual.width +
                    MARGEM_PRANCHETA_MM *
                    2
                ) /
                10
            ) *
            10
        );


    const alturaPranchetaMm =
        Math.max(

            50,

            Math.ceil(
                (
                    visual.height +
                    MARGEM_PRANCHETA_MM *
                    2
                ) /
                10
            ) *
            10
        );


    const larguraPx =
        larguraPranchetaMm *
        PX_POR_MM;


    const alturaPx =
        alturaPranchetaMm *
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
        `${
            PX_POR_MM *
            5
        }px`
    );


    areaMedicao.style.setProperty(
        "--grid-10",
        `${
            PX_POR_MM *
            10
        }px`
    );


    const pecaWidthPx =
        visual.width *
        PX_POR_MM;


    const pecaHeightPx =
        visual.height *
        PX_POR_MM;


    pecaPreview.style.width =
        `${pecaWidthPx}px`;


    pecaPreview.style.height =
        `${pecaHeightPx}px`;


    pecaPreview.style.left =
        `${
            (
                larguraPx -
                pecaWidthPx
            ) /
            2
        }px`;


    pecaPreview.style.top =
        `${
            (
                alturaPx -
                pecaHeightPx
            ) /
            2
        }px`;


    pecaPreview.innerHTML =
        svgPreview;


    medidasPreview.textContent =
        `↔ ${
            boundsCorte.width
                .toFixed(
                    1
                )
        } mm   ↕ ${
            boundsCorte.height
                .toFixed(
                    1
                )
        } mm`;


    gerarReguaHorizontal(
        larguraPranchetaMm
    );


    gerarReguaVertical(
        alturaPranchetaMm
    );
}


// =====================================================
// GERAÇÃO
// =====================================================

async function gerarPreview(
    gerarSaidaFinal = false
) {

    if (
        !dadosSvg
    ) {

        return;
    }


    await inicializarPathKit();


    const minhaGeracao =
        ++geracaoAtual;


    const inicio =
        performance.now();


    let escudo =
        null;


    let expandido =
        null;


    let semHoles =
        null;


    let corte =
        null;


    try {

        const tamanho =
            Number(
                inputTamanho.value
            );


        const outline =
            Number(
                inputBorda.value
            );


        const holeDiameter =
            Number(
                inputFuro.value
            );


        const holeOutline =
            Number(
                inputEspessuraArgola.value
            );


        const percentual =
            Number(
                inputPosicaoArgola.value
            ) /
            100;


        escudo =
            criarEscudoEscalado(
                dadosSvg,
                tamanho
            );


        const dPreenchimentos =
            escudo.preenchimentos

                ? escudo
                    .preenchimentos
                    .toSVGString()

                : "";


        const dTracos =
            escudo.tracos

                ? escudo
                    .tracos
                    .toSVGString()

                : "";


        expandido =
            expandirPath(
                escudo.completo,
                outline
            );


        semHoles =
            removerHoles(
                expandido
            );


        corte =
            adicionarArgola(

                semHoles,

                holeDiameter,

                holeOutline,

                percentual
            );


        const dCorte =
            corte.toSVGString();


        const bounds =
            boundsPath(
                corte
            );


        dimensoesFinais.textContent =
            `Dimensões finais: ${
                bounds.width
                    .toFixed(
                        1
                    )
            } × ${
                bounds.height
                    .toFixed(
                        1
                    )
            } mm`;


        const usarPreto =
            gerarSaidaFinal &&
            inputPreenchimento.checked;


        const gravacao =
            markupGravacao(

                dPreenchimentos,

                dTracos,

                usarPreto
            );


        const autor =
            markupAutor(
                bounds
            );


        const visual =
            boundsVisual(
                bounds
            );


        const svgPreview =
            `
<svg
    xmlns="http://www.w3.org/2000/svg"

    viewBox="${visual.minX} ${visual.minY} ${visual.width} ${visual.height}"

    width="100%"

    height="100%"

    preserveAspectRatio="xMidYMid meet"
>

    <path
        d="${dCorte}"

        fill="none"

        stroke="#FF0000"

        stroke-width="${ESPESSURA_CORTE_MM}"

        stroke-linecap="round"

        stroke-linejoin="round"

        fill-rule="evenodd"
    />


    ${gravacao}


    ${autor}

</svg>
            `.trim();


        if (
            gerarSaidaFinal
        ) {

            const margem =
                MARGEM_SVG_DOWNLOAD_MM;


            const downloadMinX =
                visual.minX -
                margem;


            const downloadMinY =
                visual.minY -
                margem;


            const downloadWidth =
                visual.width +
                margem *
                2;


            const downloadHeight =
                visual.height +
                margem *
                2;


            svgGerado =
                `
<svg
    xmlns="http://www.w3.org/2000/svg"

    viewBox="${downloadMinX} ${downloadMinY} ${downloadWidth} ${downloadHeight}"

    width="${downloadWidth.toFixed(3)}mm"

    height="${downloadHeight.toFixed(3)}mm"

    preserveAspectRatio="xMinYMin meet"
>

    <!-- CORTE -->

    <path
        d="${dCorte}"

        fill="none"

        stroke="#FF0000"

        stroke-width="${ESPESSURA_CORTE_MM}"

        stroke-linecap="round"

        stroke-linejoin="round"

        fill-rule="evenodd"
    />


    <!-- GRAVAÇÃO -->

    ${gravacao}


    <!-- IDENTIFICAÇÃO -->

    ${autor}

</svg>
                `.trim();


            botaoBaixar.disabled =
                false;


            definirMensagem(
                `Chaveiro final gerado em ${
                    (
                        performance.now() -
                        inicio
                    ).toFixed(
                        0
                    )
                } ms.`
            );
        }

        else {

            svgGerado =
                "";


            botaoBaixar.disabled =
                true;


            definirMensagem(
                `Prévia atualizada em ${
                    (
                        performance.now() -
                        inicio
                    ).toFixed(
                        0
                    )
                } ms.`
            );
        }


        if (
            minhaGeracao !==
            geracaoAtual
        ) {

            return;
        }


        atualizarPrancheta(
            svgPreview,
            bounds
        );
    }

    catch (
        erro
    ) {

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

        if (
            corte
        ) {

            corte.delete();
        }


        if (
            semHoles
        ) {

            semHoles.delete();
        }


        if (
            expandido
        ) {

            expandido.delete();
        }


        if (
            escudo
        ) {

            if (
                escudo.completo
            ) {

                escudo
                    .completo
                    .delete();
            }


            if (
                escudo.preenchimentos
            ) {

                escudo
                    .preenchimentos
                    .delete();
            }


            if (
                escudo.tracos
            ) {

                escudo
                    .tracos
                    .delete();
            }
        }
    }
}


// =====================================================
// DOWNLOAD
// =====================================================

function baixarSvg() {

    if (
        !svgGerado
    ) {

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


    link.download =
        `${nomeBaseArquivo}_chaveiro.svg`;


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

    svgGerado =
        "";


    botaoBaixar.disabled =
        true;


    if (
        !dadosSvg
    ) {

        return;
    }


    if (
        frameAtualizacao !==
        null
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
// ARQUIVO
// =====================================================

async function carregarArquivo(
    arquivo
) {

    if (!arquivo) {

        return;
    }


    nomeArquivo.textContent =
        arquivo.name;


    nomeBaseArquivo =
        arquivo.name

            .replace(
                /\.svg$/i,
                ""
            )

            .replace(
                /[^a-zA-Z0-9_-]+/g,
                "_"
            )

            .toLowerCase();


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


    svg.removeAttribute(
        "width"
    );


    svg.removeAttribute(
        "height"
    );


    await inicializarPathKit();


    definirMensagem(
        "Convertendo SVG..."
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

        catch (
            erro
        ) {

            definirMensagem(
                erro.message,
                true
            );
        }
    }
);


inputTamanho.addEventListener(
    "input",
    () => {

        valorTamanho.textContent =
            `${
                Number(
                    inputTamanho.value
                ).toFixed(
                    0
                )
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
                ).toFixed(
                    1
                )
            } mm`;


        solicitarAtualizacao();
    }
);


inputFuro.addEventListener(
    "input",
    solicitarAtualizacao
);


inputEspessuraArgola.addEventListener(
    "input",
    solicitarAtualizacao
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
            inputPreenchimento.checked

                ? "Gerando preenchimento..."

                : "Gerando...";


        try {

            await gerarPreview(
                true
            );
        }

        finally {

            botaoGerar.disabled =
                false;


            botaoGerar.textContent =
                "Gerar Chaveiro";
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

async function iniciarAplicacao() {

    inputNomeAutor.disabled =
        !inputIdentificarAutor.checked;


    valorTamanho.textContent =
        `${
            Number(
                inputTamanho.value
            ).toFixed(
                0
            )
        } mm`;


    valorBorda.textContent =
        `${
            Number(
                inputBorda.value
            ).toFixed(
                1
            )
        } mm`;


    valorPosicaoArgola.textContent =
        `${
            inputPosicaoArgola.value
        }%`;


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
