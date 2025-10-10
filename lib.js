// noinspection JSUnusedGlobalSymbols
/** @param {import(".").NS} ns */
export async function main(ns) {

}

export function hackableServers(ns) {
    let allServers = netscan(ns);
    let ports = countHackablePorts(ns);
    let servers = Array();
    let hackingLvl = ns.getHackingLevel();
    for (let server of allServers) {
        let condition0 = (hackingLvl >= ns.getServerRequiredHackingLevel(server));
        let condition1 = (ports >= ns.getServerNumPortsRequired(server));
        if (condition0 && condition1) {
            servers.push(server);
        }
    }
    return servers;
}

export function usableServers(ns){
    let hosts = new Set(["home"]);
    let addHackableServers = hackableServers(ns);
    addHackableServers.forEach(s => hosts.add(s)); // add all hackable servers to hosts
    let addPurchasedServers = ns.getPurchasedServers()
    addPurchasedServers.forEach(s => hosts.add(s));
    return Array.from(hosts);
}//deprecated, i think?

export function nukableServers(ns) {
    let hosts = new Set(["home"]);
    let addPurchasedServers = ns.getPurchasedServers();
    let allServers = netscan(ns);
    let portsCanHack = countHackablePorts(ns);
    for (const server of allServers) {
        if(portsCanHack>= ns.getServerNumPortsRequired(server)){
            hosts.add(server);
        }
    }
    addPurchasedServers.forEach(s => hosts.add(s));
    return Array.from(hosts);
}

export function isAllHackableExploited(ns) {
    //unfinished
    let servers = hackableServers(ns);
    for (let server of servers) {
        ns.getRunningScript("hack.js", server);
        ns.getRunningScript("weak.js", server);
        ns.getRunningScript("grow.js", server);
    }
}

export function ramPerThread(ns) {
    //unfinished
    let ramPerThreadHack = ns.getScriptRam("hack.js");
    let ramPerThreadWeak = ns.getScriptRam("weak.js");
    let ramPerThreadGrow = ns.getScriptRam("grow.js");
    let ramPerThread = Math.max(ramPerThreadHack, ramPerThreadWeak, ramPerThreadGrow);
}

export function netscan(ns) {
    //Initialize the set and seed it with the a host so that the next line
    //has something to work with.
    let hosts = new Set(["home"]);

    //Sets have the useful property that when elements are added to them in
    //their own forEach loop, they will iterate over those new elements as
    //well. Be careful about this with other data structures and languages!
    //It is somewhat uncommon for data structures to tolerate manipulation
    //during iteration.
    //Anyway, because of this, we can add new neighbors to the set as we
    //find them, and they will be scanned as well.
    //We also don't have to check if the set already contains the host,
    //because sets are sets of unique elements. The underlying structure of
    //a set typically makes it impossible to add duplicate elements at all.
    hosts.forEach(h => {
        ns.scan(h).forEach(n => hosts.add(n));
    });

    //Sets are irritating to work with in list contexts, because concepts
    //like sorting are inapplicable to them (e.g. you might want to sort
    //these servers by difficulty). So we convert it back to a list.
    //If you look at the printed output, you might notice that the order
    //appears to be similar to the order in which the servers were scanned.
    //Do not rely on this behavior! It is purely a side effect of the
    //implementation of the set. A set has no concept of "order" and a
    //change in its implementation (or a new compiler optimization) could
    //produce a different order.
    //Of course, you might ask how it is the above "forEach" loop works if
    //the set has no order. The answer is... uh oh, something is wrong with
    //the b1^n&de... do you feel it? Run... save yourself...
    return Array.from(hosts);
}

export  function openPortsNuke(ns, serverName) {
    let openPorts = 0;
    if ( ns.fileExists("BruteSSH.exe")) {
        ns.brutessh(serverName);
        openPorts++;
    }
    if (ns.fileExists("FTPCrack.exe")) {
        ns.ftpcrack(serverName);
        openPorts++;
    }
    if ( ns.fileExists("RelaySMTP.exe")) {
        ns.relaysmtp(serverName);
        openPorts++;
    }
    if ( ns.fileExists("HTTPWorm.exe")) {
        ns.httpworm(serverName);
        openPorts++;
    }
    if ( ns.fileExists("SQLInject.exe")) {
        ns.sqlinject(serverName);
        openPorts++;
    }
    if (ns.getServerNumPortsRequired(serverName) <= openPorts) {
        // ns.tprint("opened " + openPorts + " ports. nuking " + serverName);
        ns.nuke(serverName);
    }

}

export function countHackablePorts(ns) {
    let n = 0;
    if (ns.fileExists("BruteSSH.exe", "home")) {
        n++;
        // ns.tprint("BruteSSH.exe")
    }
    if (ns.fileExists("FTPCrack.exe", "home")) {
        n++;
    }
    if (ns.fileExists("RelaySMTP.exe", "home")) {
        n++;
    }
    if (ns.fileExists("HTTPWorm.exe", "home")) {
        n++;
    }
    if (ns.fileExists("SQLInject.exe", "home")) {
        n++;
    }
    return n;
}

export function isNukable(ns, serverName) {
    return countHackablePorts(ns) >= ns.getServerNumPortsRequired(serverName);
}
export async function orderServers(ns) {
    /*
GB  cost
2 - 110k
4 - 220k
8 - 440k
16 - 880k
32 - 1.76m
64 - 3.52m
128 - 7.04m
256 - 14.08m
512 - 28.16m
1024 - 56.32m
etc
*/

    ns.print("run: 'orderServers()' on 'home' with 1 threads and args: [].;");
    let maxServers = ns.getPurchasedServerLimit();
    let i = ns.getPurchasedServers().length;
    if (!(i >= maxServers)) {
        const ram = 2;
        //const prefix = "pserv-";
        let maxCost = ns.getPurchasedServerCost(ram);
        let playerCash = ns.getPlayer().money;
        while ((i < maxServers) && (playerCash >= maxCost)) {
            //ns.purchaseServer(prefix + i, ram);
            ns.purchaseServer(i, ram);
            i = ns.getPurchasedServers().length;
            playerCash = ns.getPlayer().money;
            //ns.print("Ordered server");
            await ns.sleep(25);
        }
    }
}

export function listPlayerServers(ns) {
    //Returns a list of all owned player servers.
    let array = new Array();
    array.push("home");
    for (let server in ns.getPurchasedServers()) {
        array.push(server);
    }
    return array;

}

export function getAllAvailableThreads(ns,memPerThread){
    let servers = usableServers(ns);
    let totalThreads = 0;
    for (let server of servers) {
        /*
        let availableRam = ns.getServerMaxRam(server)-ns.getServerUsedRam(server);
        let threadsThisServer = Math.floor(availableRam/memPerThread);
        totalThreads = totalThreads + threadsThisServer;
        */
        totalThreads = totalThreads + getServerAvailableThreads(ns,memPerThread,server);
    }
    return totalThreads;
}

export function getServerAvailableThreads(ns,memPerThread,serverName) {
    let availableRam = ns.getServerMaxRam(serverName)-ns.getServerUsedRam(serverName);
    let threadsThisServer = Math.floor(availableRam/memPerThread);
    return threadsThisServer;
}