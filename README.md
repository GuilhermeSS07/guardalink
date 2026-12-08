# GuardaLink

Site institucional do projeto **GuardaLink**, solução de proteção contra links
suspeitos e tentativas de phishing.

## Estrutura do projeto

```
guardalink/
├── index.html                  # Landing page única: funcionalidades + sobre o projeto
├── pages/
│   ├── equipe.html             # Equipe, cronograma e documentação
│   ├── login.html              # Tela de login
│   └── cadastro.html           # Tela de cadastro
├── assets/
│   ├── css/
│   │   ├── style.css           # Estilos globais
│   │   ├── login.css
│   │   └── cadastro.css
│   ├── js/
│   │   └── script.js           # Interações da página inicial
│   └── images/
│       ├── logo/               # Logotipos
│       ├── equipe/             # Fotos da equipe
│       └── solucao.png
├── docs/
│   └── apresentacao-guardalink.pptx
├── .gitignore
└── README.md
```

## Como executar

Projeto estático (HTML, CSS e JS). Basta abrir o `index.html` no navegador
ou usar uma extensão como o *Live Server* do VS Code.

## Pendências

- Adicionar os arquivos da extensão (`manifest.json` etc.) e apontar o botão
  "Baixe a nossa extensão" do `index.html` para o download/instalação.
- `pages/perfil.html` é referenciado no `index.html`, mas ainda não existe.
- `assets/js/login.js` é referenciado em `pages/login.html`, mas ainda não existe
  (a página já carrega o SDK do Supabase).
