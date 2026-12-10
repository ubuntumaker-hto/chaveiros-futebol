# Gerador de Chaveiros de Futebol

Gerador web desenvolvido para criar arquivos SVG preparados para corte e gravação a laser a partir de logotipos de times de futebol.

O sistema permite gerar dois tipos de peça:

- **Chaveiro** — acompanha o contorno externo do escudo.
- **Card** — cria um cartão retangular padronizado com o logotipo centralizado.

O arquivo final utiliza cores padronizadas para facilitar a preparação na cortadora laser:

- **Vermelho** — corte.
- **Azul** — gravação.
- **Preto** — preenchimento opcional para gravação.

---

## 1. Escolha do logotipo

O gerador utiliza arquivos no formato **SVG**.

Você pode:

1. utilizar um arquivo SVG que já possua; ou
2. clicar em **Buscar logotipo** para acessar o site [football-logos.cc](https://football-logos.cc/) e procurar o escudo desejado.

Após obter o arquivo:

1. clique em **Selecionar SVG**;
2. escolha o arquivo do escudo;
3. aguarde o processamento;
4. confira o logotipo na área de visualização.

---

## 2. Escolha do formato

Na seção **Formato**, escolha entre:

### Chaveiro

A peça acompanha aproximadamente o contorno externo do escudo.

É possível ajustar:

- **Tamanho** — altura nominal do escudo;
- **Margem da base** — distância entre o desenho gravado e a linha externa de corte;
- **Furo da argola**;
- **Espessura da argola**;
- **Posição da argola**.

Valores padrão da argola:

- furo: **4,0 mm**;
- espessura: **1,25 mm**.

---

### Card

O logotipo é inserido dentro de um cartão com dimensões padronizadas.

Valores iniciais:

- largura: **38 mm**;
- altura: **50 mm**;
- raio dos cantos: **3 mm**;
- margem interna do logotipo: **4 mm**.

O tamanho do logotipo é ajustado automaticamente para caber no card.

No modo Card também é possível escolher se a peça terá argola.

#### Card com argola

Mantenha marcada a opção:

**Adicionar argola**

Nesse caso, os parâmetros de furo, espessura e posição ficam disponíveis.

#### Card sem argola

Desmarque:

**Adicionar argola**

O sistema gera somente o cartão, sem furo e sem argola.

Esse formato pode ser utilizado como pequena placa, identificação ou peça decorativa.

---

## 3. Ajuste da argola

Quando a argola estiver ativa, podem ser configurados:

### Furo

Define o diâmetro interno utilizado para passagem da argola metálica.

Valor padrão:

**4,0 mm**

### Espessura

Define a quantidade de material ao redor do furo.

Valor padrão:

**1,25 mm**

### Posição

Permite deslocar a argola horizontalmente ao longo da parte superior da peça.

No modo Card, a posição inicial é centralizada.

---

## 4. Identificação do autor

A identificação é opcional.

Para utilizá-la:

1. marque **Identificar autor**;
2. digite o nome no campo **Nome do autor**.

O nome será incluído em azul, aproximadamente **5 mm abaixo da peça**, para gravação.

Essa identificação fica fora da linha vermelha de corte da peça.

> Use um nome curto para facilitar a organização dos trabalhos durante a produção em turma.

---

## 5. Preenchimento preto

A opção **Preenchimento preto** adiciona áreas preenchidas ao arquivo de gravação.

Quando desmarcada, o gerador prioriza linhas e contornos em azul.

Quando marcada, áreas apropriadas do logotipo também podem ser exportadas em preto.

> A gravação de áreas preenchidas normalmente leva mais tempo do que a gravação somente de linhas.

---

## 6. Visualização

A área de visualização apresenta a peça sobre uma grade em milímetros.

As cores possuem a seguinte função:

| Cor | Função |
|---|---|
| Vermelho | Corte |
| Azul | Gravação |
| Preto | Preenchimento para gravação |

Também são exibidas as dimensões aproximadas finais da peça.

Antes de gerar o arquivo, verifique:

- se o escudo está bem centralizado;
- se a argola está em posição adequada;
- se o desenho não está excessivamente próximo da borda;
- se as dimensões são compatíveis com a peça desejada.

---

## 7. Gerar o arquivo

Depois de ajustar todos os parâmetros:

1. clique em **Gerar**;
2. confira novamente a visualização;
3. clique em **Baixar SVG**.

O arquivo SVG será salvo no computador e poderá ser aberto no software utilizado para preparação da cortadora laser.

---

## 8. Recomendações para corte a laser

Antes de enviar o arquivo para a máquina:

1. confirme as dimensões em milímetros;
2. confira se as linhas vermelhas estão configuradas como corte;
3. confira se as linhas azuis estão configuradas como gravação;
4. verifique se o preenchimento preto deve realmente ser gravado;
5. utilize os parâmetros de potência e velocidade adequados ao material;
6. faça um teste em uma pequena amostra quando utilizar um material novo.

Os parâmetros da máquina dependem do material, espessura, potência do laser e configuração do equipamento.

---

## 9. Arquivos SVG

O resultado depende da qualidade do SVG utilizado como entrada.

Prefira arquivos:

- vetoriais;
- com formas fechadas;
- sem efeitos complexos;
- sem máscaras ou filtros desnecessários;
- com bom contraste entre áreas do desenho.

O gerador também aceita SVGs **sem `viewBox`**. Nesses casos:

1. se o arquivo possuir `width` e `height`, essas dimensões são usadas para criar automaticamente um `viewBox` equivalente;
2. se também não houver `width` e `height` utilizáveis, o gerador aplica um viewport técnico temporário;
3. depois da leitura, a geometria real do escudo é medida e normalizada para o tamanho escolhido no gerador.

No modo Chaveiro, a altura nominal padrão continua sendo **30 mm**, independentemente da unidade ou do tamanho usado internamente pelo SVG original.

Logotipos excessivamente detalhados podem gerar gravações muito densas em peças pequenas.

Nesses casos, o formato **Card** normalmente produz um resultado mais previsível.

---

## 10. Fluxo recomendado para os estudantes

1. Escolher o time.
2. Obter o escudo em SVG.
3. Carregar o arquivo.
4. Escolher **Chaveiro** ou **Card**.
5. Ajustar dimensões.
6. Ajustar ou remover a argola.
7. Conferir a visualização.
8. Identificar o autor, quando solicitado.
9. Gerar o SVG.
10. Baixar o arquivo.
11. Conferir o arquivo antes do corte.
12. Enviar para produção conforme as orientações da aula.

---

## Tecnologias utilizadas

O gerador funciona diretamente no navegador e utiliza:

- HTML;
- CSS;
- JavaScript;
- SVG;
- [PathKit](https://github.com/google/skia/tree/main/modules/pathkit) para operações geométricas vetoriais.

Não é necessária instalação de software adicional para utilizar o gerador.

---

## Projeto

Desenvolvido no contexto das atividades do **NuRIA — Núcleo de Pesquisas em Robótica e IA**.# chaveiros-futebol


### Visualização de SVGs sem `viewBox`

A miniatura exibida no painel também recebe o `viewBox` calculado automaticamente. Isso evita que SVGs que possuem apenas `width` e `height` sejam mostrados parcialmente ou truncados no navegador.

Essa correção afeta somente a visualização do arquivo carregado; a geometria e as dimensões finais do chaveiro continuam seguindo os parâmetros definidos no gerador.

## Google Analytics 4

Consulte a [documentação central de monitoramento](https://github.com/ubuntumaker-hto/ubuntumaker-hto.github.io/blob/main/docs/MONITORAMENTO.md) para ver o inventário, o painel Data Studio e as pendências administrativas.

Versão configurada para produção: **22.1.0**.

A integração usa o ID de medição `G-M36REG812P` e Consent Mode básico. O aviso oferece **Aceitar** e **Recusar**. **Preferências de cookies**, ao final da página, permite alterar a decisão. A preferência e o prefixo de cookies são exclusivos desta ferramenta. A revogação bloqueia eventos futuros e remove os cookies de estatísticas da ferramenta.

A ferramenta usa `environment: "production"`. A tag só carrega com consentimento, a página oficial <https://ubuntumaker-hto.github.io/chaveiros-futebol/> (ou seu `index.html`) e ausência de parâmetros de consulta. Ambas as rotas usam a URL canônica e o título **Gerador de chaveiros de futebol - NuRIA**. Prévias e endereços locais ficam fora da coleta.

O módulo envia manualmente uma visualização da página com a URL canônica, sem incluir parâmetros de consulta, conteúdo inserido ou arquivos nessa visualização. O código desativa os sinais do Google e a personalização de anúncios.

A configuração efetiva da Medição otimizada ainda precisa ser conferida no fluxo web do GA4. A configuração esperada mantém a Medição otimizada, os sinais do Google, a personalização de anúncios, a coleta de dados fornecidos pelo usuário e as integrações publicitárias desativados.

Nos testes automatizados, sirva os arquivos pela interceptação de requisições do navegador. Para validar o consentimento no modo de produção simulado, intercepte a origem oficial, a tag e o endpoint do Google. Não envie eventos reais.
