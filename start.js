import {orderServers} from "./lib.js";

const BATCHCONTROLLER = "batchController.js";
const HOME = "home";
const PORTOPENER = "portOpener.js";
const TAIL = "--tail";
const SERVERS = "servers.js";
const SERVERSTHREADS = 1;
const SHARECONTROLLER = "shareController.js";
// noinspection JSUnusedGlobalSymbols
const FIVES = 5000;
const ONES = 1000;

/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.ui.openTail();


    if (!ns.scriptRunning(SERVERS, HOME)) {
        ns.run(SERVERS);
    }

    /* ns.print("max servers: "+ns.getPurchasedServerLimit());
     ns.print("bought servers: "+ns.getPurchasedServers().length);
     ns.print("cost: "+ns.getPurchasedServerCost(2));
     ns.print("money: "+ns.getPlayer().money);*/
    if (!ns.scriptRunning(PORTOPENER, HOME)) {
        ns.run(PORTOPENER);
    }

    await ns.sleep(FIVES);

    if (!ns.scriptRunning(BATCHCONTROLLER, HOME)) {
        ns.run(BATCHCONTROLLER);
    }

    //await ns.sleep(ONES);

    /*if(!ns.scriptRunning("analyzer.js","home")){
        ns.run("analyzer.js");
    }
    await ns.sleep(ONES);
    */
    /*
    if(!ns.scriptRunning(SHARECONTROLLER,HOME)){
        ns.run(SHARECONTROLLER);
    }*/
    //await ns.sleep(FIVES);




}