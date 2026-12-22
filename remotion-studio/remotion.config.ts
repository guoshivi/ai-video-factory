import fs from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

// Auto-detect locally installed Chrome/Chromium so renders launch instantly without downloading headless shell.
const CANDIDATE_BROWSERS = [
  process.env.REMOTION_CHROME_EXECUTABLE,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter((p): p is string => Boolean(p));

for (const candidate of CANDIDATE_BROWSERS) {
  if (fs.existsSync(candidate)) {
    Config.setBrowserExecutable(candidate);
    break;
  }
}
