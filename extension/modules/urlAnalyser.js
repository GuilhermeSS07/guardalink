
/* =========================================
   GUARDALINK - ANALISADOR DE URL
========================================= */

// Encurtadores de links conhecidos
const ENCURTADORES_CONHECIDOS = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "is.gd",
    "cutt.ly",
    "rebrand.ly",
    "shorturl.at",
    "ow.ly",
    "buff.ly"
];

// Analisa características estruturais da URL
function analisarEstruturaURL(endereco, baseUrl) {

    let pontuacao = 0;
    const motivos = [];

    try {

        const url = new URL(endereco, baseUrl);
        const dominio = url.hostname.toLowerCase();

        // 1. Verifica se o endereço utiliza um IP
        const possuiIP =
            /^(\d{1,3}\.){3}\d{1,3}$/.test(dominio) ||
            /^\[[0-9a-f:]+\]$/i.test(dominio);

        if (possuiIP) {
            pontuacao += 25;
            motivos.push(
                "O endereço utiliza um IP diretamente em vez de um domínio."
            );
        }

        // 2. Verifica o tamanho da URL
        if (url.href.length > 200) {
            pontuacao += 10;
            motivos.push(
                "A URL possui um comprimento incomum."
            );
        }

        // 3. Verifica a quantidade de subdomínios
        const quantidadeSubdominios =
            dominio.split(".").length - 2;

        if (quantidadeSubdominios > 2) {
            pontuacao += 10;
            motivos.push(
                "O endereço possui muitos subdomínios."
            );
        }

        // 4. Verifica se utiliza um encurtador conhecido
        if (ENCURTADORES_CONHECIDOS.includes(dominio)) {
            pontuacao += 15;
            motivos.push(
                "O endereço utiliza um serviço de encurtamento de links."
            );
        }

        // 5. Verifica quantidade excessiva de parâmetros
        const quantidadeParametros = [
            ...url.searchParams
        ].length;

        if (quantidadeParametros > 8) {
            pontuacao += 10;
            motivos.push(
                "A URL possui uma quantidade elevada de parâmetros."
            );
        }

        // 6. Verifica uso de credenciais na URL
        if (url.username || url.password) {
            pontuacao += 30;
            motivos.push(
                "O endereço contém credenciais embutidas."
            );
        }

        return {
            pontuacao,
            motivos, 
            possuiIP,
            quantidadeSubdominios,
            quantidadeParametros,
            utilizaEncurtador:
                ENCURTADORES_CONHECIDOS.includes(dominio)
        };

    } catch (erro) {

        return {
            pontuacao: 0,
            motivos: [
                "Não foi possível analisar a estrutura da URL."
            ],
            erro: true
        };

    }
}
