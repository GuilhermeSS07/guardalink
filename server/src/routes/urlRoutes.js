
const express = require("express");

const {
    analisarURLExterna
} = require("../controllers/urlController");

const router = express.Router();

router.post("/analisar", analisarURLExterna);

module.exports = router;
