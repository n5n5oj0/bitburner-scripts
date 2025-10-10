import {isNukable, netscan} from "./lib.js";
import {openPortsNuke} from "./lib.js";


// noinspection JSUnusedGlobalSymbols
/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    let servers = netscan(ns);
    let nukedServers = new Set();
    while (true) {
        servers = netscan(ns).filter(s => !nukedServers.has(s));
        for (let serverName of servers) {
            await openPortsNuke(ns, serverName);
            if(isNukable(ns, serverName)) {
                ns.print("opened ports and nuked: " + serverName);
                nukedServers.add(serverName);
            }
            await ns.sleep(100);
        }
        await ns.sleep(100);
    }

}