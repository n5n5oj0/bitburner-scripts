import { orderServers } from "./lib.js";

// noinspection JSUnusedGlobalSymbols
/** @param {import(".").NS} ns */
export async function main(ns) {
  while (true) {
    await orderServers(ns);
   /* ns.print("max servers: "+ns.getPurchasedServerLimit());
    ns.print("bought servers: "+ns.getPurchasedServers().length);
    ns.print("cost: "+ns.getPurchasedServerCost(2));
    ns.print("money: "+ns.getPlayer().money);*/
    if(!ns.scriptRunning("portOpener.js","home")){
      ns.run("portOpener.js");
    }

    if(!ns.scriptRunning("deployer.js","home")){
      ns.run("deployer.js");
    }
    
    if(!ns.scriptRunning("analyzer.js","home")){
       ns.run("analyzer.js");
    }
    await ns.sleep(5000);
  }
  
}