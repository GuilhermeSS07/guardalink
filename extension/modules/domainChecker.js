
// Marcas e domínios oficiais usados como referência.
const MARCAS_CONHECIDAS = [
    {
        nome: "Google",
        dominios: [
            "google.com",
            "google.com.br",
            "about.google",
            "blog.google"
        ]

    },
    {
        nome: "YouTube",
        dominios: [
            "youtube.com",
            "youtube.com.br",
            "youtu.be"
        ]
    },
    {
        nome: "Microsoft",
        dominios: [
            "microsoft.com",
            "microsoft.com.br",
            "office.com",
            "office365.com",
            "live.com",
            "outlook.com",
            "outlook.com.br",
            "windows.com",
            "xbox.com",
            "azure.com"
        ]
    },
    {
        nome: "Facebook",
        dominios: [
            "facebook.com",
            "fb.com",
            "fb.watch",
            "messenger.com"
        ]
    },
    {
        nome: "Instagram",
        dominios: [
            "instagram.com",
            "instagr.am"
        ]
    },
    {
        nome: "Amazon",
        dominios: [
            "amazon.com",
            "amazon.com.br",
            "amazon.co.uk",
            "amazon.de",
            "amazon.fr",
            "amazon.es",
            "amazon.it",
            "amazon.ca",
            "amazon.co.jp",
            "amzn.to"
        ]
    },
    {
        nome: "Apple",
        dominios: [
            "apple.com",
            "icloud.com",
            "apple.co"
        ]
    }
];

// Caracteres que podem imitar letras latinas.
const MAPA_CARACTERES = {
    "ο": "o", "о": "o",
    "α": "a", "а": "a",
    "ε": "e", "е": "e",
    "ρ": "p", "р": "p",
    "υ": "u", "у": "y",
    "ι": "i", "і": "i",
    "с": "c",
    "х": "x",
    "κ": "k",
    "м": "m",
    "т": "t",
    "ν": "v"
};

// Obtém o domínio escrito originalmente na URL.
function obterDominioOriginal(endereco, baseUrl) {
    try {
        const texto = String(endereco).trim();

        const correspondencia = texto.match(
            /^(?:[a-z][a-z0-9+.-]*:\/\/)?([^/?#]*)/i
        );

        let autoridade = correspondencia?.[1] || "";

        if (!autoridade) {
            return new URL(texto, baseUrl).hostname.toLowerCase();
        }

        autoridade = autoridade.substring(
            autoridade.lastIndexOf("@") + 1
        );

        if (autoridade.startsWith("[")) {
            return autoridade.toLowerCase();
        }

        return autoridade.split(":")[0].toLowerCase();

    } catch (erro) {
        return "";
    }
}

// Converte caracteres semelhantes para sua representação latina.
function gerarEsqueletoDominio(dominio) {
    let resultado = "";

    for (const caractere of dominio.toLowerCase()) {
        resultado += MAPA_CARACTERES[caractere] || caractere;
    }

    return resultado;
}

// Identifica o domínio registrável usando uma lista básica de sufixos.
function obterDominioRegistravel(hostname) {
    const partes = hostname.split(".");

    const sufixosCompostos = [
        "com.br", "net.br", "org.br",
        "gov.br", "edu.br",
        "co.uk", "org.uk", "com.au"
    ];

    if (partes.length < 2) return hostname;

    const doisUltimos = partes.slice(-2).join(".");

    if (sufixosCompostos.includes(doisUltimos)) {
        return partes.slice(-3).join(".");
    }

    return partes.slice(-2).join(".");
}

// Verifica se o domínio pertence a algum domínio oficial,
// permitindo automaticamente seus subdomínios.
function pertenceDominioOficial(dominio, dominiosOficiais) {
    return dominiosOficiais.some(dominioOficial => {
        return (
            dominio === dominioOficial ||
            dominio.endsWith("." + dominioOficial)
        );
    });
}

// Verifica se um domínio tenta imitar uma marca conhecida.
function verificarDominio(endereco, baseUrl) {
    const dominio = obterDominioOriginal(endereco, baseUrl);

    if (!dominio) {
        return {
            suspeito: false,
            pontuacao: 0,
            motivos: ["Não foi possível verificar o domínio."]
        };
    }

    const dominioNormalizado = gerarEsqueletoDominio(dominio);
    const dominioRegistravel = obterDominioRegistravel(dominio);
    const dominioRegistravelNormalizado =
        gerarEsqueletoDominio(dominioRegistravel);

    for (const marca of MARCAS_CONHECIDAS) {
        const dominiosOficiais = marca.dominios;

        // Não sinaliza domínios oficiais nem seus subdomínios.
        if (pertenceDominioOficial(dominio, dominiosOficiais)) {
            continue;
        }

        const dominioImitaMarca = dominiosOficiais.some(
            dominioOficial =>
                dominioNormalizado ===
                gerarEsqueletoDominio(dominioOficial)
                ||
                dominioRegistravelNormalizado ===
                gerarEsqueletoDominio(dominioOficial)
        );

        if (dominioImitaMarca) {
            return {
                suspeito: true,
                pontuacao: 50,
                marca: marca.nome,
                dominio,
                dominioRegistravel,
                motivos: [
                    `O domínio apresenta caracteres semelhantes aos de ${marca.nome}.`
                ]
            };
        }

        // Verifica se o nome da marca aparece em um domínio
        // ou subdomínio que não pertence à marca oficial.
        const partesDominio = dominio.split(".");
        const partesMarca = marca.nome.toLowerCase();

        const mencionaMarca = partesDominio.some(parte => {
            const palavras = parte.split(/[-_]/);
            return palavras.includes(partesMarca);
        });

        if (mencionaMarca) {
            return {
                suspeito: true,
                pontuacao: 35,
                marca: marca.nome,
                dominio,
                dominioRegistravel,
                motivos: [
                    `O endereço menciona ${marca.nome}, mas não utiliza um domínio oficial conhecido da marca.`
                ]
            };
        }
    }

    return {
        suspeito: false,
        pontuacao: 0,
        dominio,
        dominioRegistravel,
        motivos: []
    };
}
