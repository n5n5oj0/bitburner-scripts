// noinspection JSUnusedGlobalSymbols
//ns.disableLog("ALL");
const FORMULAS = "Formulas.exe";
/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.clearLog();
   // ns.ui.openTail();
    /*if (!ns.fileExists(FORMULAS)) {
        ns.getServerSecurityLevel(ns.args[0])
        ns.getServerMinSecurityLevel(ns.args[0])

    }*/
    await ns.grow(ns.args[0]);

}