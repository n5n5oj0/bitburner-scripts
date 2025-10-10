import { FileHandler } from "./fileHandler.js";

/** @param {NS} ns */
export async function main(ns) {
  let servers = netscan(ns);
  let j = 0;
  let fileHandler = await new FileHandler(ns, "DeployerData.txt");
  fileHandler.clear();
  let arrayArray = new Array();
  for (let serverName of servers) {
    arrayArray[j] = threads(ns, ns.getServer(serverName));
    j++;
  }

  fileHandler.write(arrayArray);

}

function netscan(ns) {
  let hosts = new Set(["home"]);
  hosts.forEach(h => { ns.scan(h).forEach(n => hosts.add(n)); });
  return Array.from(hosts);
}

function threads(ns, server) {
  // Use: run threads-on-server.js <hostname>
  // If no hostname given, it uses the current server.
  // const host = ns.args[0] || ns.getHostname();
  //const host = ns.getHostname;
  //const procs = ns.ps(host);
  const host = server;
  ns.tprint("host: " + host)
  //const procs = ns.ps(server);
  const procs = server.ps;
  ns.tprint("procs: " + procs)
  let total = 0;
  let array = new Array();
  for (let i = 0; i < procs.length; i++) {
    total += procs[i].threads;
  }
  let i = 0;
  for (i = 0; i < procs.length; i++) {
    array[i] = (`- ${procs[i].filename}: ${procs[i].threads} threads (pid ${procs[i].pid})`);
  }
  array[i] = (`${host}: ${total} threads total`);
  return array;
}