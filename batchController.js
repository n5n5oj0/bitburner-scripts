import {
    getAllAvailableThreads,
    hackableServers,
    listPlayerServers,
    nukableServers,
} from "@/lib";
//apparently i am not using this function anymore. Deprecated!?
//import {usableServers} from "@/lib";
const MILLIS = 10;
const TENS = 10000;
const MINUTE = 60000;
const WEAKENSCRIPT = "weakenBatch.js";
const GROWSCRIPT = "growBatch.js";
const HACKSCRIPT = "hackBatch.js";

const DEBUGONLYTARGETJOESGUNS = false;

/*
used for copyBatchFilesToAllServers(ns), which is deprecated
const WEAKENANALYZESCRIPT = "weakenAnalyze.js";
const SHARESCRIPT = "share.js";
*/
let PORTOPENERRAM = 2.30;
let SERVERSJSRAM = 6.10;

let STOCKSRAM = 12.6;
//const start = performance.now();
//const FREERAMONMAIN = PORTOPENERRAM + SERVERSJSRAM + STOCKSRAM; // need this much RAM to run servers.js + other scripts i wanna run on home
const FREERAMONMAIN = SERVERSJSRAM;
const FORMULAS = "Formulas.exe";

/*
* Might be able to greatly expand effectiveness for now by just using all available threads for one op at a time against a target since it seems like it often gets it wrong
* the calcs seem to be off by a lot
* Also shouldn't a batcher, if there are threads left after weak, grow at the same time?
*
* I think the math on amount of threads to create to grow, weaken or hack the exact number is off. Fix by overshooting slightly, i.e creating slightly more threads than necessary?
*
* BUG: Change it so it uses ALL available threads across every nukableServer to do the op. "shotgun batcher".
* BUG: Sometimes picks too low of an amount to grow, weaken or hack and the only solution is restarting.
*/


// noinspection JSUnusedGlobalSymbols
/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.ui.openTail();
    ns.clearLog();
    ns.print(" ");
   // ns.print("weakenAnalyze(1,1): "+ ns.weakenAnalyze(1,1));
    ns.print(" ");
    //await ns.sleep(10000);
    //await ns.sleep(TENS);
    /* ns.disableLog("sleep");
     ns.disableLog("getServerUsedRam");
     ns.disableLog("getServerMaxRam");
     ns.disableLog("getServerNumPortsRequired");
     ns.disableLog("getServerRequiredHackingLevel");
     ns.disableLog("getServerRequiredHackingLevel");
     ns.disableLog("scan");
     ns.disableLog("getHackingLevel");*/
    ns.disableLog("ALL");
    //ns.enableLog("sleep");
    //
    while (true) {
        let bestServer = await findBestServer(ns);
        if (bestServer === null) {
            ns.print("(main) (BUG!) no best server found. Exiting!")
            return;
        }
        ns.print("Currently picking:" + bestServer);
        /*
        *   This block here is obsolete/deprecated:
        *
        * //openPortsNuke(ns, bestServer); openPortsNuke is now its own always running script "portOpener.js"
        * //await copyBatchFilesToAllServers(ns); every file that ns.exec(scriptname) copies it over before calling exec
        * advantageous because it updates script in real time before running it rather than just copying it all over once,
        * and the old function had bugs since it only copied over once per main cycle and thus many servers that were nukable
        * (that is, all ports openable + nukable) and could be used were unused
        * //ns.print("Best Server name: " + bestServer); This statement was used to debug.
        * */
        ns.print("(main) Available weakenThreads across all servers: " + getAllAvailableThreads(ns, ns.getScriptRam(WEAKENSCRIPT)));
        let hasMemForWeakenScript = (getAllAvailableThreads(ns, ns.getScriptRam(WEAKENSCRIPT))) > 0;
        let hasMemForGrowScript = (getAllAvailableThreads(ns, ns.getScriptRam(GROWSCRIPT))) > 0;
        let hasMemForPrep = hasMemForGrowScript || hasMemForWeakenScript;
        //let hasMemForHack = (getAllAvailableThreads(ns, ns.getScriptRam(HACKSCRIPT))) > 0;

        /*
       let weakenTime;
       let growTime;
       let hackTime;*/

        if (hasMemForPrep) {
            //await prepServer(ns, bestServer);
            await prepperNew(ns,bestServer);
        } else {
            await ns.sleep(MILLIS);
            continue;
        }
        /*
        if (hasMemForHack) {
            let server = ns.getServer(bestServer);
            let player = ns.getPlayer();
            if (ns.fileExists(FORMULAS)) {
                ns.print("Time to hack: (minutes): " + ns.formulas.hacking.hackTime(server, player) * 0.001 / 60);
            }
            hackTime = await hackServer(ns, bestServer);
        } else {
            hackTime = -1;
            await ns.sleep(MILLIS);
            continue;
        }
        ns.print("hackTime: (-1 means didnt call hack): " + hackTime + " ms");*/

        await HWGW(ns,bestServer);
        await ns.sleep(MILLIS);

    }

}

export async function findBestServer(ns) {
    //ns.print("findBestServer called....");
    //await ns.sleep(TENS);
    /*
    * Seems to not update hackLvl after a certain point so it gets stuck on JoesGuns even if hacklvl > 100
    *  Maybe it doesn't get called again in a while cuz a cycle takes so long?
    * */
    //let allServers = netscan(ns);
    let hackLvl = ns.getPlayer().skills.hacking;
    // pick easy targets if hacking lvl is lo

    if(DEBUGONLYTARGETJOESGUNS) {
        return "joesguns";
    }

    if (hackLvl < 10) {
        ns.print("hackLvl < 10");
        await ns.sleep(TENS);
        return "n00dles";
    }
    if (ns.fileExists(FORMULAS)){
        let player = ns.getPlayer();
        let weakenMS = ns.formulas.hacking.weakenTime(ns.getServer("joesguns"),player);
        //ns.tprint("joesguns ms: "+hackMS);*/
        const MSLIMIT = 30000;
        if(weakenMS >= MSLIMIT){
            ns.print("joesGuns weakenMS " + weakenMS +" >= "+MSLIMIT);
            await ns.sleep(TENS);
            return "joesguns";
        }

    }
    /*else if (ns.getWeakenTime("joesguns") >= 35000) {
        return "joesguns";
    }*/
    if (hackLvl <= 200 && (hackLvl >= 10)) {
        return "joesguns";
    }

    /*
    * define all variables i will use
    * */
    let allServers = hackableServers(ns);
    allServers.shift(); // so we exclude home.
    //let filterOut = Array.from(currentlyHacking); // i believe filterOut caused a bug earlier that made function return null
    let filterOut2 = listPlayerServers(ns);
    //allServers = allServers.filter(x => !filterOut.includes(x)); // i believe filterOut caused a bug earlier that made function return null
    /*
    * the best server to target can never be my own server, if it were, also causes the whole thing to crash!
    */
    allServers = allServers.filter(x => !filterOut2.includes(x));


    let bestServerName; // the server we want to target
    let highestMoneyAmount = 0; // current found highest money on server, start at 0.
    let minSecurityLvl = Number.MAX_SAFE_INTEGER; //current lowest security lvl found, start at highest possible value.
    let weight = -1; //current calculated weight, start at -1 so every findable weight is higher.
    let currentWeight = Number.MAX_SAFE_INTEGER; //calculated weight for some server out of all hackable servers
    let serverMaxMoney = -1; // highest potential money amount found on this server
    let serverCurrentMoney = -1;
    let currentSecurityLvl;
    /*vars used with Formulas.exe*/
    let growTime = -1;
    let hackTime = -1;
    let weakenTime = -2;
    let server;
    let player;
    let hackChance;
    let  lessThanHalfMyLvl = 1;
    for (let serverName of allServers) {
        //pre-Formulas.exe
        // find the server with the highest potential money amount!
        if (serverName === null) {
            ns.print("findBestServer() serverName === null, setting to joesguns since it has a high XP multiplier");
            bestServerName = "joesguns";
            await ns.sleep(MINUTE);
            break;

        }//debug since somehow returned null sometimes? picks joesguns as crash prevent

        if (ns.fileExists(FORMULAS)) {
            /*
            * if Formulas.exe exists it will use this calculation to find the exact best server
            *  basically, server with highest potential cash per second or maybe the inverse?
            * */
            server = ns.getServer(serverName);
            server.hackDifficulty = ns.getServerMinSecurityLevel(serverName);
            player = ns.getPlayer();
            growTime = ns.formulas.hacking.growTime(server, player);
            hackTime = ns.formulas.hacking.hackTime(server, player);
            weakenTime = ns.formulas.hacking.weakenTime(server, player);
            serverMaxMoney = Math.floor(ns.getServerMaxMoney(serverName));
            hackChance = ns.formulas.hacking.hackChance(server, player);
            if(player.skills.hacking > Math.round(0.5*server.hackDifficulty)){
                lessThanHalfMyLvl = 1;
            } else{
                lessThanHalfMyLvl = 0;
            }

            /*
            if(serverMaxMoney === 0){
                serverMaxMoney = 1;
            }*/ /*growTime + hackTime + */
            let denominator = weakenTime;

            currentWeight = lessThanHalfMyLvl*hackChance*(serverMaxMoney / denominator); //highest potential money per second
            //currentWeight = denominator / serverMaxMoney; //highest second per money, seems to pick darkweb with 0 money and 0.804s to hack?

            /*ns.print("(Formulas.exe FIND BEST SERVER) Server name: " + serverName);
            ns.print("(Formulas.exe FIND BEST SERVER) current Weight: " + currentWeight);
            ns.print("(Formulas.exe FIND BEST SERVER) highest found Weight: " + weight);*/
            //await ns.sleep(TENS/10);
            if (currentWeight > weight) {
                bestServerName = serverName;
                highestMoneyAmount = serverMaxMoney;
                weight = currentWeight; //found a new highest weight!
                //ns.print("(Formulas.exe FIND BEST SERVER) Currently bestServerName: " + bestServerName);
                //await ns.sleep(TENS);
            }

        }
        else {
            /*
            * Pre-Formulas.exe it will use this basic calculation to find the "best" server
            * */

            /*
            * Important to floor here or it can get stuck in situations like current=25.000000001 != 25.0
            * and never start the next OP (grow, hack).
            * */
            serverMaxMoney = Math.floor(ns.getServerMaxMoney(serverName));
            serverCurrentMoney = Math.floor(ns.getServerMoneyAvailable(serverName));
            currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(serverName));
            minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(serverName));
            weakenTime = ns.getWeakenTime(serverName);
            server = ns.getServer(serverName);
            player = ns.getPlayer();
            /*
            if (serverCurrentMoney > Math.floor(0.95 * serverMaxMoney)) {
                ns.print("findBestServer()");
                ns.print("Found server where serverCurrentMoney > 0.95*serverMaxMoney");
                ns.print("Server name: " + serverName);
                ns.print("serverCurrentMoney ===          " + serverCurrentMoney);
                ns.print("serverMaxMoney===              " + serverMaxMoney);
                bestServerName = serverName;
                await ns.sleep(MINUTE);
                break;
            }*/ //it seems like these two if clauses caused function to return null sometimes
            /*
            if (currentSecurityLvl === minSecurityLvl) {
                ns.print("findBestServer()");
                ns.print("Found server where currentSecurityLvl === minSecurityLvl");
                ns.print("currentSecurityLvl ===        " + currentSecurityLvl);
                ns.print("minSecurityLvl ===            " + minSecurityLvl);
                bestServerName = serverName;
                await ns.sleep(MINUTE);
                break;
            }*/ // it seems like these two if clauses caused function to return null sometimes

            if(player.skills.hacking > Math.round(0.5*server.hackDifficulty)){
                lessThanHalfMyLvl = 1;
            } else{
                lessThanHalfMyLvl = 0;
            }
            /**(1/weakenTime)**/
            currentWeight = lessThanHalfMyLvl*(serverMaxMoney / minSecurityLvl); // current formula to select server by. obsolete in lieu of formulas.exe
           /* ns.print("(pre-Formulas.exe FIND BEST SERVER) Server name: " + serverName);
            ns.print("(pre-Formulas.exe FIND BEST SERVER) current Weight: " + currentWeight);
            ns.print("(pre-Formulas.exe FIND BEST SERVER) highest found Weight: " + weight);*/
            if (currentWeight > weight) {
                bestServerName = serverName;
                highestMoneyAmount = serverMaxMoney;
                weight = currentWeight; //found a new highest weight!
                //ns.print("(pre-Formulas.exe FIND BEST SERVER) Currently bestServerName: " + bestServerName);
            }
        }
    } // This is the loop that selects server.
    /*
    * Status information for console on what it has found so far.
    * */
    /*ns.print(" ");
    ns.print("findBestServer()");
    ns.print("Server name: " + bestServerName);
    ns.print("Weight: " + weight);
    ns.print("Max money: " + ns.getServerMaxMoney(bestServerName));
    ns.print("Current money: " + ns.getServerMoneyAvailable(bestServerName));
    ns.print("Min security: " + ns.getServerMinSecurityLevel(bestServerName));
    ns.print("If -1 it means formulas.exe not unlocked yet");
    ns.print("time to weaken (ms): " + weakenTime);
    ns.print("time to weaken (min): " + weakenTime * 0.001 / 60);
    ns.print("time to grow (min): " + growTime * 0.001 / 60);*/
    //ns.print("Sleeping 5s so you can see a new server was chosen...");
    //ns.print(" ");
    //await ns.sleep(TENS/2);
    /*const elapsedMs = performance.now() - start;
    ns.print(`Elapsed: ${(elapsedMs / 1000).toFixed(3)}s`);*/
    //await ns.sleep(MILLIS);
    //currentlyHacking.add(bestServerName);// i think this is deprecated
    //ns.print("findBestServer returning bestServerName....");
    return bestServerName;
}

export function threadsPerScript(ns, serverName, scriptName) {
    /*
    * Deprecated: not used anymore, and obsolete in lieu of Formulas.exe
    * //gives threads of scriptName we can run on serverName given current ram!
    *
    * */

    let scriptRam = ns.getScriptRam(scriptName);
    let serverRam = ns.getServerMaxRam(serverName) - ns.getServerUsedRam(serverName);
    if (serverName === "home") {
        serverRam = serverRam - FREERAMONMAIN;
    }

    let returnval = Math.floor(serverRam / scriptRam);
    if (returnval < 1) {
        //ns.print("threadsPerScript returnval < 1, returning 0 thread.  ");
        return 0;
    } else return returnval; //amount of threads. Rounded down since max 4.9 threads still means we can only execute 4 threads, for instance.
}

export async function HWGW(ns,targetName){
    ns.print("Running HWGW(ns, "+targetName+" )");
    let serverRunningScriptFromList = nukableServers(ns);
    let hackTime = 20;
    let growTime = 20;
    let weakenTime = 20;
    let waitTimeWeak = 0;
    //let waitTimeHack = 0;
    //let waitTimeGrow;
    /*
    let totalThreadsCreated;
    let neededThreads;*/
    let maxThreads;
    let scriptRam = 2;
    let bestServer = targetName; //going into this function, best server is targetServer!
    /*
    let currentSecurityLvl;
    let minSecurityLvl;
    let currentMoney;
    let maxMoney;
    let serverPrepped;
    let growThreads;
    */
    let waitTime = 1000000;
    let DEBUGgrowThreads = 0;

    let weaken0Time;
    let grow0Time;

    while(true){ // when entering this loop the "best server" is already ready to be hacked
        if(getAllAvailableThreads(ns, ns.getScriptRam(WEAKENSCRIPT)) === 0){
            ns.print("NO THREADS AVAILABLE TO RUN ANOTHER BATCH")
            await ns.sleep(1000);
            continue;

        }
        DEBUGgrowThreads = 0;
        // shouldn't the waits be outside the for loops since the for loops are used to run threads across all servers?
        // i mean, should it really just run 11 grow threads and then quit? nah mate

        //HACK
        let loopStart = performance.now();
        let neededHackThreads = Math.ceil(0.50*(totalRam(ns)/2)/scriptRam);
        ns.print("(hackServerNew needed threads: "+neededHackThreads);
        let worstHackTime = -1;
        let waitTimeWeak1;
        for(const serverRunningScriptFrom of serverRunningScriptFromList) { // find a server we can run a hackThread on...

            if(neededHackThreads <= 0){
                break;
            }

            if(!(ns.scp(HACKSCRIPT, serverRunningScriptFrom))){
                continue;
            } // if we can't copy files to this server, try the next one

            growTime = ns.formulas.hacking.growTime(ns.getServer(targetName),ns.getPlayer());
            weakenTime = ns.formulas.hacking.weakenTime(ns.getServer(targetName),ns.getPlayer());
            hackTime = ns.formulas.hacking.hackTime(ns.getServer(targetName),ns.getPlayer());
            scriptRam = ns.getScriptRam(HACKSCRIPT);



            let serverRunningScriptFromRAM = ns.getServerMaxRam(serverRunningScriptFrom) - ns.getServerUsedRam(serverRunningScriptFrom);
            let maxThreadsOnServerRunningScriptFrom = Math.floor( serverRunningScriptFromRAM/scriptRam);

            if(maxThreadsOnServerRunningScriptFrom <= 0){
                continue;
            }
            if(neededHackThreads < maxThreadsOnServerRunningScriptFrom){
                maxThreadsOnServerRunningScriptFrom=neededHackThreads;
            }
            if(hackTime > worstHackTime){
                worstHackTime = hackTime;
            }

            let returnval = ns.exec(HACKSCRIPT, serverRunningScriptFrom,maxThreadsOnServerRunningScriptFrom,targetName);
            if(returnval === 0){
                //ns.print("H");
                continue;
            }
            neededHackThreads -= maxThreadsOnServerRunningScriptFrom;
            await ns.sleep(5);
        } //run hackThread
        //ns.print("Executing hack in "+hackTime);
        //waitTime = worstHackTime-growTime + 20;
        waitTime = weakenTime-worstHackTime + 20;
        //await ns.sleep(waitTime);
        // Why should we wait after the hack? Just start the weak threads directly needed to take out the security increase of the hack.

        //WEAK0
        weaken0Time = weakenServerNew(ns,targetName,0); // weak
        growTime = ns.formulas.hacking.growTime(ns.getServer(targetName),ns.getPlayer());
        waitTime = weaken0Time - growTime + 20;
        if(!(weaken0Time === 0)){
            if(waitTime < 0){
                ns.print("Something is wrong at WEAK0. waitTime === "+waitTime);
            }
        }

        //ns.print("Executing weak in "+waitTime);
        //ns.print("W");
        await ns.sleep(waitTime);

        //GROW
        grow0Time = growServerNew(ns, targetName); //grow
        weakenTime = ns.formulas.hacking.hackTime(ns.getServer(targetName),ns.getPlayer());
        waitTime = grow0Time - weakenTime + 20;
        if(!(grow0Time === 0)) {
            if (waitTime < 0) {
                ns.print("Something is wrong at GROW. waitTime === " + waitTime);
            }
        }
        maxThreads = totalRam(ns)/scriptRam
        waitTimeWeak = growTime-hackTime;
        //ns.print("Executing grow in "+waitTime);
        await ns.sleep(waitTime);


        //WEAK1
        waitTimeWeak1 = weakenServerNew(ns,targetName,0) + 20; //weak
        hackTime = ns.formulas.hacking.weakenTime(ns.getServer(targetName),ns.getPlayer());
        waitTime = waitTimeWeak1 - hackTime + 20;
        if(!(waitTimeWeak1 === 0)) {
            if (waitTime < 0) {
                ns.print("Something is wrong at WEAK1. waitTime === " + waitTime)
            }
        }
        //ns.print("Executing weak in "+waitTime);
        await ns.sleep(waitTime);

        /*let timeHack = timeAfterHack-timeBeforeHack;
        let timeWeak0 = timeAfterWeak0-timeBeforeWeak0;
        let timeGrow = timeAfterGrow - timeBeforeGrow;
        let timeWeak1 = timeAfterWeak1-timeBeforeWeak1;*/

        //let timeHack = timeAfterWeak1-timeBeforeHack+loopStart;
        let timeHack = loopStart + hackTime;
        //let timeWeak0 = timeAfterWeak1-timeBeforeWeak0+loopStart;
        let timeWeak0 = loopStart + weaken0Time;
        let timeGrow = loopStart + grow0Time;

        let timeWeak1 = loopStart + waitTimeWeak1;


        ns.clearLog()
        ns.print("timeHack: "+timeHack/1000 + " s");
        ns.print("timeWeak0: "+timeWeak0/1000+ " s");
        ns.print("timeGrow: "+timeGrow/1000+ " s");
        ns.print("timeWeak1: "+timeWeak1/1000+ " s");
        ns.print(" ");
        //Remember:
        // 1) hack
        // 2) hack finishes
        // 3) weak
        // 4) weak finishes
        // 5) grow
        // 6) grow finishes
        // 7) weak

        // 1) weak0 should execute after hack
        if(!((timeWeak0 === loopStart)||(timeHack === loopStart))){
            if((timeHack > timeWeak0)){
                ns.print("Hack executed later than weak0, INCORRECT");
                ns.print((timeHack-timeWeak0) + " ms later");
            } else{
                ns.print("Hack executed earlier than weak0, CORRECT");
                ns.print((timeWeak0 - timeHack) + " ms later");
            }
        }
        else{
            ns.print("!((timeWeak0 === loopStart)||(timeHack === loopStart)), AMBIVALENT?");
        }
        // 2 grow should execute after weak0
        if(!((timeWeak0 === loopStart)||(timeGrow === loopStart))){
            if(timeGrow > timeWeak0){
                ns.print("Weak0 executed earlier than grow, CORRECT");
                ns.print((timeGrow-timeWeak0) + " ms later");
            }
            else{
                ns.print("Weak0 executed LATER than grow, INCORRECT");
                ns.print((timeWeak0-timeGrow) + " ms later");
            }
        }
        else{
            ns.print("!((timeWeak0 === loopStart)||(timeGrow === loopStart)), AMBIVALENT?");
        }

        // 3 weak1 should execute after grow
        if(!((timeWeak1 === loopStart)||(timeGrow === loopStart))){
            if(timeWeak1 > timeGrow){
                ns.print("Weak1 executed later than grow, CORRECT");
                ns.print((timeWeak1 - timeGrow) + " ms later");
            } else{
                ns.print("Weak1 executed earlier than grow, INCORRECT");
                ns.print((timeGrow - timeWeak1 ) + " ms later");
            }
        }
        else{
            ns.print("!((timeWeak1 === loopStart)||(timeGrow === loopStart)), AMBIVALENT?");
        }

        /*
        if(timeHack > timeWeak1){
            ns.print("Hack executed later than weak1, INCORRECT!");
            ns.print((timeHack-timeWeak1) + " ms later");
        }
        else{
            ns.print("Hack executed earlier than weak1, CORRECT!");
            ns.print((timeWeak1 - timeHack) + " ms later");
        }*/





        bestServer = await findBestServer(ns); // find a new best server

        if(bestServer !== targetName){
            let maxCashIncrease = 100*(ns.getServerMaxMoney(bestServer)-ns.getServerMaxMoney(targetName))/(ns.getServerMaxMoney(targetName));
            ns.print("old target: + "+targetName + " new target: " + bestServer + " maxcash increase: " + maxCashIncrease+"%");
            break;
        }
        const SLEEPTIME = 20;
        //ns.print("Awaiting "+SLEEPTIME+" before running WGWH func again...")
        await ns.sleep(SLEEPTIME);
        //

    }
}

function weakenServerNew(ns,targetName,addedSecurityFromPrevOp){
    if(addedSecurityFromPrevOp===null){
        addedSecurityFromPrevOp = 0;
    }
    //ns.print("Calling weakenServerNew(ns, "+targetName+" )");
    let serverRunningScriptFromList = nukableServers(ns);
    //let growTime = 20;
    let weakenTime = 0;
    /*let hackTime;
    let waitTimeGrow = 20;*/
    let scriptRam = ns.getScriptRam(WEAKENSCRIPT);
    let currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(targetName)+addedSecurityFromPrevOp);
    let minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(targetName));
    let SECURITYDECREASE = ns.weakenAnalyze(1,1)*ns.getBitNodeMultipliers().ServerWeakenRate; //0.05 for most bitnodes
    /*ns.print(" ");
    ns.print("SECURITYDECREASE: "+SECURITYDECREASE);
    ns.print(" ");*/
    let neededSecurityDecrease = currentSecurityLvl - minSecurityLvl;
    /*
    if(ns.getHackingLevel() < 100){
        SECURITYDECREASE = 0.05;
    }
    else {
        SECURITYDECREASE = 0.03;
    }*/
    //
    let neededWeakenThreads = Math.ceil(neededSecurityDecrease/SECURITYDECREASE);
    ns.print("(weakenServerNew) Available weakenThreads across all servers: " + getAllAvailableThreads(ns, ns.getScriptRam(WEAKENSCRIPT)));
    ns.print("(weakenServerNew) Needed threads: "+neededWeakenThreads+" to weaken "+targetName+" to minsec");
    if ((totalRam(ns)/scriptRam) < neededWeakenThreads){
        ns.print("(totalRam(ns)/scriptRam) > neededWeakenThreads")
        ns.print("You overshot the amount of hackthreads!")
        ns.print("needed threads: " + neededWeakenThreads);
        ns.print("available threads: " + (totalRam(ns)/scriptRam));
        neededWeakenThreads = Math.ceil((totalRam(ns)/scriptRam));
    }

    let DEBUGweakenThread = 0;
    //ns.print("Need to run: "+neededWeakenThreads+" weakenThreads");

    for(const serverRunningScriptFrom of serverRunningScriptFromList){ // find a server we can run a weakThread on...
        if(neededWeakenThreads===0){
            break;
        }
        if(!(ns.scp(WEAKENSCRIPT, serverRunningScriptFrom))){
            continue;
        } // if we can't copy files to this server, try the next one

        let serverRunningScriptFromRAM = ns.getServerMaxRam(serverRunningScriptFrom) - ns.getServerUsedRam(serverRunningScriptFrom);

        if(serverRunningScriptFrom === "home"){
            serverRunningScriptFromRAM -= FREERAMONMAIN;
        }

        let maxThreadsOnServerRunningScriptFrom = Math.floor( serverRunningScriptFromRAM/scriptRam);

        weakenTime = ns.formulas.hacking.weakenTime(ns.getServer(targetName),ns.getPlayer());

        // need to calc how many threads to execute to weaken it back to 0
        /*
        if(scriptRam <= 0){
            scriptRam = 2;// If scriptRam is 0
        }*/
        if(maxThreadsOnServerRunningScriptFrom <= 0){
            continue;
        }
        if(maxThreadsOnServerRunningScriptFrom >= neededWeakenThreads){
            maxThreadsOnServerRunningScriptFrom=neededWeakenThreads;
        }

        let PID = ns.exec(WEAKENSCRIPT, serverRunningScriptFrom,maxThreadsOnServerRunningScriptFrom,targetName);// how many weakThreads to run?

        if(PID === 0){

            continue; ///failed to execute weakThreads
        }
        DEBUGweakenThread += maxThreadsOnServerRunningScriptFrom;
        neededWeakenThreads -= maxThreadsOnServerRunningScriptFrom;
    }
    /*ns.print("Ran "+DEBUGweakenThread+" weakenThreads");
    ns.print("weakenServerNew ending, returning "+waitTimeGrow);*/
    return weakenTime;

}

async function prepperNew(ns,targetName){
    ns.print("prepperNew()");
    //let prepperStartTime = performance.now();
    let waitTime = 20;
    let currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(targetName));
    let minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(targetName));
    let currentMoney = Math.floor(ns.getServerMoneyAvailable(targetName));
    let maxMoney = Math.floor(ns.getServerMaxMoney(targetName));
    let weakenBoolean = (Math.floor(currentSecurityLvl) === Math.floor(minSecurityLvl));
    let growBoolean = (Math.floor(currentMoney) === Math.floor(maxMoney));
    let notPrepped = !(weakenBoolean && growBoolean);

    let weakenTimeCheck;
    let growTimeCheck;

    let timeToExecute;

    while(notPrepped){
        let server = ns.getServer(targetName);
        let player = ns.getPlayer();
        let prepperLoopStartTime = performance.now();
        let betweenTime = -1;
        ns.print(targetName+" security: " + currentSecurityLvl+" min: "+minSecurityLvl);
        ns.print(targetName+" current: " + currentMoney+" max money: "+maxMoney);
        //const beforeWeaken = performance.now();
        if(!weakenBoolean){// dont weaken a server that is already at minsec
            timeToExecute = weakenServerNew(ns,targetName,0) + 20;
            waitTime = timeToExecute - ns.formulas.hacking.growTime(server,player);
            betweenTime = waitTime;
            //ns.print("Executing weaken in " + waitTime + " ms");
            weakenTimeCheck = timeToExecute + prepperLoopStartTime;
            ns.print("Executed Weaken! Time that will have passed when finished " + weakenTimeCheck/1000 + " s");
            await ns.sleep(waitTime);
        }
        /*const afterWeaken = performance.now();
        const beforeGrow = performance.now();*/
        if(!growBoolean){ // dont grow a server with max money...
            timeToExecute = growServerNew(ns,targetName) + 20;
            waitTime = ns.formulas.hacking.weakenTime(server,player)-timeToExecute;
            //ns.print("Executing grow in " + waitTime + " ms");
            growTimeCheck = timeToExecute + prepperLoopStartTime + betweenTime;
            ns.print("Grow Time that will have passed when finished " + growTimeCheck/1000 + " s");
            /*ns.print("sleeping for "+waitTime+"to have a clean batch ran at end.");
            await ns.sleep(waitTime);*/
        }
        if(!((weakenTimeCheck === prepperLoopStartTime )||(growTimeCheck === prepperLoopStartTime+betweenTime))){
            if(growTimeCheck > weakenTimeCheck){
                ns.print(" ");
                ns.print("prepperNEW seems to be WORKING correctly, grow should execute later than weaken!");
                ns.print("grow executed "+(growTimeCheck-weakenTimeCheck)+" ms after weaken");
                ns.print(" ");
            }
            else{
                ns.print(" ");
                ns.print("prepperNEW seems to be BROKEN, grow executed earlier than weaken!");
                ns.print("grow executed "+(weakenTimeCheck-growTimeCheck)+" ms before weaken");
                ns.print(" ");
            }
        }

        //const afterGrow = performance.now();
        currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(targetName));
        minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(targetName));
        currentMoney = Math.floor(ns.getServerMoneyAvailable(targetName));
        maxMoney = Math.floor(ns.getServerMaxMoney(targetName));


        weakenBoolean = (Math.floor(currentSecurityLvl) === Math.floor(minSecurityLvl));
        growBoolean = (Math.floor(currentMoney) === Math.floor(maxMoney));
        notPrepped = !(weakenBoolean && growBoolean);

        /*const growTime = afterGrow-beforeGrow;
        const weakTime = afterWeaken-beforeWeaken;*/
        /*
        ns.print("weakTime: "+weakTime+" ms");
        ns.print("growTime: "+growTime+" ms");*/
        await ns.sleep(20);//
    }
    ns.print("Finished prepperNew()");
}

function growServerNew(ns, targetName){
    // returns the wait time until calling next weaken
    let growThreads = Math.ceil(ns.formulas.hacking.growThreads(ns.getServer(targetName),ns.getPlayer(),ns.getServerMaxMoney(targetName),1));
    let serverRunningScriptFromList = nukableServers(ns);
    let growTime = ns.formulas.hacking.growTime(ns.getServer(targetName),ns.getPlayer());
    let weakenTime = ns.formulas.hacking.weakenTime(ns.getServer(targetName),ns.getPlayer());
    let hackTime = ns.formulas.hacking.hackTime(ns.getServer(targetName),ns.getPlayer());
    let scriptRam = ns.getScriptRam(GROWSCRIPT);
    let DEBUGgrowThreads = 0;
    //ns.print("need to run "+growThreads+" to get server to max cash again!")
    //currentMoney = Math.floor(ns.getServerMoneyAvailable(bestServer));
    //ns.print("cash is before at "+currentMoney);
    ns.print("(growServerNew) Available growThreads across all servers: " + getAllAvailableThreads(ns, ns.getScriptRam(GROWSCRIPT)));
    ns.print("(growServerNew) Needed threads: "+growThreads+" to grow "+targetName+" to maxcash "+ns.getServerMaxMoney(targetName));

    for(const serverRunningScriptFrom of serverRunningScriptFromList){ // find a server we can run a growThread on...
        let serverRunningScriptFromCores = ns.getServer(serverRunningScriptFrom).cpuCores;
        growThreads = Math.ceil(ns.formulas.hacking.growThreads(ns.getServer(targetName),ns.getPlayer(),ns.getServerMaxMoney(targetName),serverRunningScriptFromCores));
        if (growThreads <= 0){
            /* ns.print("Need to run 0 threads to get server to max money...")
             ns.print("OR we just finished starting all threads needed to get server to max money again!")*/
            break;
        }

        if(!(ns.scp(GROWSCRIPT, serverRunningScriptFrom))){
            continue;
        } // if we can't copy files to this server, try the next one

        /*this function should only be ran and do the first iteration of loop
       once the server is prepped, that is, at max cash and min security. So, growThreads will not be so large it cant
        grow server. Then, the hacking function will have to hack only to an extent we have threads to grow later! */
        growTime = ns.formulas.hacking.growTime(ns.getServer(targetName),ns.getPlayer());
        weakenTime = ns.formulas.hacking.weakenTime(ns.getServer(targetName),ns.getPlayer());
        hackTime = ns.formulas.hacking.hackTime(ns.getServer(targetName),ns.getPlayer());
        scriptRam = ns.getScriptRam(GROWSCRIPT);
        let serverRunningScriptFromRAM = ns.getServerMaxRam(serverRunningScriptFrom) - ns.getServerUsedRam(serverRunningScriptFrom);

        if(serverRunningScriptFrom === "home"){
            serverRunningScriptFromRAM -= FREERAMONMAIN;
        }

        let maxThreadsOnServerRunningScriptFrom = Math.floor( serverRunningScriptFromRAM/scriptRam);
        if(scriptRam === 0){
            scriptRam = 2;
        }

        if(maxThreadsOnServerRunningScriptFrom <= 0){
            continue;
        }

        if(maxThreadsOnServerRunningScriptFrom >= growThreads){
            maxThreadsOnServerRunningScriptFrom = growThreads;
        }

        let returnval = ns.exec(GROWSCRIPT,serverRunningScriptFrom,maxThreadsOnServerRunningScriptFrom,targetName);
        //ns.print("returnval === "+returnval);
        if(returnval === 0){

            continue;
        }
        //ns.print("ran "+maxThreadsOnServerRunningScriptFrom+" growThreads on "+serverRunningScriptFrom+" to grow "+targetName);
        DEBUGgrowThreads += maxThreadsOnServerRunningScriptFrom;
        growThreads -= maxThreadsOnServerRunningScriptFrom;
        /*
        if(returnval !== 0){
            ns.print("ran " + growThreads +" growThreads");
            await ns.sleep(1000);
            ns.print("G");

            break;
        }*/
    } // run growThread
    //ns.print("In total ran: "+DEBUGgrowThreads+" growThreads");
    return growTime;
}

function totalRam(ns) {
    let serverList = nukableServers(ns);
    let serverRam = 0;
    let totalRam = 0;

    for (const server of serverList) {
        serverRam = ns.getServerMaxRam(server);
        totalRam += serverRam;
        //nextLvlRam = serverRam*2;
        // ns.print("server name: " + server);
    }
    return totalRam;

}