// noinspection JSUnusedGlobalSymbols
import {nukableServers, orderServers} from "@/lib";
import {threadsPerScript} from "@/batchController";

const MILLIS = 100;
const MINUTE = 60000;
const WEAKENSCRIPT = "weakenBatch.js";
const GROWSCRIPT = "growBatch.js";
const HACKSCRIPT = "hackBatch.js";

// noinspection JSUnusedGlobalSymbols
/** @param {import(".").NS} ns */

export async function main(ns) {
    ns.ui.openTail();
    ns.clearLog();
    ns.disableLog("ALL");
    let totalRam;
    let servers = ns.getPurchasedServers();
    let playerMoney = ns.getPlayer().money;
    let serverUpgradeCost;
    let serverRam;
    let nextLvlRam;
    let allServers = nukableServers(ns);
    while (true) {

        playerMoney = ns.getPlayer().money;
        totalRam = ns.getServerMaxRam("home");
        if (servers.length < ns.getPurchasedServerLimit()) {
            await orderServers(ns);
        }
        let i = 0;
        for (const server of servers) {
            serverRam = ns.getServerMaxRam(server);
            //totalRam += serverRam;
            //nextLvlRam = serverRam*2;
           // ns.print("server name: " + server);
            nextLvlRam = serverRam*2;
            serverUpgradeCost = ns.getPurchasedServerUpgradeCost(server, nextLvlRam);
            if (serverUpgradeCost <= playerMoney) {
                //totalRam -= serverRam;
                ns.upgradePurchasedServer(server, nextLvlRam);
                //totalRam += nextLvlRam;
                ns.print("Upgraded server: " + server + " from " + serverRam+"GB RAM to "+nextLvlRam+"GB RAM");
            }
            ns.print(server + " RAM: " + serverRam+"GB");
        }

        for (const server of allServers) {
            serverRam = ns.getServerMaxRam(server);
            totalRam += serverRam;
        }

        ns.print("Total RAM: " + totalRam*0.001+"TB");
        let growthRam = ns.getScriptRam(GROWSCRIPT);
        let weakenRam = ns.getScriptRam(WEAKENSCRIPT);
        let hackRam = ns.getScriptRam(HACKSCRIPT);
        let growthThreads = Math.floor(totalRam / growthRam);
        let weakenThreads = Math.floor(totalRam / weakenRam);
        let hackThreads = Math.floor(totalRam / hackRam);
        ns.print("Can create in total: ");
        ns.print("growthThreads " + growthThreads);
        ns.print("hackThreads " + hackThreads);
        ns.print("weakenThreads " + weakenThreads);
        ns.print("next upgrade costs: "+ (serverUpgradeCost/10**6)+" m");
        servers = ns.getPurchasedServers();
        allServers = nukableServers(ns);
        await ns.sleep(MILLIS);
    }

}
