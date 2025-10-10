// noinspection JSUnusedGlobalSymbols
const FORMULAS = "Formulas.exe";
/** @param {NS} ns */
export async function main(ns) {
    ns.clearLog();
    await ns.hack(ns.args[0]);
}