"use strict";

const status = document.getElementById("opening-status");
const retry = document.getElementById("opening-retry");
const dataFile = "assets/quiz-7487588b8d13dd25.bin";

retry.addEventListener("click", () => window.location.reload());
window.addEventListener("hashchange", () => window.location.reload());

function show(message, canRetry = false) {
  status.textContent = message;
  retry.hidden = !canRetry;
}

async function openQuiz() {
  const match = window.location.hash.match(/^#key=([A-Za-z0-9_-]{43})$/);
  if (!match) {
    show("请从原消息打开完整的刷题链接。");
    return;
  }
  if (!window.crypto?.subtle) {
    show("请用较新版本的 Safari 或 Edge 打开这个 HTTPS 链接。");
    return;
  }

  let bytes;
  try {
    const response = await fetch(dataFile);
    if (!response.ok) throw new Error("Download failed");
    bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes[0] !== 1 || bytes.length < 30) throw new Error("Invalid download");
  } catch {
    show("题库暂时没下载下来，请重试。", true);
    return;
  }

  let html;
  try {
    const raw = Uint8Array.from(atob(match[1].replace(/-/g, "+").replace(/_/g, "/") + "="), c => c.charCodeAt(0));
    const key = await window.crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    const plain = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes.subarray(1, 13) }, key, bytes.subarray(13)
    );
    html = new TextDecoder().decode(plain);
  } catch {
    show("这个链接无法解锁题库，请从原消息重新打开完整链接。");
    return;
  }

  document.open();
  document.write(html);
  document.close();
}

openQuiz();
