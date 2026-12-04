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

mock.module(scannerPath, () => {

    return {
        initPageScanner (...args) {

            if (true === globalThis.__lctScannerThrows) {

                throw new Error("scanner failed");

            }

            return realInit(...args);

        }
    };

});
