/** @param {NS} ns **/
export async function main(ns) {
  // Use: run threads-on-server.js <hostname>
  // If no hostname given, it uses the current server.
  const host = ns.args[0] || ns.getHostname();

  const procs = ns.ps(host);
  let total = 0;

  for (let i = 0; i < procs.length; i++) {
    total += procs[i].threads;
  }
  for (let i = 0; i < procs.length; i++) {
    ns.tprint(`- ${procs[i].filename}: ${procs[i].threads} threads (pid ${procs[i].pid})`);
  }
  ns.tprint(`${host}: ${total} threads total`);
}
