
async function consultarURLhaus(endereco) {
    const chaveAPI = process.env.URLHAUS_AUTH_KEY;

    if (!chaveAPI) {
        throw new Error("Chave do URLhaus não configurada.");
    }

    const parametros = new URLSearchParams();
    parametros.append("url", endereco);

    const resposta = await fetch(
        "https://urlhaus-api.abuse.ch/v1/url/",
        {
            method: "POST",
            headers: {
                "Auth-Key": chaveAPI,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: parametros.toString()
        }
    );

    if (!resposta.ok) {
        const erro = await resposta.text();
        throw new Error(
            `Erro no URLhaus: ${resposta.status} - ${erro}`
        );
    }

    const dados = await resposta.json();

    if (dados.query_status === "no_results") {
        return {
            encontrada: false,
            status: "nao_encontrada",
            mensagem: "URL não encontrada na base do URLhaus."
        };
    }

    if (dados.query_status !== "ok") {
        throw new Error(
            `Consulta não concluída: ${dados.query_status}`
        );
    }

    return {
        encontrada: true,
        status: dados.url_status,
        ameaca: dados.threat,
        tags: dados.tags || [],
        dataAdicao: dados.date_added
    };
}

module.exports = { consultarURLhaus };
