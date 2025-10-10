import {hackableServers, listPlayerServers, netscan} from "@/lib";

/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.disableLog("sleep");
    ns.ui.openTail();
    let i = 0;
    let servers = netscan(ns);
    let player = ns.getPlayer();
    let output;
    let highest = -1;
    let highestServerName = "";
    let outputArray = new Array();

    let serverName;
    let growTime;
    let hackTime;
    let weakenTime;
    let serverMaxMoney;
    let hackChance;
    let  lessThanHalfMyLvl = 1;

    for (const server of servers) {
        //ns.tprint(ns.formulas.hacking.weakenTime(ns.getServer(server),player));
        //output = ns.formulas.hacking.hackExp(ns.getServer(server),player)/((ns.formulas.hacking.weakenTime(ns.getServer(server),player))/1000);
        //output = ns.getServerMaxMoney(server)/(ns.formulas.hacking.weakenTime(ns.getServer(server),player));
        //ns.tprint(server + " "+Math.round(output));
        //ns.tprint(new Array(server,output));

        serverName = ns.getServer(server);
        player = ns.getPlayer();
        growTime = ns.formulas.hacking.growTime(serverName, player);
        hackTime = ns.formulas.hacking.hackTime(serverName, player);
        weakenTime = ns.formulas.hacking.weakenTime(serverName, player);
        serverMaxMoney = Math.floor(ns.getServerMaxMoney(server));
        hackChance = ns.formulas.hacking.hackChance(serverName, player);
        if(player.skills.hacking > Math.round(0.5*serverName.hackDifficulty)){
            lessThanHalfMyLvl = 1;
        } else{
            lessThanHalfMyLvl = 0;
        }

        output = lessThanHalfMyLvl*hackChance*(serverMaxMoney / weakenTime); //highest potential money per second
        //currentWeight = denominator / serverMaxMoney; //highest second per money, seems to pick darkweb with 0 money and 0.804s to hack?


        outputArray.push(new Array(server,output,lessThanHalfMyLvl,hackChance,serverMaxMoney,weakenTime));
        if(output > highest){
            highest = output;
            highestServerName = server;
        }
        i++;
        await ns.sleep(25);
    }
    let owned = new Set(listPlayerServers(ns));
    outputArray = outputArray.filter(([name]) => !owned.has(name));
    outputArray.sort((a, b) => a[1] - b[1]).forEach(([i,j]) => ns.tprint(i+" "+j));
    ns.tprint("Highest: "+highestServerName + " "+Math.round(highest));


}