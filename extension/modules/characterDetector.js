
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

function decodificarPunycodeLabel(input) {

    const base = 36;
    const tmin = 1;
    const tmax = 26;
    const skew = 38;
    const damp = 700;
    const initialBias = 72;
    const initialN = 128;

    let n = initialN;
    let i = 0;
    let bias = initialBias;
    const output = [];

    const delimiter = input.lastIndexOf("-");

    if (delimiter !== -1) {
        for (const char of input.slice(0, delimiter)) {
            output.push(char.codePointAt(0));
        }
    }

    let index = delimiter === -1 ? 0 : delimiter + 1;

    function adapt(delta, numPoints, firstTime) {
        delta = firstTime
            ? Math.floor(delta / damp)
            : Math.floor(delta / 2);

        delta += Math.floor(delta / numPoints);

        let k = 0;

        while (delta > ((base - tmin) * tmax) / 2) {
            delta = Math.floor(delta / (base - tmin));
            k += base;
        }

        return k + Math.floor(
            ((base - tmin + 1) * delta) /
            (delta + skew)
        );
    }

    function digitValue(char) {
        const code = char.charCodeAt(0);

        if (code >= 48 && code <= 57) return code - 22;
        if (code >= 65 && code <= 90) return code - 65;
        if (code >= 97 && code <= 122) return code - 97;

        return base;
    }

    while (index < input.length) {

        const oldI = i;
        let weight = 1;

        for (let k = base; ; k += base) {

            if (index >= input.length) {
                throw new Error("Punycode inválido");
            }

            const digit = digitValue(input[index++]);

            if (digit >= base) {
                throw new Error("Punycode inválido");
            }

            i += digit * weight;

            const t = k <= bias
                ? tmin
                : k >= bias + tmax
                    ? tmax
                    : k - bias;

            if (digit < t) break;

            weight *= base - t;
        }

        const points = output.length + 1;

        bias = adapt(i - oldI, points, oldI === 0);

        n += Math.floor(i / points);
        i %= points;

        output.splice(i, 0, n);
        i++;
    }

    return String.fromCodePoint(...output);
}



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

    // Decodifica Punycode para Unicode.

    let dominioDecodificado = dominio;

    try {
        dominioDecodificado = dominio
            .split(".")
            .map(parte => {
                if (parte.toLowerCase().startsWith("xn--")) {
                    return decodificarPunycodeLabel(
                        parte.slice(4) 
                    );
                }

                return parte;
            })
            .join(".");
    } catch (erro) {
        console.error("Guardalink: erro ao decodificar Punycode:", erro);
    }


    const alfabetos = identificarAlfabetos(dominioDecodificado);

    // 1. Detecta mistura de alfabetos.
    if (alfabetos.length > 1) {
        pontuacao += 35;

        motivos.push(
            "O domínio mistura diferentes sistemas de escrita."
        );
    }

    // 2. Detecta caracteres semelhantes.
    for (const caractere of dominioDecodificado) {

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
    const possuiNaoLatino =
        /[^\p{Script=Latin}\p{Number}.-]/u.test(dominioDecodificado);

    if (possuiNaoLatino && caracteresEncontrados.length === 0) {
        pontuacao += 10;

        motivos.push(
            "O domínio contém caracteres de outros sistemas de escrita."
        );
    }

    // 4. Identifica Punycode.
    const possuiPunycode = dominio
        .split(".")
        .some(parte => parte.startsWith("xn--"));

    if (possuiPunycode) {
        pontuacao += 10;

        motivos.push(
            "O domínio utiliza codificação Punycode."
        );
    }

    return {
        suspeito: pontuacao > 0,
        pontuacao,
        dominio,
        dominioDecodificado,
        alfabetos,
        caracteresEncontrados,
        motivos
    };
}
