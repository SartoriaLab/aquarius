const https = require("https");
const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "assets", "img", "instagram");
fs.mkdirSync(out, { recursive: true });

const PERMALINKS = [
  "https://www.instagram.com/aquarius.escolanatacao/reel/DY4WkYcuGSt/",
  "https://www.instagram.com/aquarius.escolanatacao/reel/DVjmCKqj6vA/",
  "https://www.instagram.com/aquarius.escolanatacao/reel/DTjCrs3jyZq/",
  "https://www.instagram.com/aquarius.escolanatacao/reel/DTIDgQEDui-/",
  "https://www.instagram.com/aquarius.escolanatacao/reel/DR4RiTijkaj/",
  "https://www.instagram.com/aquarius.escolanatacao/reel/DRKAEIEDkav/",
  "https://www.instagram.com/anaelisa.veiga/p/DRFUiGpDVgVbEiXmeQsGrRA9aSYOODAFeBUFXQ0/",
  "https://www.instagram.com/aquarius.escolanatacao/p/DQ4DVsKDhEa/",
  "https://www.instagram.com/odefensortaquaritinga/p/DQmHPWMDR3m/"
];

var UA = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";

function get(url, isBinary, redirects) {
  redirects = redirects || 0;
  return new Promise(function (resolve, reject) {
    var u = new URL(url);
    var req = https.get(
      { hostname: u.hostname, path: u.pathname + u.search, headers: { "User-Agent": UA, "Accept-Language": "pt-BR,pt;q=0.9", "Accept": "*/*" } },
      function (res) {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          if (redirects > 5) return reject(new Error("too many redirects"));
          res.resume();
          return resolve(get(new URL(res.headers.location, url).href, isBinary, redirects + 1));
        }
        if (res.statusCode !== 200) { res.resume(); return reject(new Error("HTTP " + res.statusCode + " for " + url)); }
        var chunks = [];
        res.on("data", function (c) { chunks.push(c); });
        res.on("end", function () { resolve(isBinary ? Buffer.concat(chunks) : Buffer.concat(chunks).toString("utf8")); });
      }
    );
    req.on("error", reject);
    req.setTimeout(20000, function () { req.destroy(new Error("timeout " + url)); });
  });
}

function decode(s) {
  return s.replace(/\\u0026/g, "&").replace(/&amp;/g, "&").replace(/\\\//g, "/");
}

function extractImg(html) {
  var m;
  // og:image (servido a crawlers)
  m = html.match(/property="og:image"\s+content="([^"]+)"/);
  if (m) return decode(m[1]);
  m = html.match(/content="([^"]+)"\s+property="og:image"/);
  if (m) return decode(m[1]);
  // fallback: qualquer scontent jpg
  m = html.match(/https:\/\/scontent[^"'\\ ]+\.jpg[^"'\\ ]*/);
  if (m) return decode(m[0]);
  return null;
}

// usa o permalink normalizado (/p/ ou /reel/) sem o nome de usuário
function postUrl(permalink) {
  var mt = permalink.match(/\/(p|reel|tv)\/([^/]+)/);
  if (!mt) return permalink;
  return "https://www.instagram.com/" + mt[1] + "/" + mt[2] + "/";
}

(async function () {
  var manifest = [];
  for (var i = 0; i < PERMALINKS.length; i++) {
    var link = PERMALINKS[i];
    var name = "post-" + (i + 1);
    try {
      var html = await get(postUrl(link), false);
      var imgUrl = extractImg(html);
      if (!imgUrl) { console.log(name + "  NO IMG FOUND  (" + link + ")"); manifest.push({ name: name, link: link, img: null }); continue; }
      var buf = await get(imgUrl, true);
      var file = name + ".webp";
      fs.writeFileSync(path.join(out, file), buf);
      console.log(name + "  OK  " + (buf.length / 1024).toFixed(0) + "KB");
      manifest.push({ name: name, link: link, img: "assets/img/instagram/" + file });
    } catch (e) {
      console.log(name + "  ERR  " + e.message);
      manifest.push({ name: name, link: link, img: null, error: e.message });
    }
  }
  fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log("\n--- files ---");
  fs.readdirSync(out).forEach(function (f) { console.log(f); });
})();
