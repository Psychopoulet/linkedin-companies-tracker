// deps

    // natives
    import { createRequire } from "node:module";
    import { join } from "node:path";

    // externals
    import { afterAll, beforeAll, mock } from "bun:test";

// module

if ("undefined" === typeof globalThis.before) {

    globalThis.before = beforeAll;

}

if ("undefined" === typeof globalThis.after) {

    globalThis.after = afterAll;

}

const require = createRequire(import.meta.url);
const scannerPath = join(import.meta.dirname, "..", "lib", "src", "content", "shared", "page-scanner.ts");
const realInit = require(scannerPath).initPageScanner;

// Le drapeau est global au processus de test. Seuls les scripts de page
// demandent cet échec : le test du scanner appelle la vraie fonction.
function _contentScriptRequestsFailure () {

    if (true !== globalThis.__lctScannerThrows) {

        return false;

    }

    const stack = new Error().stack ?? "";

    return stack.includes("linkedin-company.ts") || stack.includes("linkedin-jobs.ts");

}

mock.module(scannerPath, () => {

    return {
        initPageScanner (...args) {

            if (_contentScriptRequestsFailure()) {

                throw new Error("scanner failed");

            }

            return realInit(...args);

        }
    };

});
