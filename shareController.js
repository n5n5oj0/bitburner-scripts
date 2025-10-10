// noinspection JSUnusedGlobalSymbols
import {getAllAvailableThreads, nukableServers} from "@/lib";
import {threadsPerScript} from "@/batchController";

/*
*
* I need batchController to set a flag that it is done allocating for the current cycle before
* this app can take the rest of the ram before running it again. Right now, it eats up all ram/threads and leaves none
* for batchController.
*
*
*
* */




/** @param {import(".").NS} ns */
const SHARESCRIPT = "share.js";
const MILLIS = 10;
const TENS = 10000;
export async function main(ns) {
    let hosts = nukableServers(ns);
    let threads = (getAllAvailableThreads(ns, ns.getScriptRam(SHARESCRIPT)));
    let hasMemForShareScript = threads > 0;
    ns.ui.openTail();
    while(true){
        hosts = nukableServers(ns);
        for(const server of hosts){
            threads = threadsPerScript(ns, server, SHARESCRIPT);
            hasMemForShareScript = threads > 0;
            /*exec(
            script: string,
            hostname: string,
            threadOrOptions?: number | RunOptions,
            ...args: ScriptArg[],
            ): number

            scp(
            files: string | string[],
            destination: string,
            source?: string,
            ): boolean
            * */
            if(hasMemForShareScript){
                ns.scp("share.js",server,"home");
                ns.exec(SHARESCRIPT,server,threads);
            }
            await ns.sleep(MILLIS);
        }
        await ns.sleep(TENS);
    }
}