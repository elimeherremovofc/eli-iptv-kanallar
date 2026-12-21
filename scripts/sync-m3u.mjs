import fs from "node:fs";

const SOURCE_FILE = "sources.json";
const OUTPUT_FILE = "alitv.m3u";

const raw = fs.readFileSync(SOURCE_FILE, "utf8");
const data = JSON.parse(raw);

const defaultGroup = data.group || "Yoda";
const channels = Array.isArray(data.channels) ? data.channels : [];

function buildStreamUrl(baseUrl, token) {
  const cleanBase = String(baseUrl || "").trim().replace(/\?+$/, "");
  const cleanToken = String(token || "").trim().replace(/^[?&]+/, "");
  if (!cleanBase) return "";
  if (!cleanToken) return cleanBase;
  return cleanToken.startsWith("token=")
    ? `${cleanBase}?${cleanToken}`
    : `${cleanBase}?token=${cleanToken}`;
}

const lines = ["#EXTM3U"];

for (const ch of channels) {
  const url = buildStreamUrl(ch.baseUrl, ch.token);
  if (!url) continue;
  const group = ch.group || defaultGroup;
  const title = ch.name || ch.id || "Kanal";
  lines.push(`#EXTINF:-1 group-title="${group}",${title}`);
  lines.push("#EXTVLCOPT:http-referrer=https://yoda.az/");
  lines.push("#EXTVLCOPT:http-origin=https://yoda.az");
  lines.push(url);
}

const nextContent = lines.join("\n") + "\n";
const prevContent = fs.existsSync(OUTPUT_FILE)
  ? fs.readFileSync(OUTPUT_FILE, "utf8")
  : "";

if (nextContent !== prevContent) {
  fs.writeFileSync(OUTPUT_FILE, nextContent, "utf8");
  console.log("alitv.m3u yeniləndi.");
} else {
  console.log("Dəyişiklik yoxdur, alitv.m3u eyni qaldı.");
}
