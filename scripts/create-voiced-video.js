import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const outputs = path.join(root, "outputs");
await mkdir(outputs, { recursive: true });

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error("OPENAI_API_KEY is required to generate embedded voice.");
  process.exit(1);
}

const script = await readFile(path.join(outputs, "epfo-sugam-voiceover-script.txt"), "utf8");
const response = await fetch("https://api.openai.com/v1/audio/speech", {
  method: "POST",
  headers: {
    authorization: `Bearer ${apiKey}`,
    "content-type": "application/json"
  },
  body: JSON.stringify({
    model: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts",
    voice: process.env.OPENAI_TTS_VOICE || "alloy",
    input: script,
    format: "mp3"
  })
});

if (!response.ok) {
  const errorText = await response.text();
  console.error(`TTS failed: ${response.status} ${errorText}`);
  process.exit(1);
}

const audio = Buffer.from(await response.arrayBuffer());
const audioPath = path.join(outputs, "epfo-sugam-voiceover.mp3");
await writeFile(audioPath, audio);

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>EPFO Sugam Narrated Demo</title>
    <style>
      body { margin: 0; background: #102f2a; display: grid; place-items: center; min-height: 100vh; }
      video { width: min(1120px, 96vw); aspect-ratio: 16 / 9; background: #102f2a; }
    </style>
  </head>
  <body>
    <video controls autoplay src="./epfo-sugam-hackathon-captioned-video.webm"></video>
    <audio controls autoplay src="./epfo-sugam-voiceover.mp3"></audio>
  </body>
</html>`;

await writeFile(path.join(outputs, "epfo-sugam-narrated-demo.html"), html);
console.log(`Voiceover generated: ${audioPath}`);
console.log("Open outputs/epfo-sugam-narrated-demo.html to play video with embedded MP3 voice track beside it.");
