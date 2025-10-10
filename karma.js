/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.tprint("Karma: "+ns.getPlayer().karma +"out of -54000");
    ns.tprint("% complete "+ns.getPlayer().karma/-54000)
}