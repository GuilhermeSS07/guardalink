
const { consultarURLhaus } = require("../config/urlhaus");

async function analisarURLExterna(req, res) {
    try {
        const { url } = req.body;

        if (!url || typeof url !== "string") {
            return res.status(400).json({
                erro: true,
                mensagem: "Informe uma URL válida."
            });
        }

        let endereco;

        try {
            endereco = new URL(url);

            if (!["http:", "https:"].includes(endereco.protocol)) {
                throw new Error("Protocolo inválido.");
            }
        } catch {
            return res.status(400).json({
                erro: true,
                mensagem: "O endereço informado é inválido."
            });
        }

        const resultado = await consultarURLhaus(endereco.href);

        return res.status(200).json({
            sucesso: true,
            url: endereco.href,
            fonte: "URLhaus",
            ...resultado
        });

    } catch (erro) {
        console.error("Erro na análise externa:", erro);

        return res.status(500).json({
            erro: true,
            mensagem: "Não foi possível consultar a base do URLhaus."
        });
    }
}

module.exports = { analisarURLExterna };
