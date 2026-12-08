# Guardalink

**Proteção contra links e sites maliciosos.**

O Guardalink é um projeto desenvolvido com o objetivo de identificar links potencialmente maliciosos e ajudar os usuários a navegar na internet com mais segurança.

A solução utiliza uma extensão para o Google Chrome, combinada com uma API própria e a base de inteligência de ameaças URLhaus, para analisar endereços e identificar possíveis riscos.

## 🎯 Objetivo do projeto

Desenvolver uma ferramenta acessível e intuitiva que auxilie na identificação de links suspeitos, reduzindo os riscos de acesso a páginas maliciosas e contribuindo para a segurança digital dos usuários.

## 🚀 Funcionalidades

- **Análise de URLs:** verifica características e estruturas dos endereços acessados.
- **Detecção de caracteres suspeitos:** identifica possíveis tentativas de falsificação de domínios por meio de caracteres semelhantes.
- **Verificação de domínios:** identifica características que podem indicar riscos.
- **Análise de reputação:** consulta a base URLhaus por meio da API do projeto.
- **Classificação de risco:** organiza os resultados em categorias de segurança.

### Classificação de risco

| Status | Significado |
|---|---|
| 🟢 Seguro | Nenhum indicador relevante de ameaça foi identificado. |
| 🟡 Suspeito | O endereço apresenta características que merecem atenção. |
| 🔴 Perigoso | Foi identificado um indicador de alto risco ou uma ameaça conhecida. |



## 🛠️ Tecnologias utilizadas

### Extensão
- HTML
- CSS
- JavaScript
- Chrome Extensions API (Manifest V3)

### API
- Node.js
- Express
- JavaScript
- URLhaus API

### Hospedagem
- GitHub Pages — publicação da página inicial.
- Render — hospedagem da API.

## 📂 Estrutura do projeto

```text
guardalink/
│
├── assets/
│
├── docs/
│
├── downloads/
│   └── guardalink-extension.zip
│
├── extension/
│   ├── background/
│   │   └── background.js
│   │
│   ├── content/
│   │   └── content.js
│   │
│   ├── modules/
│   │   ├── characterDetector.js
│   │   ├── domainChecker.js
│   │   ├── riskEvaluator.js
│   │   └── urlAnalyser.js
│   │
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.css
│   │   └── popup.js
│   │
│   └── manifest.json
│
├── pages/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   └── routes/
│   │
│   ├── server.js
│   └── package.json
│
├── index.html
├── README.md
├── render.yaml
└── .gitignore
```

## 📥 Instalação da extensão

Para instalar o Guardalink manualmente no Google Chrome:

1. Acesse a página oficial do projeto.
2. Clique em **Baixe a nossa extensão**.
3. Faça o download do arquivo ZIP.
4. Extraia o conteúdo do arquivo.
5. Abra o Google Chrome.
6. Acesse `chrome://extensions`.
7. Ative o **Modo do desenvolvedor**.
8. Clique em **Carregar sem compactação**.
9. Selecione a pasta extraída que contém o arquivo `manifest.json`.

Após a instalação, a extensão estará disponível no navegador.

## 🌐 API do projeto

O Guardalink possui uma API desenvolvida em Node.js e Express, responsável por intermediar as consultas à URLhaus.

**Endereço da API:**

https://guardalink-lscw.onrender.com

### Rota de análise

`POST /api/analisar`

Exemplo de requisição:

```json
{
  "url": "https://google.com"
}
```

A API recebe o endereço, consulta a URLhaus e retorna informações sobre a existência de registros de ameaças.

### Exemplo de resposta

```json
{
  "sucesso": true,
  "url": "https://google.com/",
  "fonte": "URLhaus",
  "encontrada": false,
  "status": "nao_encontrada",
  "mensagem": "URL não encontrada na base do URLhaus."
}
```

A chave de autenticação da URLhaus é armazenada como variável de ambiente no servidor, não sendo disponibilizada no código público.

## 🔐 Segurança

O projeto utiliza diferentes critérios para avaliar os endereços:

- Características suspeitas de caracteres e domínios.
- Análise da estrutura da URL.
- Avaliação de indicadores de risco.
- Consulta externa à base URLhaus.

A consulta externa complementa a análise local. Um endereço não encontrado na URLhaus não deve ser considerado automaticamente seguro.

## 🌍 Acesse o projeto

- **Site oficial:** https://guilhermess07.github.io/guardalink/
- **Repositório:** https://github.com/GuilhermeSS07/guardalink
- **Download da extensão:** https://guilhermess07.github.io/guardalink/downloads/guardalink-extension.zip
- **API:** https://guardalink-lscw.onrender.com

## 🎓 Sobre o projeto

O Guardalink foi desenvolvido como Projeto Integrador, com a finalidade de aplicar conhecimentos de desenvolvimento web, programação, integração de APIs e segurança da informação.

O projeto busca demonstrar como ferramentas de desenvolvimento podem contribuir para uma navegação mais consciente e segura na internet.

---

**Guardalink — Proteção contra sites maliciosos em tempo real.**