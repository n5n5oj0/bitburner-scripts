// noinspection JSUnusedGlobalSymbols
const FORMULAS = "Formulas.exe";

/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.clearLog();
    //ns.disableLog("ALL");
    /*if (!ns.fileExists(FORMULAS)) {
        ns.getServerSecurityLevel(ns.args[0])
        ns.getServerMinSecurityLevel(ns.args[0])

    }*/

    await ns.weaken(ns.args[0]);
}