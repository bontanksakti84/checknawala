const express = require("express");
const dns = require("dns");

const app = express();
const port = 3000;

const resolvers = {
  telkomsel: "180.250.53.99",
  indosat: "202.152.254.1",
  xl: "112.215.200.254",
  smartfren: "202.169.47.126",
  nawala: "180.131.144.144"
};

function checkDomain(domain, resolver) {
  return new Promise((resolve) => {
    const resolverInstance = new dns.Resolver();
    resolverInstance.setServers([resolver]);

    resolverInstance.resolve4(domain, (err, addresses) => {
      if (err) {
        return resolve({
          blocked: true,
          reason: "NXDOMAIN or no response"
        });
      }

      // Deteksi blokir berbasis redirect
      const suspiciousRedirect =
        addresses.includes("36.86.63.185") || // Kominfo redirect
        addresses.includes("0.0.0.0");

      resolve({
        blocked: suspiciousRedirect,
        reason: suspiciousRedirect ? "Redirect / filtered DNS" : "Normal",
        ip: addresses
      });
    });
  });
}

app.get("/check", async (req, res) => {
  const domain = req.query.domain;
  if (!domain) return res.json({ error: "domain parameter is required" });

  let results = {};

  for (const [operator, resolver] of Object.entries(resolvers)) {
    results[operator] = await checkDomain(domain, resolver);
  }

  res.json({
    domain,
    results
  });
});

app.listen(port, () =>
  console.log(`DNS Checker API running at http://localhost:${port}`)
);
