// =====================================================
// Gerador de chaveiros de futebol - NuRIA
// Versão 8
//
// FORMATOS:
// - chaveiro pelo contorno
// - card retangular
//
// vermelho = corte
// azul     = gravação
// preto    = preenchimento opcional
//
// CARD:
// - argola opcional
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


const formatoChaveiro =
    document.getElementById(
        "formatoChaveiro"
    );

const formatoCard =
    document.getElementById(
        "formatoCard"
    );


const controlesChaveiro =
    document.getElementById(
        "controlesChaveiro"
    );

const controlesCard =
    document.getElementById(
        "controlesCard"
    );


const inputCardLargura =
    document.getElementById(
        "cardLargura"
    );

const inputCardAltura =
    document.getElementById(
        "cardAltura"
    );

const inputCardRaio =
    document.getElementById(
        "cardRaio"
    );

const inputCardMargem =
    document.getElementById(
        "cardMargem"
    );


/*
 * NOVO
 * Argola opcional no modo Card
 */

const inputCardArgola =
    document.getElementById(
        "cardArgola"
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
// HELPERS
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


function formatoAtual() {

    return formatoCard.checked
        ? "card"
        : "chaveiro";
}


function cardTemArgola() {

    if (
        formatoAtual() !==
        "card"
    ) {

        return true;
    }


    if (!inputCardArgola) {

        return true;
    }


    return inputCardArgola.checked;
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

    if (!texto) {

        return TAMANHO_AUTOR_MM;
    }


    contextoMedicaoTexto.font =
        "10.67px Arial";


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


    return Math.max(

        TAMANHO_MIN_AUTOR_MM,

        TAMANHO_AUTOR_MM *
        larguraDisponivelMm /
        larguraMm
    );
}


function dadosAutor(
    bounds
) {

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
                MARGEM_AUTOR_LATERAL_MM *
                2
            )
        );


    return {

        nome,

        x:
            bounds.minX +
            bounds.width /
            2,

        y:
            bounds.maxY +
            DISTANCIA_AUTOR_CORTE_MM,

        tamanhoFonte
    };
}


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
    `;
}


function boundsVisual(
    bounds
) {

    const autor =
        dadosAutor(
            bounds
        );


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

function corNormalizada(
    valor
) {

    return (
        valor || ""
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
        v === "rgba(0,0,0,0)"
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
        v === "rgb(255,255,255)" ||
        v === "rgba(255,255,255,1)"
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

    catch (
        erro
    ) {

        pathKitPromise =
            null;


        atualizarStatusMotor(
            "Falha no motor vetorial",
            "erro"
        );


        throw erro;
    }
}


// =====================================================
// SVG -> PATHKIT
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


    const pontos =
        [];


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


function criarPathPorD(
    d
) {

    if (!d) {

        return null;
    }


    return PathKit.FromSVGString(
        d
    );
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
            M ${cx-r} ${cy}
            A ${r} ${r} 0 1 0 ${cx+r} ${cy}
            A ${r} ${r} 0 1 0 ${cx-r} ${cy}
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
            M ${cx-rx} ${cy}
            A ${rx} ${ry} 0 1 0 ${cx+rx} ${cy}
            A ${rx} ${ry} 0 1 0 ${cx-rx} ${cy}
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
            L ${x+w} ${y}
            L ${x+w} ${y+h}
            L ${x} ${y+h}
            Z
            `
        );
    }


    if (
        tag === "line"
    ) {

        return criarPathPorD(
            `
            M ${
                numeroAtributo(
                    elemento,
                    "x1"
                )
            } ${
                numeroAtributo(
                    elemento,
                    "y1"
                )
            }

            L ${
                numeroAtributo(
                    elemento,
                    "x2"
                )
            } ${
                numeroAtributo(
                    elemento,
                    "y2"
                )
            }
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


        return criarPathPorD(
            d
        );
    }


    return null;
}


// =====================================================
// MATRIZES
// =====================================================

function matrizRelativa(
    root,
    elemento
) {

    try {

        const a =
            root
                .getCTM()
                .inverse()
                .multiply(
                    elemento.getCTM()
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
// LEITURA DO SVG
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

    suporte.style.opacity =
        "0";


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


    const viewBox =
        root
            .getAttribute(
                "viewBox"
            )
            ?.trim()
            .split(
                /[\s,]+/
            )
            .map(
                Number
            );


    if (
        !viewBox ||
        viewBox.length !== 4
    ) {

        suporte.remove();


        throw new Error(
            "SVG sem viewBox."
        );
    }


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
                "path,circle,ellipse,rect,line,polygon,polyline"
            )
        );


    let completo =
        null;

    let preenchimentos =
        null;

    let tracos =
        null;


    function mascaraBranca(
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


            if (temFill) {

                const p =
                    base.copy();


                p.transform(
                    matriz
                );


                if (
                    corBranca(
                        fill
                    )
                ) {

                    mascaraBranca(
                        p
                    );
                }

                else {

                    preenchimentos =
                        unirNoAcumulador(
                            preenchimentos,
                            p
                        );


                    completo =
                        unirNoAcumulador(
                            completo,
                            p
                        );
                }


                p.delete();
            }


            if (temStroke) {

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

                    const p =
                        base.copy();


                    p.stroke({

                        width:
                            largura,

                        join:
                            PathKit
                                .StrokeJoin
                                .ROUND,

                        cap:
                            PathKit
                                .StrokeCap
                                .ROUND
                    });


                    p.transform(
                        matriz
                    );


                    if (
                        corBranca(
                            stroke
                        )
                    ) {

                        mascaraBranca(
                            p
                        );
                    }

                    else {

                        tracos =
                            unirNoAcumulador(
                                tracos,
                                p
                            );


                        completo =
                            unirNoAcumulador(
                                completo,
                                p
                            );
                    }


                    p.delete();
                }
            }


            base.delete();
        }


        if (!completo) {

            throw new Error(
                "Nenhuma geometria encontrada."
            );
        }


        completo.simplify();


        if (preenchimentos) {

            preenchimentos.simplify();
        }


        if (tracos) {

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
                : ""
    };


    geo.completo.delete();


    if (geo.preenchimentos) {

        geo.preenchimentos.delete();
    }


    if (geo.tracos) {

        geo.tracos.delete();
    }


    return resultado;
}


// =====================================================
// TRANSFORMAÇÃO DE PATHS
// =====================================================

function pathsOriginais(
    dados
) {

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


    if (conjunto.preenchimentos) {

        conjunto.preenchimentos.transform(
            matriz
        );
    }


    if (conjunto.tracos) {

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
        ) /
        2;


    const cy =
        (
            b.fTop +
            b.fBottom
        ) /
        2;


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

function separarContornos(
    cmds
) {

    const resultado =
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

            resultado.push(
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

            resultado.push(
                atual
            );


            atual =
                [];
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


        p.setFillType(
            PathKit.FillType.WINDING
        );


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

    return PathKit.FromSVGString(
        `
        M ${cx-raio} ${cy}

        A ${raio} ${raio}
        0 1 0
        ${cx+raio} ${cy}

        A ${raio} ${raio}
        0 1 0
        ${cx-raio} ${cy}

        Z
        `
    );
}


// =====================================================
// CARD ARREDONDADO
// =====================================================

function criarCard(
    largura,
    altura,
    raio
) {

    const x =
        -largura /
        2;


    const y =
        -altura /
        2;


    const r =
        Math.max(

            0,

            Math.min(

                raio,

                largura /
                2,

                altura /
                2
            )
        );


    if (
        r === 0
    ) {

        return PathKit.FromSVGString(
            `
            M ${x} ${y}

            L ${x+largura} ${y}

            L ${x+largura} ${y+altura}

            L ${x} ${y+altura}

            Z
            `
        );
    }


    return PathKit.FromSVGString(
        `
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


    let total =
        0;


    let pesoTotal =
        0;


    for (
        let i = -4;
        i <= 4;
        i++
    ) {

        const peso =
            1 -
            Math.abs(i) /
            5;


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


        pesoTotal +=
            peso;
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
    preto
) {

    const partes =
        [];


    if (dTracos) {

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


    if (dPreenchimentos) {

        partes.push(
            `
            <path
                d="${dPreenchimentos}"

                fill="${
                    preto
                        ? "#000000"
                        : "none"
                }"

                stroke="#0000FF"

                stroke-width="${ESPESSURA_GRAVACAO_MM}"

                stroke-linejoin="round"

                stroke-linecap="round"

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
    largura
) {

    reguaHorizontal.innerHTML =
        "";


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

    reguaVertical.innerHTML =
        "";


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
                    MARGEM_PRANCHETA_MM *
                    2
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
                    MARGEM_PRANCHETA_MM *
                    2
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


    let escudo =
        null;


    let base =
        null;


    let expandido =
        null;


    let semHoles =
        null;


    let corte =
        null;


    const formato =
        formatoAtual();


    try {

        /*
         * =========================================
         * ESCUDO + BASE
         * =========================================
         */

        if (
            formato ===
            "chaveiro"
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


        /*
         * =========================================
         * ARGOLA
         * =========================================
         */

        if (
            formato === "card" &&
            !cardTemArgola()
        ) {

            /*
             * Card sem argola:
             * o corte é somente o cartão.
             */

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


        /*
         * =========================================
         * PATHS
         * =========================================
         */

        const dCorte =
            corte.toSVGString();


        const dFill =
            escudo.preenchimentos

                ? escudo
                    .preenchimentos
                    .toSVGString()

                : "";


        const dStroke =
            escudo.tracos

                ? escudo
                    .tracos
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


        const gravacao =
            markupGravacao(

                dFill,

                dStroke,

                final &&
                inputPreenchimento.checked
            );


        const autor =
            markupAutor(
                bounds
            );


        const visual =
            boundsVisual(
                bounds
            );


        /*
         * =========================================
         * PREVIEW
         * =========================================
         */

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

        stroke-linejoin="round"

        stroke-linecap="round"
    />


    ${gravacao}


    ${autor}

</svg>
            `.trim();


        /*
         * =========================================
         * DOWNLOAD
         * =========================================
         */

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
                m *
                2;


            const h =
                visual.height +
                m *
                2;


            svgGerado =
                `
<svg
    xmlns="http://www.w3.org/2000/svg"

    viewBox="${x} ${y} ${w} ${h}"

    width="${w.toFixed(3)}mm"

    height="${h.toFixed(3)}mm"

    preserveAspectRatio="xMinYMin meet"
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

    ${gravacao}


    <!-- AUTOR -->

    ${autor}

</svg>
                `.trim();


            botaoBaixar.disabled =
                false;


            if (
                formato === "card" &&
                !cardTemArgola()
            ) {

                definirMensagem(
                    "Card sem argola gerado."
                );
            }

            else {

                definirMensagem(
                    `${
                        formato === "card"
                            ? "Card com argola"
                            : "Chaveiro"
                    } gerado.`
                );
            }
        }

        else {

            svgGerado =
                "";


            botaoBaixar.disabled =
                true;


            if (
                formato === "card" &&
                !cardTemArgola()
            ) {

                definirMensagem(
                    "Prévia do card sem argola atualizada."
                );
            }

            else {

                definirMensagem(
                    formato === "card"
                        ? "Prévia do card atualizada."
                        : "Prévia do chaveiro atualizada."
                );
            }
        }


        if (
            id !==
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

        if (corte) {

            corte.delete();
        }


        if (
            formato ===
            "card"
        ) {

            if (base) {

                base.delete();
            }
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

                escudo.preenchimentos.delete();
            }


            if (
                escudo.tracos
            ) {

                escudo.tracos.delete();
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


    link.download =
        `${
            nomeBaseArquivo
        }_${
            formatoAtual()
        }.svg`;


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


    if (!dadosSvg) {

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
// INTERFACE DA ARGOLA
// =====================================================

function atualizarControlesArgola() {

    /*
     * Chaveiro:
     * argola sempre ativa.
     *
     * Card:
     * depende do checkbox.
     */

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
// TROCA DE FORMATO
// =====================================================

function atualizarInterfaceFormato() {

    const card =
        formatoAtual() ===
        "card";


    controlesCard.classList.toggle(
        "hidden",
        !card
    );


    controlesChaveiro.classList.toggle(
        "hidden",
        card
    );


    /*
     * Card começa com argola centralizada.
     */

    if (card) {

        inputPosicaoArgola.value =
            50;


        valorPosicaoArgola.textContent =
            "50%";
    }

    else {

        /*
         * Ao voltar para chaveiro,
         * retorna ao padrão original.
         */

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


    svg.setAttribute(
        "preserveAspectRatio",
        "xMidYMid meet"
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


/*
 * NOVO
 * Checkbox de argola no card
 */

if (
    inputCardArgola
) {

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
        true;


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


    /*
     * Card começa com argola ativa,
     * se o checkbox existir.
     */

    if (
        inputCardArgola
    ) {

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
