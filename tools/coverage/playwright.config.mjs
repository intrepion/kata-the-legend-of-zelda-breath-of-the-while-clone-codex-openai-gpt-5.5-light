import base from "../../playwright.config.ts";
export default {...base,testDir:"../../tests/browser",testIgnore:"**/direct-file.spec.ts",workers:1,
  webServer:{...base.webServer,cwd:process.cwd(),reuseExistingServer:false,
    command:"npm run dev -- --config tools/coverage/vite.config.mjs --port 4173 --strictPort"}};
