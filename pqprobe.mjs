/**
 * Probes TLS servers: negotiated key-exchange group, protocol, leaf certificate key and the key
 * of the issuing (intermediate) certificate authority.
 *
 * Usage: node pqprobe.mjs <host> [host ...]
 */
import tls from "node:tls";
const hosts = process.argv.slice(2);
const probe = (host, curve) => new Promise((res) => {
  const t0 = performance.now();
  const s = tls.connect({ host, port: 443, servername: host, ecdhCurve: curve, ALPNProtocols: ["http/1.1"] }, () => {
    const c = s.getPeerCertificate(true);
    const eph = s.getEphemeralKeyInfo();
    res({ host, curve, ms: Math.round(performance.now() - t0), proto: s.getProtocol(), group: eph.name || eph.type, cipher: s.getCipher().name,
      leaf: c.asn1Curve ? `EC ${c.asn1Curve}` : `RSA ${c.bits}`, issuer: c.issuer?.O, ca: c.issuerCertificate?.asn1Curve ? `EC ${c.issuerCertificate.asn1Curve}` : `RSA ${c.issuerCertificate?.bits}` });
    s.end();
  });
  s.setTimeout(8000, () => { s.destroy(); res({ host, curve, err: "timeout" }); });
  s.on("error", (e) => res({ host, curve, err: e.message }));
});
for (const h of hosts) {
  console.log(JSON.stringify(await probe(h, "X25519MLKEM768:X25519:P-256")));
}
