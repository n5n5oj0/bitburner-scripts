import { hackableServers } from "./lib.js";

/** @param {NS} ns */
export async function main(ns) {
 // ns.tprint(ns.getRunningScript("hack.js","n00dles"));
  ns.tprint(hackableServers(ns));
}