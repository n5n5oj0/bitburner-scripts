/** @param {NS} ns */
export async function main(ns) {
  let serverName = ns.args[0];
  let secLevel = !(ns.getServerSecurityLevel > ns.getServerMinSecurityLevel);
  let moneyLevel = !(ns.getServerMoneyAvailable < ns.getServerMaxMoney);
  while (true) {
    if (secLevel && moneyLevel) {
      try {
        await ns.hack(serverName);
      }
      catch (err) {
      }
      await ns.sleep(25);
    }

  }
}