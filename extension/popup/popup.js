const siteElement = document.getElementById("site");

chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {

    if (tabs.length > 0) {

        const url = tabs[0].url;

        try {
            const dominio = new URL(url).hostname;

            siteElement.textContent = dominio;

        } catch {
            siteElement.textContent = "Página não identificada";
        }
    }
});


function alterarStatus(tipo) {

    const box = document.getElementById("status-box");
    const icon = document.getElementById("status-icon");
    const title = document.getElementById("status-title");
    const description = document.getElementById("status-description");

    box.classList.remove("seguro", "suspeito", "perigoso");

    if (tipo === "seguro") {

        box.classList.add("seguro");

        icon.textContent = "✓";

        title.textContent = "SITE SEGURO";

        description.textContent =
            "Nenhuma ameaça detectada.";

    }

    if (tipo === "suspeito") {

        box.classList.add("suspeito");

        icon.textContent = "!";

        title.textContent = "SITE SUSPEITO";

        description.textContent =
            "Este site apresenta comportamento suspeito.";

    }

    if (tipo === "perigoso") {

        box.classList.add("perigoso");

        icon.textContent = "×";

        title.textContent = "SITE PERIGOSO";

        description.textContent =
            "Possível tentativa de phishing detectada.";

    }
}