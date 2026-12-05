/**
 * Measures raw bytes sent and received on the TCP socket during a TLS 1.3 handshake per group,
 * three handshakes each.
 *
 * Usage: node pqbytes.mjs <host> [host ...]
 */
import net from "node:net";
import tls from "node:tls";
const one = (host, curve) => new Promise((res) => {
  const raw = net.connect(443, host, () => {
    const s = tls.connect({ socket: raw, servername: host, ecdhCurve: curve }, () => {
      res({ curve, out: raw.bytesWritten, in: raw.bytesRead });
      s.end();
    });
    s.on("error", (e) => res({ curve, err: e.code }));
  });
  raw.on("error", (e) => res({ curve, err: e.code }));
});
for (const h of process.argv.slice(2))
  for (const g of ["X25519", "P-256", "X25519MLKEM768"]) {
    const rs = [];
    for (let i = 0; i < 3; i++) rs.push(await one(h, g));
    console.log(h, JSON.stringify(rs));
  }
