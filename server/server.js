require("dotenv").config();

const express = require("express");
const cors = require("cors");

const urlRoutes = require("./src/routes/urlRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", urlRoutes);

app.get("/", (req, res) => {
    res.json({
        projeto: "Guardalink API",
        status: "online"
    });
});


const PORT = process.env.PORT || 3000;

const servidor = app.listen(PORT, () => {
    console.log(
        `Guardalink API executando na porta ${PORT}`
    );
});

servidor.on("error", (erro) => {
    console.error("Erro ao iniciar o servidor:", erro);
});
