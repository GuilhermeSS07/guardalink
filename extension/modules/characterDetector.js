
/* =========================================
   GUARDALINK - CHARACTER DETECTOR
   Identifica caracteres visualmente semelhantes
========================================= */

// Caracteres gregos e cirílicos que podem
// ser confundidos visualmente com letras latinas.

const CARACTERES_SEMELHANTES = {
    // Gregos
    "Α": "A",
    "Β": "B",
    "Ε": "E",
    "Ζ": "Z",
    "Η": "H",
    "Ι": "I",
    "Κ": "K",
    "Μ": "M",
    "Ν": "N",
    "Ο": "O",
    "Ρ": "P",
    "Τ": "T",
    "Υ": "Y",
    "Χ": "X",
    "ο": "o",
    "ρ": "p",
    "ν": "v",
    "ι": "i",

    // Cirílicos
    "а": "a",
    "с": "c",
    "е": "e",
    "о": "o",
    "р": "p",
    "х": "x",
    "у": "y",
    "і": "i",
    "ј": "j",
    "к": "k",
    "м": "m",
    "т": "t",
    "в": "b",
    "н": "h"
};

// Identifica o domínio original informado na URL.
// Preserva caracteres Unicode antes da normalização.

function extrairDominioOriginal(endereco, baseUrl) {
    try {
        const texto = String(endereco).trim();

        const correspondencia = texto.match(
            /^(?:[a-z][a-z0-9+.-]*:\/\/)?([^/?#]*)/i
        );

        let autoridade = correspondencia?.[1] || "";

        // Se for uma URL relativa, utiliza o domínio da página.
        if (!autoridade || !texto.match(/^[a-z][a-z0-9+.-]*:\/\//i)) {
            return new URL(texto, baseUrl).hostname;
        }

        // Remove usuário e senha, caso existam.
        autoridade = autoridade.substring(
            autoridade.lastIndexOf("@") + 1
        );

        // Remove a porta.
        if (!autoridade.startsWith("[")) {
            autoridade = autoridade.split(":")[0];
        }

        return autoridade.toLowerCase();

    } catch (erro) {
        return "";
    }
}

// Identifica os alfabetos utilizados no domínio.

function identificarAlfabetos(texto) {
    const alfabetos = new Set();

    for (const caractere of texto) {

        if (/\p{Script=Latin}/u.test(caractere)) {
            alfabetos.add("Latino");
        }

        if (/\p{Script=Greek}/u.test(caractere)) {
            alfabetos.add("Grego");
        }

        if (/\p{Script=Cyrillic}/u.test(caractere)) {
            alfabetos.add("Cirílico");
        }

    }

    return [...alfabetos];
}

// Função principal do detector.

function detectarCaracteresSuspeitos(endereco, baseUrl) {

    const dominio = extrairDominioOriginal(endereco, baseUrl);

    let pontuacao = 0;
    const motivos = [];
    const caracteresEncontrados = [];

    if (!dominio) {
        return {
            suspeito: false,
            pontuacao: 0,
            motivos: ["Não foi possível analisar os caracteres."]
        };
    }

    const alfabetos = identificarAlfabetos(dominio);

    // 1. Detecta mistura de alfabetos.

    if (alfabetos.length > 1) {
        pontuacao += 35;

        motivos.push(
            "O domínio mistura diferentes sistemas de escrita."
        );
    }

    // 2. Detecta caracteres semelhantes a letras latinas.

    for (const caractere of dominio) {

        if (CARACTERES_SEMELHANTES[caractere]) {

            caracteresEncontrados.push({
                original: caractere,
                semelhante: CARACTERES_SEMELHANTES[caractere]
            });

        }

    }

    if (caracteresEncontrados.length > 0) {

        pontuacao += 35;

        motivos.push(
            "Foram encontrados caracteres visualmente semelhantes a letras latinas."
        );

    }

    // 3. Detecta caracteres Unicode não latinos.

    const possuiNaoLatino = /[^\p{Script=Latin}\p{Number}.-]/u.test(dominio);

    if (possuiNaoLatino && caracteresEncontrados.length === 0) {

        pontuacao += 10;

        motivos.push(
            "O domínio contém caracteres de outros sistemas de escrita."
        );

    }

    // 4. Identifica domínios Punycode.

    if (dominio.split(".").some(parte => parte.startsWith("xn--"))) {

        pontuacao += 10;

        motivos.push(
            "O domínio utiliza codificação Punycode."
        );

    }

    return {
        suspeito: pontuacao > 0,
        pontuacao,
        dominio,
        alfabetos,
        caracteresEncontrados,
        motivos
    };
}
