// Waits until the frontend answers, then opens the landing page in the browser.
import { spawn } from "node:child_process";

const url = "http://localhost:3000/";
const giveUpAt = Date.now() + 90_000;

async function isReady() {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false; // the server has not started yet
  }
}

function openBrowser() {
  if (process.platform === "win32") {
    spawn("cmd", ["/c", "start", "", url]);
  } else if (process.platform === "darwin") {
    spawn("open", [url]);
  } else {
    spawn("xdg-open", [url]);
  }
}

while (!(await isReady())) {
  if (Date.now() > giveUpAt) {
    console.log(`The frontend did not answer in time. Open ${url} yourself.`);
    process.exit(1);
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}

openBrowser();
console.log(`Opened ${url}`);
