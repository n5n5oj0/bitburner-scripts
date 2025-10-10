/** @param {import(".").NS} ns */
export async function main(ns) {
    while(true){
        ns.singularity.connect("joesguns");
        await ns.singularity.manualHack();
        await ns.sleep(100);
    }

}