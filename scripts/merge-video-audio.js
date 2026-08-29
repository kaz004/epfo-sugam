import { existsSync } from "node:fs";
import { mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const outputs = path.join(root, "outputs");
const videoPath = path.join(outputs, "epfo-sugam-hackathon-captioned-video.webm");
const audioPath = path.join(outputs, "elevenlabs-voiceover.mp3");
const finalPath = path.join(outputs, "epfo-sugam-final-narrated-video.webm");
const mergePagePath = path.join(outputs, "merge-video-audio-player.html");

await mkdir(outputs, { recursive: true });

if (!existsSync(videoPath)) {
  console.error(`Missing video: ${videoPath}`);
  process.exit(1);
}

if (!existsSync(audioPath)) {
  console.error(`Missing ElevenLabs audio: ${audioPath}`);
  console.error("Download the ElevenLabs MP3 and save it as outputs/elevenlabs-voiceover.mp3");
  process.exit(1);
}

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    const bundledPlaywright = path.join(
      process.env.USERPROFILE || "",
      ".cache",
      "codex-runtimes",
      "codex-primary-runtime",
      "dependencies",
      "node",
      "node_modules",
      "playwright",
      "index.mjs",
    );
    return await import(pathToFileURL(bundledPlaywright).href);
  }
}

const { chromium } = await loadPlaywright();
const videoData = pathToFileURL(videoPath).href;
const audioData = pathToFileURL(audioPath).href;

const html = `<!doctype html>
<html>
  <body style="margin:0;background:#102f2a">
    <video id="sourceVideo" src="${videoData}" muted playsinline></video>
    <audio id="sourceAudio" src="${audioData}"></audio>
    <canvas id="canvas" width="1280" height="720"></canvas>
    <script type="module">
      const video = document.querySelector("#sourceVideo");
      const audio = document.querySelector("#sourceAudio");
      const canvas = document.querySelector("#canvas");
      const ctx = canvas.getContext("2d");
      const ready = (el, event) => new Promise((resolve, reject) => {
        el.addEventListener(event, resolve, { once: true });
        el.addEventListener("error", reject, { once: true });
      });
      await Promise.all([ready(video, "loadedmetadata"), ready(audio, "loadedmetadata")]);
      const audioContext = new AudioContext();
      const destination = audioContext.createMediaStreamDestination();
      const source = audioContext.createMediaElementSource(audio);
      source.connect(destination);
      source.connect(audioContext.destination);
      const stream = canvas.captureStream(30);
      destination.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      const chunks = [];
      const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9,opus" });
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      window.done = new Promise((resolve) => {
        recorder.onstop = async () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          resolve(Array.from(new Uint8Array(await blob.arrayBuffer())));
        };
      });
      await audioContext.resume();
      video.currentTime = 0;
      audio.currentTime = 0;
      recorder.start();
      await Promise.all([video.play(), audio.play()]);
      function draw() {
        ctx.fillStyle = "#102f2a";
        ctx.fillRect(0, 0, 1280, 720);
        ctx.drawImage(video, 0, 0, 1280, 720);
        if (!video.ended && !audio.ended) requestAnimationFrame(draw);
        else recorder.stop();
      }
      draw();
    </script>
  </body>
</html>`;

await writeFile(mergePagePath, html);

const browser = await chromium.launch({
  headless: true,
  channel: "msedge",
  args: ["--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.setDefaultTimeout(180000);
await page.goto(pathToFileURL(mergePagePath).href);
await page.waitForFunction(() => window.done);
const bytes = await page.evaluate(async () => await window.done);
await browser.close();
await writeFile(finalPath, Buffer.from(bytes));
const info = await stat(finalPath);
console.log(`Created ${finalPath}`);
console.log(`Size: ${info.size} bytes`);
