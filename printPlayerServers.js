import {listPlayerServers} from "./lib.js";
/** @param {NS} ns */
export async function main(ns) {
    for(let name of listPlayerServers(ns)){
        ns.tprint(name);
    }
}