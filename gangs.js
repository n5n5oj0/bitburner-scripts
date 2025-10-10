// noinspection JSUnusedGlobalSymbols
/** @param {import(".").NS} ns */
export async function main(ns) {
    let members = ns.gang.getMemberNames();
    let taskList = ns.gang.getTaskNames();
    const SECOND = 1000;
    let startTime = performance.now();
    await doTerrorism(ns, members);
    while(true) {

        if(startTime === startTime + SECOND*20){

        }
    }
}

export async function doTerrorism(ns, members){
    for(const member of members) {
        ns.gang.setMemberTask(member,"Terrorism");
    }
}

export async function doTC(ns, members){
    for(const member of members) {
        ns.gang.setMemberTask(member,"Territory Warfare");
    }
}