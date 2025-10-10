import {netscan} from "@/lib";

const MSG  ="19dfj3l1nd.msg";


// noinspection JSUnusedGlobalSymbols
/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.clearLog();
    let allServers = netscan(ns);
    for(const server of allServers) {
        if(ns.fileExists(MSG,server)){
            ns.tprint(server);
        }
    }
}