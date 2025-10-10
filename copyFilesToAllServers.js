import {usableServers} from "@/lib";

// noinspection JSUnusedGlobalSymbols
/** @param {import(".").NS} ns */


export async function copyBatchFilesToAllServers(ns) {
    let allServers = usableServers(ns);
    allServers.shift();
    for (let serverName of allServers) {
        ns.scp(HACKSCRIPT, serverName);
        ns.scp(WEAKENSCRIPT, serverName);
        ns.scp(GROWSCRIPT, serverName);
        ns.scp(WEAKENANALYZESCRIPT, serverName);
        ns.scp(SHARESCRIPT,serverName);
        await ns.sleep(MILLIS);
    }
}