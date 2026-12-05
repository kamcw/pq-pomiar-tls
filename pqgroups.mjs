/**
 * Checks, per host, which single key-exchange groups the server accepts.
 *
 * Each group is offered alone in a separate TLS connection, so a successful handshake means
 * the server supports that group. Handshake byte counts are measured by pqbytes.mjs.
 *
 * Usage: node pqgroups.mjs <host> [host ...]
 */
import tls from "node:tls";
const GROUPS = ["X25519MLKEM768", "X25519", "P-256"];
const one = (host, curve) => new Promise((res) => {
  const t0 = performance.now();
  const s = tls.connect({ host, port: 443, servername: host, ecdhCurve: curve }, () => {
    res({ ok: true, ms: Math.round(performance.now() - t0) });
    s.end();
  });
  s.setTimeout(8000, () => { s.destroy(); res({ ok: false, err: "timeout" }); });
  s.on("error", (e) => res({ ok: false, err: e.code || e.message }));
});
for (const h of process.argv.slice(2)) {
  const r = { host: h };
  for (const g of GROUPS) r[g] = await one(h, g);
  console.log(JSON.stringify(r));
}
