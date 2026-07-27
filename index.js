// ═══════════════════════════════════════════════════════════════════════════
// PROXY DJEN — intermediário entre o Vercel e a API do CNJ
// Roda no Railway.app (servidor brasileiro) para contornar o bloqueio de IP
// ═══════════════════════════════════════════════════════════════════════════

const https = require("https");
const http = require("http");

const PORT = process.env.PORT || 3001;

// Chave secreta para proteger o proxy (só o Vercel conhece)
const SECRET = process.env.PROXY_SECRET || "";

const server = http.createServer((req, res) => {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-proxy-secret");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Rota de health check
  if (req.url === "/" || req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, msg: "Proxy DJEN ativo" }));
    return;
  }

  // Valida a chave secreta (proteção básica)
  const secret = req.headers["x-proxy-secret"];
  if (SECRET && secret !== SECRET) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ erro: "Não autorizado." }));
    return;
  }

  // Só aceita requisições para /djen/*
  if (!req.url.startsWith("/djen")) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ erro: "Rota não encontrada." }));
    return;
  }

  // Monta a URL real do CNJ
  const queryString = req.url.replace("/djen", "");
  const urlCNJ = `https://comunicaapi.pje.jus.br/api/v1/comunicacao${queryString}`;

  console.log(`[proxy] Repassando para: ${urlCNJ}`);

  // Repassa a requisição ao CNJ
  const opcoes = {
    method: "GET",
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 (compatible; AdvOrdo/1.0)",
    },
  };

  const requisicao = https.request(urlCNJ, opcoes, (respostaCNJ) => {
    console.log(`[proxy] CNJ respondeu: ${respostaCNJ.statusCode}`);

    res.writeHead(respostaCNJ.statusCode, {
      "Content-Type": respostaCNJ.headers["content-type"] || "application/json",
      "x-status-cnj": String(respostaCNJ.statusCode),
    });

    respostaCNJ.pipe(res);
  });

  requisicao.on("error", (err) => {
    console.error("[proxy] Erro:", err.message);
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ erro: "Falha ao conectar ao CNJ: " + err.message }));
  });

  requisicao.end();
});

server.listen(PORT, () => {
  console.log(`Proxy DJEN rodando na porta ${PORT}`);
});
