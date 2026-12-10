import { spawn } from "node:child_process";

const STREAM_KEY = "6s6g-s2xm-92rs-j5zj-20uj";
const RTMP_URL = "rtmp://a.rtmp.youtube.com/live2";


const args = [
    "-hide_banner",
    "-loglevel", "warning",
    "-stream_loop", "-1",
    "-re",
    "-i", "videi.mp4",
    "-stream_loop", "-1",
    "-re",
    "-i", "audi.mp3",
    "-map", "0:v:0",
    "-map", "1:a:0",
    "-c:v", "libx264",
    "-preset", "veryfast",
    "-tune", "zerolatency",
    "-b:v", "6000k",
    "-maxrate", "6000k",
    "-bufsize", "12000k",
    "-pix_fmt", "yuv420p",
    "-r", "30",
    "-g", "60",
    "-sc_threshold", "0",
    "-c:a", "aac",
    "-b:a", "160k",
    "-ar", "44100",
    "-ac", "2",
    "-flvflags", "no_duration_filesize",
    "-f", "flv",
    `${RTMP_URL}/${STREAM_KEY}`
];


let process = null;
let stopping = false;

function start() {
    if (stopping) return;

    console.log("[LIVE] Connecting to YouTube...");

    process = spawn("ffmpeg", args, {
        stdio: ["ignore", "ignore", "pipe"]
    });

    process.stderr.on("data", data => {
        console.log(`[FFmpeg] ${data.toString().trim()}`);
    });

    process.once("error", error => {
        console.error("[ERROR]", error.message);
    });

    process.once("close", (code, signal) => {
        process = null;

        if (stopping) return;

        console.log(`[LIVE] Disconnected (${code}/${signal})`);
        console.log("[LIVE] Reconnecting in 5 seconds...");

        setTimeout(start, 5000);
    });
}

function shutdown() {
    if (stopping)
       return;

    stopping = true;

    if (process)
        process.kill("SIGTERM");
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

start();