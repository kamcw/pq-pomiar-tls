# Pomiar TLS: hybrydowa wymiana kluczy i certyfikaty P-256

Skrypty użyte w filmie „Czy AI złamało szyfrowanie?” (kanał beziworld.eu, grudzień 2026). Sprawdzają, czy strona przyjmuje hybrydową, postkwantową wymianę kluczy X25519MLKEM768, ile bajtów kosztuje uścisk dłoni i jakiego klucza używa urząd certyfikacji, który podpisał certyfikat strony.

## Wymagania

Node.js z OpenSSL 3.5 lub nowszym (obsługa grupy `X25519MLKEM768`). Pomiar w filmie: Node.js 25.0.0, OpenSSL 3.5.4, Windows 11. Sprawdzenie wersji:

```
node -p "process.versions.openssl"
```

Bez zależności, bez `npm install`.

## Użycie

```
node pqgroups.mjs twojastrona.pl
node pqbytes.mjs twojastrona.pl
node pqprobe.mjs twojastrona.pl
```

Każdy skrypt przyjmuje dowolną liczbę domen i wypisuje jedną linię JSON na domenę. Całą listę z filmu można sprawdzić tak (bash):

```
node pqgroups.mjs $(cat hosts.txt)
```

| Skrypt | Co mierzy |
|---|---|
| `pqgroups.mjs` | osobne połączenie dla każdej grupy (`X25519MLKEM768`, `X25519`, `P-256`); `ok: true` znaczy, że serwer ją przyjął |
| `pqbytes.mjs` | bajty wysłane i odebrane na gnieździe TCP podczas uścisku dłoni TLS 1.3, po 3 próby na grupę |
| `pqprobe.mjs` | połączenie jak w przeglądarce (najpierw hybryda), wynegocjowana grupa, klucz certyfikatu strony (`leaf`) i klucz urzędu pośredniego (`ca`) |

Jak czytać `pqprobe.mjs`: gdy wynegocjowana jest hybryda, Node.js nie podaje nazwy grupy i pole `group` jest puste. Gdy serwer hybrydy nie przyjmuje, `group` pokazuje grupę wybraną zamiast niej. `prime256v1` to inna nazwa krzywej P-256, a `secp384r1` to P-384.

## Wyniki z 5.12.2026

Surowe dane: `wyniki/2026-12-05/`. Z pliku `pq-groups.jsonl` usunięto pola `out` i `in` z wcześniejszej wersji `pqgroups.mjs`. Były zawsze równe 0, bo liczyły bajty na warstwie TLS po uścisku dłoni. Bajty uścisku dłoni mierzy `pqbytes.mjs`.

- Hybrydę X25519MLKEM768 przyjęło 13 z 22 stron: google.com, youtube.com, cloudflare.com, allegro.pl, onet.pl, wp.pl, ing.pl, x.com, facebook.com, chatgpt.com, claude.ai, microsoft.com, apple.com.
- Nie przyjęło jej 9: pl.wikipedia.org, github.com, amazon.com, interia.pl, pkobp.pl, mbank.pl, santander.pl, gov.pl, zus.pl.
- Uścisk dłoni z google.com: X25519 to 353 B wysłane i 3854 B odebrane, a hybryda 1529 B wysłane i 4942 B odebrane. Różnica +1176 B i +1088 B odpowiada kluczowi ML-KEM-768 (1184 B) i szyfrogramowi (1088 B).
- U 6 z 22 stron urząd pośredni ma klucz P-256: google.com, youtube.com, cloudflare.com, chatgpt.com, github.com, apple.com. Według zapowiedzi Google od 15.03.2027 Chrome ma przestać ufać urzędom z takim kluczem.

## Ograniczenia

- Wynik zależy od serwera, na który trafi połączenie (CDN, region), i może się zmieniać z dnia na dzień.
- Sprawdzany jest tylko urząd pośredni wysłany przez serwer, nie urząd główny (korzeń).
- Skrypty nie sprawdzają zgodności przeglądarek ani konfiguracji poczty, VPN czy SSH.

## Licencja

MIT, zob. `LICENSE`.
