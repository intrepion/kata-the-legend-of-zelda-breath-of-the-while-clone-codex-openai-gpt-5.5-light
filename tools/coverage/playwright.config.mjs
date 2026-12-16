import base from "../../playwright.config.ts";
export default {...base,use:{...base.use,launchOptions:{...base.use?.launchOptions,chromiumSandbox:process.env.COVERAGE_LOCAL_SANDBOX==="1"}},testDir:"../../tests/browser",testIgnore:"**/direct-file.spec.ts",workers:1,
  webServer:{...base.webServer,cwd:process.cwd(),reuseExistingServer:false,
    command:"npm run dev -- --config tools/coverage/vite.config.mjs --port 4173 --strictPort"}};
