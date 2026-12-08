
/* =========================================
   GUARDALINK - AVALIADOR DE RISCO
========================================= */

// Combina os resultados dos diferentes detectores.
function avaliarRisco({
    resultadoCaracteres = {},
    resultadoDominio = {},
    resultadoURL = {},
    pontuacaoAdicional = 0,
    motivosAdicionais = []
}) {

    let pontuacao = 0;
    const motivos = [];

    // Resultado da análise de caracteres.
    pontuacao += resultadoCaracteres.pontuacao || 0;

    if (resultadoCaracteres.motivos) {
        motivos.push(...resultadoCaracteres.motivos);
    }

    // Resultado da verificação de domínios.
    pontuacao += resultadoDominio.pontuacao || 0;

    if (resultadoDominio.motivos) {
        motivos.push(...resultadoDominio.motivos);
    }

    pontuacao += resultadoURL.pontuacao || 0;

    if (resultadoURL.motivos) {
        motivos.push(...resultadoURL.motivos);
    }

    // Outros indicadores identificados pelo background.
    pontuacao += pontuacaoAdicional;
    motivos.push(...motivosAdicionais);

    // Limita a pontuação entre 0 e 100.
    pontuacao = Math.min(100, Math.max(0, pontuacao));

    // Remove motivos repetidos.
    const motivosUnicos = [...new Set(motivos)];

    // Classificação do risco.
     let status;

    if (pontuacao >= 70) {
    status = "perigoso";
    } else if (pontuacao >= 15) {  
    status = "suspeito"; 
    } else {
    status = "seguro";
    }

    return {
        status,
        pontuacao,
        motivos: motivosUnicos,

        marcaDetectada: resultadoDominio.marca || null,

        dominioRegistravel:
            resultadoDominio.dominioRegistravel || null,

        caracteres:
            resultadoCaracteres.caracteresEncontrados || [],

        alfabetos:
            resultadoCaracteres.alfabetos || []
    };
}
