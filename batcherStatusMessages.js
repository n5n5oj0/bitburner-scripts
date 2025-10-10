import {nukableServers} from "@/lib";

const TARGET = "phantasy";
const MIL = 10**6;
export async function main(ns){
    ns.disableLog("ALL");
    ns.ui.openTail();
    ns.clearLog();
    let allServers = nukableServers(ns);
    let purchasedServers = ns.getPurchasedServers();
    allServers = allServers.filter((host) => !purchasedServers.includes(host));
    /*
    for(const server of allServers){
        ns.tprint(server);
    }
    ns.exit();*/

    /*
    while(true){
        let currentMoney = Math.floor(ns.getServerMoneyAvailable(TARGET));
        let maxMoney = Math.floor(ns.getServerMaxMoney(TARGET));
        let minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(TARGET));
        let currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(TARGET));
        let playerCurrentMoneyBefore = ns.getPlayer().money;
        if((currentMoney === maxMoney)&&(minSecurityLvl === currentSecurityLvl)){
            ns.print("cash is now at "+currentMoney);
            ns.print("security is now at "+currentSecurityLvl);
            ns.print(" ");
        }

        await ns.sleep(5);
        let playerCurrentMoneyAfter = ns.getPlayer().money;
        if(playerCurrentMoneyAfter>playerCurrentMoneyBefore){
            ns.print("player cash is now larger than before at "+playerCurrentMoneyAfter/MIL + " mil");
            ns.print(" ");
        }

    }*/

    while(true){
        for(const server of allServers){
            let currentMoney = Math.floor(ns.getServerMoneyAvailable(server));
            let maxMoney = Math.floor(ns.getServerMaxMoney(server));
            let minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(server));
            let currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(server));
            let playerCurrentMoneyBefore = ns.getPlayer().money;
            if(currentMoney === 0){
                continue;
            }
            if((currentMoney === maxMoney)&&(minSecurityLvl === currentSecurityLvl)){
                ns.print(server+" cash is now at "+currentMoney);
                ns.print(server+" security is now at "+currentSecurityLvl);
                ns.print(" ");
            }

            await ns.sleep(5);
            let playerCurrentMoneyAfter = ns.getPlayer().money;
            /*
            if(playerCurrentMoneyAfter>playerCurrentMoneyBefore){
                ns.print("player cash is now larger than before at "+playerCurrentMoneyAfter/MIL + " mil");
                ns.print(" ");
            }*/
            await ns.sleep(5);
        }
        await ns.sleep(100);
    }

}