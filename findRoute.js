
/*
*
* Script i found on steam discussions to find path to a server based on servername.
* with current aliases:
* route the-cave
* so route [serverName]
*
* */


function traverse(ns,host,lasthost,target) {
    //tprint("hostname " + host + "/" + target);

    let success = false;
    if(host.toLowerCase().includes(target.toLowerCase())) {
        success = true;
    }
    //ns.tprint(host);
    let hosts = ns.scan(host);
    for (let j = 0;j<hosts.length;j++) {
        if (hosts[j] !== lasthost) {
            if(traverse(ns,hosts[j],host,target)) {
                success=true;
            }
        }
    }

    if(success) {
        //ns.tprint(":"+host + ": " + success + " " + target + " " + (host == "run4theh111z"));
        ns.tprint(host);
    }
    return success;
}

/** @param {NS} ns **/
export async function main(ns) {

    const target = ns.args[0];
    traverse(ns,"home","",target);

}