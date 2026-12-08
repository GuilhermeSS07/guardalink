// ==========================================
// GUARDALINK - CONTENT SCRIPT
// Identifica e analisa links das páginas
// ==========================================

// Guarda o alerta atualmente exibido.
let alertaAtual = null;
let nivelAlertaAtual = 0;

// Níveis de risco.
const niveisRisco = {
    suspeito: 1,
    perigoso: 2
};

// Solicita a análise ao Background.
function solicitarAnalise(endereco) {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage(
            {
                tipo: "ANALISAR_URL",
                url: endereco
            },
            resultado => {
                if (chrome.runtime.lastError || !resultado) {
                    resolve(null);
                    return;
                }

                resolve(resultado);
            }
        );
    });
}

// Cria ou atualiza o alerta visual.
function mostrarAlerta(resultado) {

    const nivel = niveisRisco[resultado.status] || 0;

    if (nivel === 0) return;

    // Não substitui um alerta perigoso por um suspeito.
    if (nivel < nivelAlertaAtual) return;

    nivelAlertaAtual = nivel;

    if (!alertaAtual) {

        alertaAtual = document.createElement("div");
        alertaAtual.id = "guardalink-alerta";

        alertaAtual.innerHTML = `
            <div class="guardalink-cabecalho">
                <h3 class="guardalink-titulo">Guardalink</h3>
                <span class="guardalink-status"></span>
            </div>

            <p class="guardalink-mensagem"></p>

            <div class="guardalink-detalhes"></div>

            <div class="guardalink-botoes">
                <button
                    class="guardalink-botao guardalink-ver-detalhes"
                    type="button">
                    Ver detalhes
                </button>

                <button
                    class="guardalink-botao guardalink-fechar"
                    type="button">
                    Fechar
                </button>
            </div>
        `;

        document.body.appendChild(alertaAtual);

        const botaoDetalhes = alertaAtual.querySelector(
            ".guardalink-ver-detalhes"
        );

        const botaoFechar = alertaAtual.querySelector(
            ".guardalink-fechar"
        );

        botaoDetalhes.addEventListener("click", () => {

            const detalhes = alertaAtual.querySelector(
                ".guardalink-detalhes"
            );

            detalhes.style.display =
                detalhes.style.display === "block"
                    ? "none"
                    : "block";

        });

        botaoFechar.addEventListener("click", () => {

            alertaAtual.remove();
            alertaAtual = null;
            nivelAlertaAtual = 0;

        });
    }

    // Atualiza o visual conforme o risco.
    alertaAtual.className = "";

    alertaAtual.classList.add(
        `guardalink-${resultado.status}`
    );

    const status = alertaAtual.querySelector(
        ".guardalink-status"
    );

    const mensagem = alertaAtual.querySelector(
        ".guardalink-mensagem"
    );

    const detalhes = alertaAtual.querySelector(
        ".guardalink-detalhes"
    );

    status.textContent =
        resultado.status === "perigoso"
            ? "PERIGOSO"
            : "SUSPEITO";

    mensagem.textContent =
        resultado.status === "perigoso"
            ? "O Guardalink identificou uma ameaça neste endereço."
            : "Este endereço apresenta características suspeitas.";

    // Exibe os motivos encontrados.
    const motivos = resultado.motivos || [];

    detalhes.textContent = [
        `Endereço: ${resultado.url || "Não informado"}`,
        `Pontuação: ${resultado.pontuacao ?? 0}/100`,
        `Fonte externa: ${resultado.urlhaus?.fonte || "Não consultada"}`,
        `Ameaça encontrada: ${resultado.urlhaus?.encontrada ? "Sim" : "Não"}`,
        `Tipo de ameaça: ${resultado.urlhaus?.ameaca || "Não identificado"}`,
        `Motivos: ${motivos.length ? motivos.join(" | ") : "Nenhum motivo adicional."}`
    ].join("\n");

}

// Analisa os links encontrados na página.
function analisarLinksDaPagina() {

    const links = document.querySelectorAll("a[href]");

    links.forEach(async link => {

        // Evita analisar o mesmo link repetidamente.
        if (link.dataset.guardalinkAnalisado) return;

        link.dataset.guardalinkAnalisado = "true";

        const endereco = link.href;

        // Ignora endereços que não sejam HTTP ou HTTPS.
        try {

            const urlVerificada = new URL(endereco);

            if (!["http:", "https:"].includes(urlVerificada.protocol)) {
                return;
            }

        } catch {
            return;
        }

        const resultado = await solicitarAnalise(endereco);

        if (!resultado) return;

        link.dataset.guardalinkRisco = resultado.status;

        // Registra o resultado para a proteção no clique.
        link.dataset.guardalinkPontuacao =
            String(resultado.pontuacao ?? 0);

        if (
            resultado.status === "suspeito" ||
            resultado.status === "perigoso"
        ) {

            link.title =
                "Guardalink: link " +
                (resultado.status === "perigoso"
                    ? "perigoso"
                    : "suspeito");

            mostrarAlerta(resultado);
        }

        console.log(
            "Guardalink - Link analisado:",
            endereco,
            resultado
        );

    });
}

// Exibe confirmação antes de acessar um link perigoso.
function mostrarConfirmacao(link) {

    // Evita criar várias confirmações simultâneas.
    if (document.getElementById("guardalink-confirmacao")) {
        return;
    }

    const endereco = link.href;

    const fundo = document.createElement("div");
    fundo.id = "guardalink-confirmacao";

    const caixa = document.createElement("div");
    caixa.className = "guardalink-confirmacao-caixa";

    const titulo = document.createElement("h2");
    titulo.textContent = "Atenção! Link perigoso";

    const mensagem = document.createElement("p");
    mensagem.textContent =
        "O Guardalink identificou este endereço como perigoso. " +
        "Acessá-lo pode colocar sua segurança em risco.";

    const enderecoTexto = document.createElement("p");
    enderecoTexto.className = "guardalink-endereco";
    enderecoTexto.textContent = endereco;

    const botoes = document.createElement("div");
    botoes.className = "guardalink-botoes";

    const voltar = document.createElement("button");
    voltar.className =
        "guardalink-botao guardalink-fechar";
    voltar.type = "button";
    voltar.textContent = "Voltar para segurança";

    const continuar = document.createElement("button");
    continuar.className =
        "guardalink-botao guardalink-continuar";
    continuar.type = "button";
    continuar.textContent = "Continuar mesmo assim";

    voltar.addEventListener("click", () => {
        fundo.remove();
    });

    continuar.addEventListener("click", () => {

        fundo.remove();

        // A navegação só acontece após confirmação explícita.
        if (link.target === "_blank") {
            window.open(endereco, "_blank", "noopener,noreferrer");
        } else {
            window.location.assign(endereco);
        }

    });

    botoes.append(voltar, continuar);

    caixa.append(
        titulo,
        mensagem,
        enderecoTexto,
        botoes
    );

    fundo.appendChild(caixa);
    document.body.appendChild(fundo);

}


// Intercepta cliques e aguarda a análise do Guardalink.
document.addEventListener("click", async evento => {

    if (
        evento.button !== 0 ||
        evento.ctrlKey ||
        evento.metaKey ||
        evento.shiftKey ||
        evento.altKey
    ) {
        return;
    }

    const link = evento.target.closest("a[href]");

    if (!link) return;

    if (link.hasAttribute("download")) return;

    // Evita navegação antes de concluir a análise.
    if (!link.dataset.guardalinkRisco) {
        evento.preventDefault();
        evento.stopImmediatePropagation();

        const resultado = await solicitarAnalise(link.href);

        if (!resultado) {
            console.warn("Guardalink: não foi possível analisar o link.");
            return;
        }

        link.dataset.guardalinkRisco = resultado.status;
        link.dataset.guardalinkPontuacao = resultado.pontuacao;

        if (
            resultado.status === "suspeito" ||
            resultado.status === "perigoso"
        ) {
            mostrarAlerta(resultado);
        }

        if (resultado.status === "perigoso") {
            mostrarConfirmacao(link);
            return;
        }

        // Se não for perigoso, libera a navegação.
        window.location.assign(link.href);
        return;
    }

    if (link.dataset.guardalinkRisco === "perigoso") {
        evento.preventDefault();
        evento.stopImmediatePropagation();

        mostrarConfirmacao(link);
    }

}, true); 


// Análise inicial.
analisarLinksDaPagina();

// Observa links adicionados dinamicamente.
const observador = new MutationObserver(() => {
    analisarLinksDaPagina();
});

observador.observe(document.body, {
    childList: true,
    subtree: true
});