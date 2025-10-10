import {netscan} from "./lib.js";

/** @param {NS} ns */
export async function main(ns) {
    const hackRatio = 0.25; //But if you push hackRatio > ~0.96, then growRatio < 0
    const weakRatio = (1 - 1.04 * hackRatio) / 1.08;
    const growRatio = 0.04 * hackRatio + 0.08 * weakRatio;
    const sum = Math.round(hackRatio + weakRatio + growRatio);
    if (sum < 1) {
        ns.exit();
    }
    if (sum > 1) {
        ns.exit();
    }
    let servers = netscan(ns);
    servers.shift();
    let ramPerThreadHack = ns.getScriptRam("hack.js");
    let ramPerThreadWeak = ns.getScriptRam("weak.js");
    let ramPerThreadGrow = ns.getScriptRam("grow.js");
    let ramPerThread = Math.max(ramPerThreadHack, ramPerThreadWeak, ramPerThreadGrow);
    let arrayArray = new Array();
    for (let serverName of servers) {
        let booleanstatement = ns.hasRootAccess(serverName) & (ns.getHackingLevel() >= ns.getServerRequiredHackingLevel(serverName));
        if (booleanstatement) {
            if (ns.hasRootAccess(serverName)) {
                if (ns.getHackingLevel() >= ns.getServerRequiredHackingLevel(serverName)) {
                    let ramAvailable = ns.getServerMaxRam(serverName) - ns.getServerUsedRam(serverName);
                    //  ns.tprint("ramAvailable: " + ramAvailable);
                    let threads = ramAvailable / ramPerThread;
                    // ns.tprint("threads: " + threads);
                    let hackThreads = Math.round(hackRatio * threads);
                    let growThreads = Math.round(growRatio * threads);
                    let weakThreads = Math.round(weakRatio * threads);
                    let array = new Array();
                    /* ns.tprint("hackThreads: " + hackThreads);
                     ns.tprint("growThreads: " + growThreads);
                     ns.tprint("weakThreads: " + weakThreads);*/
                    //copy the three scripts over
                    array.push(serverName);
                    array.push("hackThreads: " + hackThreads);
                    array.push("growThreads: " + growThreads);
                    array.push("weakThreads: " + weakThreads);
                    if (hackThreads == 0) {
                        hackThreads = 1;
                    }
                    if (growThreads == 0) {
                        growThreads = 1;
                    }
                    if (weakThreads == 0) {
                        weakThreads = 1;
                    }

                    await ns.scp("hack.js", serverName);
                    await ns.scp("weak.js", serverName);
                    await ns.scp("grow.js", serverName);
                    //run them at a set ratio
                    let playerServers = ns.getPurchasedServers()
                    if (!playerServers.includes(serverName)) {
                        let secLevel = !(ns.getServerSecurityLevel > ns.getServerMinSecurityLevel);
                        let moneyLevel = !(ns.getServerMoneyAvailable < ns.getServerMaxMoney);
                        if (secLevel && moneyLevel) {
                            ns.exec("hack.js", serverName, hackThreads, serverName);
                        }

                        ns.exec("weak.js", serverName, growThreads, serverName);
                        ns.exec("grow.js", serverName, weakThreads, serverName);

                        arrayArray.push(array);
                    }
                } else {
                    //ns.tprint(serverName + " Increase hacking lvl to: " + ns.getServerRequiredHackingLevel(serverName));
                }
            } else {
                // ns.tprint(serverName + " Increase ports you can open to: " + ns.getServerNumPortsRequired(serverName));

            }
        }
        await ns.sleep(100);
    }
    await ns.sleep(100);
}

