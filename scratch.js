// noinspection JSUnusedGlobalSymbols
import {findBestServer, threadsPerScript} from "@/batchController";
import {nukableServers} from "@/lib";

/** @param {import(".").NS} ns */
export async function main(ns) {
    /*
    ns.tprint(ns.getScriptLogs("weakenBatch.js", "home", ["omega-net"]));
    ns.getRunningScript();
     */
    ns.formulas.hacking.hackPercent()
    ns.formulas.hacking.hackChance()
    ns.formulas.hacking.hackExp()
    ns.formulas.hacking.hackTime()
    ns.hackAnalyze()
    ns.hackAnalyzeChance()
    ns.hackAnalyzeSecurity() // security increase for hackThreads
    ns.hackAnalyzeThreads()
    ns.getPlayer().karma
    ns.getBitNodeMultipliers().ServerWeakenRate
    ns.getBitNodeMultipliers().
    ns.formulas.hacking.weakenTime()
    ns.weakenAnalyze()
    ns.getWeakenTime()

    ns.formulas.hacking.growThreads()
    ns.formulas.hacking.growTime()
    ns.formulas.hacking.growPercent() // output: growth multiplier constant
    ns.growthAnalyze() // input: target, multiplier to grow by, and cores. output: threads needed to grow server by multiplier amount
    ns.growthAnalyzeSecurity() // input: output: how much will security increase on target after we grew it with x threads?
    ns.getGrowTime() // output: How much time does it take to run a thread of grow() against this server?
    ns.getServerGrowth() // output: how much does the server increase from grow? parameter

    /*
    * It starts by weakening. By the time the weakening is done, the grow should also be done. By the time the grow is done, the hack should also be done with about 5ms margin maybe
    * Weakening decreases security
    * Growing increases security and increases cash
    * Hacking increases security and decreases cash
    *
    * Function to get the time it will take to fulfill necessary amount of weaken threads to get security down to minimum
    *
    * Function to get the time it will take to fullfill necessary amount of grow threads to get money to max
    * Growing by x threads will increase cash to max and increase security to y
    *
    * Function to get the time it will take to fullfill necessary amount of hack threads to get all money from the server
    * hacking
    *
    * */

    /*
    * If weakTime >
    *
    *
    *
    * */


    ns.nextPortWrite()
    ns.tryWritePort()
    ns.writePort()
}



//**********************************************************************************************************************

    //old loop inside weakenServer in batchController.js to execute an exact amount of threads needed to weaken instead of just using all threads across every server
    do {
        //let securityDecrease = ns.exec(WEAKENANALYZESCRIPT, serverName); //RAM cost: 1 GB'
        let securityDecrease = 0.05;
        let availableThreads = getAllAvailableThreads(ns, ns.getScriptRam(WEAKENSCRIPT));
        if (availableThreads === 0) {
            ns.print("....but doing nothing since there are no threads available!");
            await ns.sleep(MILLIS);
            break;
        }
        ns.print("Weakening....");
        // Returns the security decrease that would occur if a weaken with this many threads happened.*/
        //minSecurityLvl = currentSecurityLvl-securityDecrease*x;
        //let requiredThreads=((minSecurityLvl-currentSecurityLvl)/-securityDecrease)

        // maybe check in for loop so we have requiredThreads of computing power and if not, just use max?
        // let maxThreadsAvailable = someFunction(ns);

        let requiredThreads = Math.ceil(1.25 * (currentSecurityLvl - minSecurityLvl) / (securityDecrease));//Threads of script i need to get security down to zero.
        ns.print("Need to create " + requiredThreads + " threads to decrease security by " + requiredThreads * securityDecrease);
        ns.print("available threads across all servers: " + availableThreads);
        ns.print("Currently weakening: " + serverName);

        for (let i = 0; i < requiredThreads; i++) {// should execute requiredThread amount of weaken threads!
            if (i > allServers.length - 1) {
                break; // fix allservers[i] =undefined
            }
            let threads = threadsPerScript(ns, allServers[i], WEAKENSCRIPT); // how many threads can i spawn of this script on this server?
            if (threads >= 1) {//If there are 0 threads on this server to use, we can't execute anything...
                if (requiredThreads < threads) {// if we need less threads than the max amount we can execute on this server....
                    ns.exec(WEAKENSCRIPT, allServers[i], requiredThreads, serverName);//only execute the needed amount of threads needed!
                    i = requiredThreads;// and finish the loop.
                } else {
                    ns.exec(WEAKENSCRIPT, allServers[i], threads, serverName);//else execute as many threads as we can on this server
                    requiredThreads = requiredThreads - threads;// and update the amount of threads we have left to execute
                    //maybe this won't work later since it will prefer to use early in the list servers but they might have 0 ram?
                }
            } else {// so since there are 0 threads, display some debug info
                ns.print("You got into the else statement in weakenServer so there was less than 1 thread available on the server: " + serverName);
                let serverRam = ns.getServerMaxRam(allServers[i]) - ns.getServerUsedRam(allServers[i]);
                ns.print(allServers[i] + " RAM available: " + serverRam);
            }
            await ns.sleep(MILLIS);
        }
        await ns.sleep(MILLIS);
        currentSecurityLvl = ns.getServerSecurityLevel(serverName);
        minSecurityLvl = ns.getServerMinSecurityLevel(serverName);
    } while (currentSecurityLvl > minSecurityLvl);

//**********************************************************************************************************************




//**********************************************************************************************************************
//old code within growServer to grow server money by an exact, calculated amount.
    let currentMoney = ns.getServerMoneyAvailable(serverName);
    let maxMoney = ns.getServerMaxMoney(serverName);

    if ((currentMoney === 0)) {// avoid division by infinity and crash by setting currentMoney to the lowest available number
        currentMoney = 1 /Number.MAX_SAFE_INTEGER;
    }
    let growthFactorNeeded = maxMoney / currentMoney;



    let requiredThreads = Math.ceil(1.25 * ns.growthAnalyze(serverName, growthFactorNeeded, 1));// we need this many threads to grow server to full amount
    // for the last option, notice that there is no way to get amount of cores a server has at the moment? Maybe we get it later.
    for (let i = 0; i < requiredThreads; i++) {
        //ns.print("Growing....");
        if (i > allServers.length - 1) {
            ns.print("(growServer) (DEBUG) i > allServers.length - 1");
            ns.print("i==" + i + " > allServers.length-1 == ");
            ns.print(" > allServers.length-1 == " + allServers.length - 1);
            await ns.sleep(MILLIS);
            break; // fix allservers[i] =undefined
        }
        //ns.print("allServers["+i+"]:"+allServers[i]);
        //ns.print("value of i in growServer:"+i)
        let threads = threadsPerScript(ns, allServers[i], GROWSCRIPT);// how many threads of grow can we run on this server?

        if (threads >= 1) {//If there are 0 threads on this server to use, we can't execute anything...
            if (requiredThreads < threads) {// if we need less threads than the max amount we can execute on this server....
                ns.exec(GROWSCRIPT, allServers[i], requiredThreads, serverName);//only execute the amount of threads needed!
                i = requiredThreads;// and finish the loop.
                ns.print("...exec() growscript! (growServer)");
            } else {
                //ns.print("....doing nothing since there are no threads available! (growServer) 0");
                ns.exec(GROWSCRIPT, allServers[i], threads, serverName);
                requiredThreads = requiredThreads - threads;
                break;
            }
        } else {// so since there are 0 threads, display some debug info
            /* ns.print("You got into the else statement in growServer so there was less than 1 thread available on the server: " + serverName);
             let serverRam = ns.getServerMaxRam(allServers[i]) - ns.getServerUsedRam(allServers[i]);
             ns.print(allServers[i] + " RAM available: " + serverRam);*/
            //ns.print("....doing nothing since there are no threads available!(growServer) 1");

        }
        await ns.sleep(MILLIS);
    }
//**********************************************************************************************************************




    /*
    * shareController.js
scp: Warning: share.js was overwritten on global-pharm
exec: Cannot run share.js (t=1) on global-pharm. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
getServerMaxRam: returned 64.00GB
getServerUsedRam: returned 64.00GB
scp: Copied file share.js from home to unitalife
scp: Warning: share.js was overwritten on unitalife
exec: Cannot run share.js (t=1) on unitalife. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
getServerMaxRam: returned 16.00GB
getServerUsedRam: returned 16.00GB
scp: Copied file share.js from home to omnia
scp: Warning: share.js was overwritten on omnia
exec: Cannot run share.js (t=1) on omnia. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
getServerMaxRam: returned 0.00GB
getServerUsedRam: returned 0.00GB
scp: Copied file share.js from home to deltaone
scp: Warning: share.js was overwritten on deltaone
exec: Cannot run share.js (t=1) on deltaone. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
getServerMaxRam: returned 64.00GB
getServerUsedRam: returned 64.00GB
scp: Copied file share.js from home to univ-energy
scp: Warning: share.js was overwritten on univ-energy
exec: Cannot run share.js (t=1) on univ-energy. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
getServerMaxRam: returned 16.00GB
getServerUsedRam: returned 16.00GB
scp: Copied file share.js from home to solaris
scp: Warning: share.js was overwritten on solaris
exec: Cannot run share.js (t=1) on solaris. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
getServerMaxRam: returned 0.00GB
getServerUsedRam: returned 0.00GB
scp: Copied file share.js from home to defcomm
scp: Warning: share.js was overwritten on defcomm
exec: Cannot run share.js (t=1) on defcomm. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
getServerMaxRam: returned 0.00GB
getServerUsedRam: returned 0.00GB
scp: Copied file share.js from home to icarus
scp: Warning: share.js was overwritten on icarus
exec: Cannot run share.js (t=1) on icarus. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
getServerMaxRam: returned 0.00GB
getServerUsedRam: returned 0.00GB
scp: Copied file share.js from home to zeus-med
scp: Warning: share.js was overwritten on zeus-med
exec: Cannot run share.js (t=1) on zeus-med. This script requires 4.00GB of RAM.
sleep: Sleeping for 0.100 seconds.
    * */


/*
export async function hackServer(ns, serverName) {
    /*
    *
    * Hack serverName to max cash/2 ? maybe construct it so its always hack - weak - grow but they all finish after one another?
    *
    * if Formulas.Exe exists, calc the amount of threads necessary instead.
    * Apparently not native function? Just hack with the full might of all threads then...
    *
    * */
//ns.print("Hacking (function called)....");
for (const server of listPlayerServers(ns)) {
    if (server === serverName) {
        ns.print("debug: you shouldn't be seeing this. It means best server to hack was one of your own servers! ");
        /*const elapsedMs = performance.now() - start;
        ns.print(`Elapsed: ${(elapsedMs / 1000).toFixed(3)}s`);*/
        return;
    }
}
//hacks target serverName with all the RAM we can muster across ALL owned + rooted servers!
let allServers = nukableServers(ns);
let threads;
let server = ns.getServer(serverName);
let player = ns.getPlayer();
for (let i = 0; i < allServers.length - 1; i++) {
    //ns.print("Hacking (loop)....");
    threads = threadsPerScript(ns, allServers[i], HACKSCRIPT);//gives threads of HACKSCRIPT we can run on current looped over server given current ram on said server!
    if (threads === 0) {
        //ns.print("No threads to use in Hacking (for loop) ....");
        continue;
    }
    /*
    * copy over HACKSCRIPT....
    * */
    ns.scp(HACKSCRIPT, allServers[i], "home");
    /*
    * hack target serverName from current looped over server
    * with threads amount of threads (currently all available)
    * using HACKSCRIPT
    * */
    ns.exec(HACKSCRIPT, allServers[i], threads, serverName);
    /*
    const elapsedMs = performance.now() - start;
    ns.print(`Elapsed: ${(elapsedMs / 1000).toFixed(3)}s`);
     */
    server = ns.getServer(serverName);
    player = ns.getPlayer();
    if (ns.fileExists(FORMULAS)) {
        ns.print("Time to hack: " + ns.formulas.hacking.hackTime(server, player) * 0.001 / 60);
    }
    await ns.sleep(MILLIS);
}

if (ns.fileExists(FORMULAS)){
    return ns.formulas.hacking.hackTime(server,player)
}

}*/


// Returns a weight that can be used to sort servers by hack desirability
function Weight(ns, server) {
    if (!server) return 0;

    // Don't ask, endgame stuff
    if (server.startsWith('hacknet-node')) return 0;

    // Get the player information
    let player = ns.getPlayer();

    // Get the server information
    let so = ns.getServer(server);

    // Set security to minimum on the server object (for Formula.exe functions)
    so.hackDifficulty = so.minDifficulty;

    // We cannot hack a server that has more than our hacking skill so these have no value
    if (so.requiredHackingSkill > player.skills.hacking) return 0;

    // Default pre-Formulas.exe weight. minDifficulty directly affects times, so it substitutes for min security times
    let weight = so.moneyMax / so.minDifficulty;

    // If we have formulas, we can refine the weight calculation
    if (ns.fileExists('Formulas.exe')) {
        // We use weakenTime instead of minDifficulty since we got access to it,
        // and we add hackChance to the mix (pre-formulas.exe hack chance formula is based on current security, which is useless)
        weight = so.moneyMax / ns.formulas.hacking.weakenTime(so, player) * ns.formulas.hacking.hackChance(so, player);
    }
    else
        // If we do not have formulas, we can't properly factor in hackchance, so we lower the hacking level tolerance by half
    if (so.requiredHackingSkill > player.skills.hacking / 2)
        return 0;

    return weight;
}

for(const serverRunningScriptFrom of serverRunningScriptFromList) { // find a server we can run a weakThread on...


    if(!(ns.scp(WEAKENSCRIPT, serverRunningScriptFrom))){
        continue;
    } // if we can't copy files to this server, try the next one

    growTime = ns.formulas.hacking.growTime(ns.getServer(targetName),ns.getPlayer());
    weakenTime = ns.formulas.hacking.weakenTime(ns.getServer(targetName),ns.getPlayer());
    hackTime = ns.formulas.hacking.hackTime(ns.getServer(targetName),ns.getPlayer());
    scriptRam = Math.max(ns.getScriptRam(GROWSCRIPT),ns.getScriptRam(WEAKENSCRIPT),ns.getScriptRam(HACKSCRIPT));

    // need to calc how many threads to execute to weaken it back to 0

    maxThreads = totalRam(ns)/scriptRam
    let weakenThreads = Math.round(maxThreads/3);


    let returnval = ns.exec(WEAKENSCRIPT, serverRunningScriptFrom,weakenThreads,targetName); // how many weakThreads to run?

    waitTimeHack = weakenTime-hackTime

    if(returnval !== 0){
        break;
    }

}


/*
        for(const serverRunningScriptFrom of serverRunningScriptFromList){ // find a server we can run a growThread on...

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
*/

export async function prepServer(ns, serverName) {
    /*
    *
    * Shotgun prepper atm: if server is not at min security, run weaken with every thread i can muster until it is min security.
    * Then grow with every thread i can muster
    * then weaken again until min security
    * then server is prepped.
    *
    * */

    ns.print("Prepping (function called)....");
    let currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(serverName));
    //let maxSecurityLvl = ns.getServerMaxSecurityLevel(serverName);
    let minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(serverName));
    let currentMoney = Math.floor(ns.getServerMoneyAvailable(serverName));
    let maxMoney = Math.floor(ns.getServerMaxMoney(serverName));
    let serverPrepped = (currentMoney === maxMoney) && (currentSecurityLvl === minSecurityLvl);
    let memPerThreadWeaken = ns.getScriptRam(WEAKENSCRIPT, "home");
    let memPerThreadGrow = ns.getScriptRam(GROWSCRIPT, "home");
    let weakenFlag = false;
    let growFlag = false;
    let weakenBoolean;
    let growBoolean;

    let weakenTime = -1;
    let growTime = -1;

    //let counter = 0;
    while (!serverPrepped) {

        /*
        * Is the server at min security and max cash? if it is, serverPrepped === true
        * these statements calculate that boolean.
        * */
        weakenBoolean = (Math.floor(currentSecurityLvl) === Math.floor(minSecurityLvl));
        growBoolean = (Math.floor(currentMoney) === Math.floor(maxMoney));
        serverPrepped = weakenBoolean && growBoolean;

        //ns.print("Prepping (main loop)....");

        /*
        * Only run weaken and grow scripts if there is threads that is memory to run it with.
        * */
        if (!((getAllAvailableThreads(ns, memPerThreadWeaken) === 0) && (getAllAvailableThreads(ns, memPerThreadGrow) === 0))) {
            /*ns.print("Prepping (main loop)....");
            ns.print("(Prepping main loop)Threads available if all grow: " + (getAllAvailableThreads(ns, memPerThreadGrow)));
            ns.print("(Prepping main loop)Threads available if all weaken: " + getAllAvailableThreads(ns, memPerThreadWeaken));*/
        } else {
            ns.print("(Prepping main loop) No memory for threads available...");
            await ns.sleep(TENS);
        }

        /*ns.print("prepping...")
        ns.print("running weakenServer("+ns+","+ serverName+")");*/
        if ((!(getAllAvailableThreads(ns, memPerThreadWeaken) === 0)) && (!weakenBoolean)) {
            weakenTime = await weakenServer(ns, serverName);
            weakenFlag = true;
        } /* weaken if there are resources and server isnt at min security*/
        // ns.print(" ran weakenServer("+ns+","+ serverName+")");
        /*ns.print("prepping...")*/
        if ((!(getAllAvailableThreads(ns, memPerThreadGrow) === 0)) && (!growBoolean)) {
            ns.print("Calling await growServer(ns, serverName)");
            growTime = await growServer(ns, serverName);
            growFlag = true;
        } /* grow if there are resources and server isn't at max cash. */
        //ns.print(" ran growServer("+ns+","+ serverName+")");

        /*
        * Update the values for next iteration of the loop
        * serverName should perhaps be refactored as "targetServer"?
        * Round was necessary to prevent stuff like currentval === 25.0001 != targetval = 25.0
        * floating point pitfalls
        * */
        currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(serverName));
        minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(serverName));
        currentMoney = Math.floor(ns.getServerMoneyAvailable(serverName));
        maxMoney = Math.floor(ns.getServerMaxMoney(serverName));
        ns.print(" ");
        ns.print(serverName + " Server prep status: ");
        ns.print("currentMoney ===          " + currentMoney);
        ns.print("maxMoney ===              " + maxMoney);
        ns.print("currentSecurityLvl ===        " + currentSecurityLvl);
        ns.print("minSecurityLvl ===            " + minSecurityLvl);
        ns.print("serverPrepped ===             " + serverPrepped);
        ns.print("If -1 it means formulas.exe not unlocked yet");
        let server = ns.getServer(serverName);
        let player = ns.getPlayer();
        /*let growTime = -1;
        let weakenTime = -1;
        let hackTime = -1;*/

        if (ns.fileExists(FORMULAS)) {
            growTime = ns.formulas.hacking.growTime(server, player);
            weakenTime = ns.formulas.hacking.weakenTime(server, player);
        }
        else {
            weakenTime = ns.getWeakenTime(serverName);
            //growTime = ns.growTime(server, player);
            //hackTime = ns.hackTime(server, player);
        }
        ns.print("time to weaken (ms): " + weakenTime);
        ns.print("time to grow (ms): " + growTime);
        ns.print("time to weaken (min): " + weakenTime * 0.001 / 60);
        ns.print("time to grow (min): " + growTime * 0.001 / 60);
        //ns.print("time to hack (min): " + hackTime * 0.001 / 60);

        if (weakenFlag) {
            ns.print("Last op: Weakened             ");
            weakenFlag = false;
        }
        if (growFlag) {
            ns.print("Last op: grow            ");
            growFlag = false;
        }
        /*const elapsedMs = performance.now() - start;
        ns.print(`Elapsed: ${(elapsedMs / 1000).toFixed(3)}s`);*/

        await ns.sleep(MILLIS);
    }
    ns.print("Server prepped!");
}

export async function weakenServer(ns, serverName) {
    /*
    *
    * Shotgun weakener: Controller that copies over and runs script to hack serverName using every nukable server i have + my own servers
    * Will leave FREERAMONMAIN amount room for other scripts on server "main".
    *   Update for Formulas.exe
    * */
    ns.print("weakenServer (function called)....");
    let allServers = nukableServers(ns);
    let threads;
    for (let i = 0; i < allServers.length - 1; i++) {
        /*
        * use all threads to weaken
        * */
        threads = threadsPerScript(ns, allServers[i], WEAKENSCRIPT);//gives threads of WEAKENSCRIPT we can run on current looped over server given current ram on said server!
        //ns.print("( weakenServer() ) threads === " + threads);
        if (threads === 0) {
            //ns.print("( weakenServer() )(threads === 0) === TRUE, continuing.");
            continue;
        }
        //ns.print("Weakening (for loop) ....");
        //ns.print("(Weakening) executing " + threads + " on server " + allServers[i] + " to weaken server " + serverName + " available threads across all servers: " + getAllAvailableThreads(ns, memPerThread));

        ns.scp(WEAKENSCRIPT, allServers[i], "home");

        let execReturnVal = await ns.exec(WEAKENSCRIPT, allServers[i], threads, serverName);
        if (execReturnVal === null) {
            //ns.print("Failed to execute");
            //ns.print("(Weakening) Failed to execute WEAKENSCRIPT with threads: " + threads + " on server " + allServers[i] + " to weaken server " + serverName + " available threads across all servers: " + getAllAvailableThreads(ns, memPerThread));

        }
        await ns.sleep(MILLIS);
    }

    if (ns.fileExists(FORMULAS)){
        let server = ns.getServer(serverName);
        let player = ns.getPlayer();
        return ns.formulas.hacking.weakenTime(server,player)
    }

    /*const elapsedMs = performance.now() - start;
    ns.print("weakenServer() about to end...");
    ns.print(`Elapsed: ${(elapsedMs / 1000).toFixed(3)}s`);*/
}

export async function growServer(ns, serverName) {
    /*
    *
    * Shotgun grower: Will use every thread i can use across all servers to grow serverName money.
    * in lieu of formulas.exe: rewrite to only grow the server by amount necessary to reach maxmoney so i do not have to
    * run super ultra long weaken - grow - weaken - hack cycles? Its like 1h per cycle atm so 4h between cashouts!
    *
    * */
    ns.print("growServer (function called)....");
    let currentSecurityLvl = Math.floor(ns.getServerSecurityLevel(serverName));
    //const maxSecurityLvl = 100;
    let minSecurityLvl = Math.floor(ns.getServerMinSecurityLevel(serverName));

    if (!(currentSecurityLvl > minSecurityLvl)) {
        //ns.print("!(currentSecurityLvl > minSecurityLvl) === TRUE");
        // redundancy check. Don't grow the server if security isn't at minimum!
        let allServers = nukableServers(ns); // fix so it returns only usable servers
        let threads;

        let memPerThread;
        let server;
        let player =ns.getPlayer();
        let maxAvailableThreads;
        let serverAvailableRam;
        let CORES = 1;
        let targetMoney = Math.floor(ns.getServerMaxMoney(serverName));
        let neededThreads = ns.formulas.hacking.growThreads(ns.getServer(serverName),player, targetMoney, CORES);
        ns.print("targetMoney: " + targetMoney);
        for (let i = 0; i < allServers.length - 1; i++) {
            if(neededThreads <= 0){
                ns.print("Finished creating needed grow threads!");
                break;
            }
            memPerThread = ns.getScriptRam(GROWSCRIPT, serverName); // only used for a status message, deprecated?
            server = ns.getServer(allServers[i]);
            player = ns.getPlayer();
            serverAvailableRam = (server.maxRam - server.ramUsed);
            maxAvailableThreads = Math.floor(serverAvailableRam / memPerThread);
            //ns.print("maxAvailableThreads === " + maxAvailableThreads);
            if (!ns.fileExists(FORMULAS)) {
                threads = threadsPerScript(ns, allServers[i], GROWSCRIPT);//gives threads of GROWSCRIPT we can run on current looped over server given current ram on said server!
            } // use all threads available before formulas.exe
            else {
                //ns.print("ns.fileExists(FORMULAS) === TRUE");
                //ns.print("threads = ns.formulas.hacking.growThreads(server, player, targetMoney, CORES);");
                CORES = server.cpuCores;
                threads = ns.formulas.hacking.growThreads(server, player, targetMoney, CORES);
                //ns.print("threads === " + threads);
            } // only use the required threads after formulas.exe to not raise security level to 99
            if(threads >= maxAvailableThreads) {
                /*ns.print(" ");
                ns.print("(threads >= maxAvailableThreads) === TRUE");
                ns.print("maxAvailableThreads === " + maxAvailableThreads + " on server " + allServers[i]);
                ns.print("serverAvailableRam === " + serverAvailableRam);
                */threads = maxAvailableThreads;/*
                ns.print("threads = maxAvailableThreads");
                ns.print(" ");*/

            }
            if (threads === 0) {
                continue;
            } // if the server looped over now has no resources to weaken target server, don't try to run anything on it.
            //ns.print("Growing (for loop) ....");
            //ns.print("(Growing) executing " + threads + " on server " + allServers[i] + " to grow server " + serverName + " available threads across all servers: " + getAllAvailableThreads(ns, memPerThread));

            ns.scp(GROWSCRIPT, allServers[i], "home");
            let execReturnVal = ns.exec(GROWSCRIPT, allServers[i], threads, serverName);



            //ns.print(execReturnVal);
            if (execReturnVal === 0) {
                ns.print("Failed to execute");
                ns.print("(Growing) Failed to execute GROWSCRIPT with threads: " + threads + " on server " + allServers[i] + " to weaken server " + serverName + " available threads across all servers: " + getAllAvailableThreads(ns, memPerThread));

            }
            else{
                neededThreads -= threads;
                ns.print("Created " + threads+" growThreads. Need to create "+neededThreads+ " more");
                //await ns.sleep(TENS/10);
            }
            await ns.sleep(MILLIS);
        }

        if (ns.fileExists(FORMULAS)){
            server = ns.getServer(serverName);
            player = ns.getPlayer();
            ns.print("growTime: "+ns.formulas.hacking.growTime(server,player)); //likely growtime for one thread
            ns.print("growThreads: "+ns.formulas.hacking.growThreads(server,player, targetMoney, CORES));
            ns.print("availableThreads: "+getAllAvailableThreads(ns, memPerThread));
            return ns.formulas.hacking.growTime(server,player)
        }

        ns.print("growServer() about to end...");
        /*const elapsedMs = performance.now() - start;
        ns.print(`Elapsed: ${(elapsedMs / 1000).toFixed(3)}s`);*/
    }
    else{
        /*ns.print("!(currentSecurityLvl > minSecurityLvl) === FALSE");
        ns.print("growServer() called but not finished weakened! Odd? Sleeping for 10s so you can catch this.");
        */
        //await ns.sleep(TENS);

    }
}

/*
export async function findHighestMoneyServer(ns) {
    // finds the server that currently has the highest amount of money.
    let highestMoneyServerName;
    let highestMoneyAmount = 0;
    let allServers = hackableServers(ns);
    allServers.shift(); // so we exclude home.
    for (let serverName of allServers) {
        let serverMoneyAmount = ns.getServerMoneyAvailable(serverName);
        if (highestMoneyAmount < serverMoneyAmount) {
            highestMoneyServerName = serverName
            highestMoneyAmount = serverMoneyAmount;
        }
        await ns.sleep(MILLIS);
    }
    if(highestMoneyAmount === 0) {// if the highest money amount a server has is 0...
        ns.print("It seems like all servers are out of available money... finding server with max potential money!")
        for (let serverName of allServers) {// find the server with the highest potential money amount!
            let serverMaxMoneyAmount = ns.getServerMaxMoney(serverName);
            if (highestMoneyAmount < serverMaxMoneyAmount) {
                highestMoneyServerName = serverName;
                highestMoneyAmount = serverMaxMoneyAmount;
            }
            await ns.sleep(MILLIS);
        }
    }
    ns.print("Server name: "+highestMoneyServerName);
    ns.print("Max money: "+ns.getServerMaxMoney(highestMoneyServerName));
    ns.print("Current money: "+ns.getServerMoneyAvailable(highestMoneyServerName));
    return highestMoneyServerName;
}*/

/*
export async function copyBatchFilesToAllServers(ns) {
    let allServers = usableServers(ns);
    allServers.shift();
    for (let serverName of allServers) {
        ns.scp(HACKSCRIPT, serverName);
        ns.scp(WEAKENSCRIPT, serverName);
        ns.scp(GROWSCRIPT, serverName);
        ns.scp(WEAKENANALYZESCRIPT, serverName);
        ns.scp(SHARESCRIPT, serverName);
        await ns.sleep(MILLIS);
    }
}*/