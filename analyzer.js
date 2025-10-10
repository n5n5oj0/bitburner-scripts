import { FileHandler } from "./fileHandler.js";
import { hackableServers } from "./lib.js";

/** @param {NS} ns */
export async function main(ns) {
  await analyzeAll(ns);
  await analyzeHackable(ns);
  //
}

function netscan(ns) {
  let hosts = new Set(["home"]);
  hosts.forEach(h => { ns.scan(h).forEach(n => hosts.add(n)); });
  return Array.from(hosts);
}

export async function analyzeAll(ns) {
  //ns.tprint("analyzer ran!");
  let servers = netscan(ns);
  let mil = 1000000;
  let growth = 1.03;
  let weakenThreads = 1;
  let growThreads = 1;
  let hackThreads = 1;
  let fileHandler = new FileHandler(ns, "allServersAnalyzed.txt");
  fileHandler.clear();
  let arrayArray = new Array();
  let array = new Array()
  array.push("0 serverName: Name of server");
  array.push("1 ServerMaxMoney > ServerMoneyAvailable: Use this field to easily see if server should be grow()ed");
  array.push("2 ServerMaxMoney: Get the maximum money available on a server.");
  array.push("3 ServerMoneyAvailable: Get money available on a server.");
  array.push("4 hackAnalyze: Get the part of money stolen with a single thread.");
  array.push("5 growthAnalyze: Calculate the number of grow threads needed for a given multiplicative growth factor.");
  array.push("6 weakenAnalyze: Predict the effect of weaken.");
  array.push("7 growthAnalyzeSecurity: Calculate the security increase for a number of grow threads.");
  array.push("8 hackAnalyzeSecurity: Get the security increase for a number of threads.");
  array.push("9 BaseSecurityLevel: Get the base security level of a server.");
  array.push("10 MinSecurityLevel: Returns the minimum security level of the target server.");
  array.push("11 ServerSecurityLevel: Get server security level.");
  array.push("12 ServerNumPortsRequired: Returns the number of open ports required to successfully run NUKE.exe on the specified server.");
  array.push("13 ServerRequiredHackingLevel: Returns the required hacking level of the target server.");

  arrayArray.push(array);
  for (let serverName of servers) {
    let array = new Array()
      array.push("0 serverName: " + serverName);
      array.push("1 ServerMaxMoney > ServerMoneyAvailable: " + (ns.getServerMaxMoney(serverName) > ns.getServerMoneyAvailable(serverName)));
      array.push("2 ServerMaxMoney: " + Math.round(ns.getServerMaxMoney(serverName) / mil) + "m");
      array.push("3 ServerMoneyAvailable: " + Math.round(ns.getServerMoneyAvailable(serverName) / mil) + "m");
      array.push("4 hackAnalyze: " + ns.hackAnalyze(serverName) + "% per thread");
      array.push("5 growthAnalyze: " + ns.growthAnalyze(serverName, growth) + " threads needed for factor " + growth);
      array.push("6 weakenAnalyze: " + ns.weakenAnalyze(weakenThreads) + " security decrease for " + weakenThreads + " threads");
      array.push("7 growthAnalyzeSecurity: " + ns.growthAnalyzeSecurity(growThreads) + " security increase per growth thread");
      array.push("8 hackAnalyzeSecurity: " + ns.hackAnalyzeSecurity(hackThreads) + " security increase per thread");
      array.push("9 BaseSecurityLevel: " + ns.getServerBaseSecurityLevel(serverName));
      array.push("10 MinSecurityLevel: " + ns.getServerMinSecurityLevel(serverName));
      array.push("11 ServerSecurityLevel: " + ns.getServerSecurityLevel(serverName));
      array.push("12 ServerNumPortsRequired: " + ns.getServerNumPortsRequired(serverName) + " ports");
      array.push("13 ServerRequiredHackingLevel: Hack lvl "  + ns.getServerRequiredHackingLevel(serverName));

    arrayArray.push(array);
  }
  fileHandler.write(arrayArray);
}

export async function analyzeHackable(ns) {
  //ns.tprint("analyzer ran!");
  let mil = 1000000;
  let servers = hackableServers(ns);
  let growth = 1.03;
  let weakenThreads = 1;
  let growThreads = 1;
  let hackThreads = 1;
  let fileHandler = new FileHandler(ns, "hackableServersAnalyzed.txt");
  fileHandler.clear();
  let arrayArray = new Array();
  let array = new Array()
  array.push("0 serverName: Name of server");
  array.push("1 ServerMaxMoney > ServerMoneyAvailable: Use this field to easily see if server should be grow()ed");
  array.push("2 ServerMaxMoney: Get the maximum money available on a server.");
  array.push("3 ServerMoneyAvailable: Get money available on a server.");
  array.push("4 hackAnalyze: Get the part of money stolen with a single thread.");
  array.push("5 growthAnalyze: Calculate the number of grow threads needed for a given multiplicative growth factor.");
  array.push("6 weakenAnalyze: The security decrease that would occur if a weaken with this many threads happened.");
  array.push("7 growthAnalyzeSecurity: Calculate the security increase for a number of grow threads.");
  array.push("8 hackAnalyzeSecurity: Get the security increase for a number of threads.");
  array.push("9 BaseSecurityLevel: Get the base security level of a server.");
  array.push("10 MinSecurityLevel: Returns the minimum security level of the target server.");
  array.push("11 ServerSecurityLevel: Get server security level.");
  array.push("12 ServerNumPortsRequired: Returns the number of open ports required to successfully run NUKE.exe on the specified server.");
  array.push("13 ServerRequiredHackingLevel: Returns the required hacking level of the target server.");
  arrayArray.push(array);
  for (let serverName of servers) {
    let array = new Array()
    array.push("0 serverName: " + serverName);
    array.push("1 ServerMaxMoney > ServerMoneyAvailable: " + (ns.getServerMaxMoney(serverName) > ns.getServerMoneyAvailable(serverName)));
    array.push("2 ServerMaxMoney: " + Math.round(ns.getServerMaxMoney(serverName) / mil) + "m");
    array.push("3 ServerMoneyAvailable: " + Math.round(ns.getServerMoneyAvailable(serverName) / mil) + "m");
    array.push("4 hackAnalyze: " + ns.hackAnalyze(serverName) + "% per thread");
    array.push("5 growthAnalyze: " + ns.growthAnalyze(serverName, growth) + " threads needed for factor " + growth);
    array.push("6 weakenAnalyze: " + ns.weakenAnalyze(weakenThreads) + " security decrease for " + weakenThreads + " threads");
    array.push("7 growthAnalyzeSecurity: " + ns.growthAnalyzeSecurity(growThreads) + " security increase per growth thread");
    array.push("8 hackAnalyzeSecurity: " + ns.hackAnalyzeSecurity(hackThreads) + " security increase per thread");
    array.push("9 BaseSecurityLevel: " + ns.getServerBaseSecurityLevel(serverName));
    array.push("10 MinSecurityLevel: " + ns.getServerMinSecurityLevel(serverName));
    array.push("11 ServerSecurityLevel: " + ns.getServerSecurityLevel(serverName));
    array.push("12 ServerNumPortsRequired: " + ns.getServerNumPortsRequired(serverName) + " ports");
    array.push("13 ServerRequiredHackingLevel: Hack lvl "  + ns.getServerRequiredHackingLevel(serverName));

    arrayArray.push(array);
  }
  fileHandler.write(arrayArray);
}


