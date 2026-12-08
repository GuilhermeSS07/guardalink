
/* =========================================
   GUARDALINK - BACKGROUND
========================================= */

// Carregamento dos módulos
importScripts("../modules/characterDetector.js");
importScripts("../modules/domainChecker.js");
importScripts("../modules/riskEvaluator.js");
importScripts("../modules/urlAnalyser.js");

// Endereço do servidor Guardalink
const API_URL = "https://guardalink-lscw.onrender.com/api/analisar";

// Analisa uma URL e reúne os resultados.
async function analisarURL(endereco, baseUrl) { 

    try {

        const url = new URL(endereco, baseUrl);

        // Verifica o protocolo.
        if (!["http:", "https:"].includes(url.protocol)) {
            return {
                status: "erro",
                erro: true,
                pontuacao: 0,
                motivos: ["Protocolo não suportado."]
            };
        }

        const dominio = url.hostname.toLowerCase();

        // Análise de caracteres
        const resultadoCaracteres =
            detectarCaracteresSuspeitos(endereco, baseUrl);

        // Análise da estrutura da URL
        const resultadoURL =
            analisarEstruturaURL(endereco, baseUrl);

        // Verificação de imitação de domínios
        const resultadoDominio =
            verificarDominio(endereco, baseUrl);

        // Indicadores adicionais
        let pontuacaoAdicional = 0;
        const motivosAdicionais = [];

        // Domínio muito extenso
        if (dominio.length > 45) {
            pontuacaoAdicional += 10;
            motivosAdicionais.push(
                "Domínio possui tamanho incomum."
            );
        }

        // Avaliação local do risco
        const resultadoFinal = avaliarRisco({
            resultadoCaracteres,
            resultadoDominio,
            resultadoURL,
            pontuacaoAdicional,
            motivosAdicionais
        });

        // Consulta externa ao URLhaus
        let resultadoExterno = {
            fonte: "URLhaus",
            consultada: false,
            encontrada: false,
            status: "indisponivel"
        };

        try {

            const resposta = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    url: url.href
                })
            });

            if (!resposta.ok) {
                throw new Error(
                    `Servidor respondeu com HTTP ${resposta.status}`
                );
            }

            const dados = await resposta.json();

            if (!dados.sucesso) {
                throw new Error(
                    dados.mensagem || "Consulta externa não concluída."
                );
            }

            resultadoExterno = {
                fonte: "URLhaus",
                consultada: true,
                encontrada: Boolean(dados.encontrada),
                status: dados.status || null,
                ameaca: dados.ameaca || null,
                tags: dados.tags || []
            };

            // Se o URLhaus encontrar a URL,
            // classifica o endereço como perigoso.
            if (resultadoExterno.encontrada) {

                resultadoFinal.status = "perigoso";
                resultadoFinal.pontuacao = 100;

                resultadoFinal.motivos = [
                    ...resultadoFinal.motivos,
                    "URL identificada na base de ameaças do URLhaus."
                ];

            }

        } catch (erroExterno) {

            console.warn(
                "Guardalink - Consulta ao URLhaus indisponível:",
                erroExterno
            );

            // A análise local continua funcionando.
        }

        return {
            url: url.href,
            dominio,
            ...resultadoFinal,
            urlhaus: resultadoExterno
        };

    } catch (erro) {

        console.error(
            "Guardalink - Erro na análise:",
            erro
        );

        return {
            status: "erro",
            erro: true,
            pontuacao: 0,
            motivos: [
                "Não foi possível analisar o endereço."
            ]
        };

    }
}

// Acompanha a navegação automaticamente.
chrome.webNavigation.onCommitted.addListener(async (detalhes) => {

    if (detalhes.frameId !== 0) return;

    const resultado = await analisarURL(detalhes.url);

    await chrome.storage.session.set({
        [`analise_${detalhes.tabId}`]: resultado
    });

    console.log("Guardalink - Análise:", resultado);

});

// Recebe solicitações dos outros scripts.
chrome.runtime.onMessage.addListener(
    (mensagem, remetente, responder) => {

        if (mensagem.tipo === "ANALISAR_URL") {

            analisarURL(
                mensagem.url,
                remetente.tab?.url
            ).then(responder);

            return true;
        }

        if (mensagem.tipo === "OBTER_ANALISE") {

            const tabId = remetente.tab?.id ?? mensagem.tabId;

            if (tabId === undefined) {
                responder(null);
                return;
            }  

            chrome.storage.session.get( 
                `analise_${tabId}`,
                (dados) => {

                    responder(
                        dados[`analise_${tabId}`] || null
                    );  

                }
            );   

            return true;
        }

    }
);
