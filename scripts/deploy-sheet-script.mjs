// Pushes google/Code.gs to the Sheet's Apps Script and updates the EXISTING web app deployment,
// so the /exec URL the site uses stays the same. Run: npm run sheet:deploy
// Needs: clasp logged in to a Google account that can edit the Sheet (npx @google/clasp@2.4.2 login),
// and GOOGLE_SCRIPT_URL in .env.local (the deployment ID is read from it, never stored in this public repo).
import { execSync } from "node:child_process";
import fs from "node:fs";

const env = fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8") : "";
const url = env.match(/^GOOGLE_SCRIPT_URL=["']?([^"'\r\n]+)/m)?.[1];
const id = url?.match(/\/macros\/s\/([^/]+)\/exec/)?.[1];
if (!id) {
  console.error("GOOGLE_SCRIPT_URL is missing from .env.local (Apps Script > Deploy > Manage deployments > Web app URL).");
  process.exit(1);
}

const clasp = "npx -y @google/clasp@2.4.2";
const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run(`${clasp} push --force`);
run(`${clasp} deploy --deploymentId ${id} --description "${process.argv[2] || "Update from google/Code.gs"}"`);
console.log("Done. The site uses the new script right away (same URL, no Vercel redeploy needed).");
