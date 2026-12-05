import base from "../../vitest.config.ts";
import {instrumentAuthored} from "./instrument.mjs";
export default {...base,plugins:[instrumentAuthored()],
  test:{...base.test,setupFiles:["./tools/coverage/unit-snapshot.mjs"]}};
