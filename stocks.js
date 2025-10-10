const MILLIS = 100;
const TENS = 10000;
const SECOND = 1000;
const HALFSECOND = 500;
const QUARTERSECOND = 250;
const cyan = "\u001b[36m";
const green = "\u001b[32m";
const red = "\u001b[31m";
const reset = "\u001b[0m";

/** @param {import(".").NS} ns */
export async function main(ns) {
    ns.disableLog("ALL");
    ns.ui.openTail();
    const stockList = ns.stock.getSymbols();
    let volatilityList = updateVolatility(ns, stockList);
    let forecastList = updateForecasts(ns, stockList);
    /*
     *  ns.stock.getBidPrice() // highest price someone will pay "sell value" cuz "will pay" implies i am selling
     *  ns.stock.getAskPrice() // lowest price someone will sell "buy value" cuz "will sell" implies i am buying
     *
     */
    let bidPriceList = updateBidPrice(ns, stockList);
    let askPriceList = updateAskPrice(ns, stockList);
    let amountStockOwnedList = initializeAmountStockOwnedList(ns, stockList);

    ;
    /*
    *
    * If p(increase) > 0.6, buy
    * If p(decrease) > 0.6, sell
    *
    * */
    const SHARES = 100;//amount of stock to buy/sell, add math in future to calculate as % of total player cash rounded to whole integer
    const PERCENTAGE = 0.25;
    //const SHARES = ns.getPlayer().money
    let historicAsk = new Array();
    let historicBid = new Array();
    let profitMade = 0;
    let buysell = 0;
    let buyPrice = new Array();
    let paddedStockListI;
    /*
    * ns.print(`${red}Ugh! What a mess.${reset}`);
    * ns.print(`${green}Well done!${reset}`);
    * ns.print(`${cyan}ERROR Should this be in red?${reset}`);
    * */
    let noBought = 0;
    let noSold = 0;
    while (true) {
        for (let i = 0; i < stockList.length; i++) {
            if(stockList[i].length < 3){
                paddedStockListI = stockList[i] + "  ";
            }else if(stockList[i].length < 4){
                paddedStockListI = stockList[i] + " ";
            }else if(stockList[i].length < 5){
                paddedStockListI = stockList[i] + "";
            }
            let volatilityPercent = volatilityList[i].toFixed(5)
            //let volatilityPercent = volatilityList[i];
            if (amountStockOwnedList[i] > 0) {
                ns.print(`${cyan}OWN ${reset}` + paddedStockListI+"     | volatility: " + volatilityPercent + "     | forecast: " + forecastList[i].toFixed(5) + "  | sell: " + bidPriceList[i].toFixed(8).padEnd(10) + "  | buy:    " + askPriceList[i].toFixed(5));

            } else {
                ns.print("    "+paddedStockListI + "     | volatility: " + volatilityPercent + "    | forecast: " + forecastList[i].toFixed(5) + "  | sell: " + bidPriceList[i].toFixed(8).padEnd(10) + "  | buy:    " + askPriceList[i].toFixed(5));
            }
        }

        for (let i = 0; i < stockList.length; i++) {
            //also, add: only sell if it is for a higher price, not just based on next forecast....

            if (forecastList[i] >= 0.6) {
                buysell = ns.stock.buyStock(stockList[i], SHARES);
                buyPrice[i] = buysell;
                profitMade = profitMade - SHARES*buysell;
                amountStockOwnedList[i] = amountStockOwnedList[i] + SHARES;
                noBought = noBought + SHARES;
                continue;
            }//If p(increase) > 0.6, buy
            if (((1 - forecastList[i]) >= 0.6) && (amountStockOwnedList[i] >= SHARES) && (bidPriceList[i] > buyPrice[i])) {
                buysell = ns.stock.sellStock(stockList[i], SHARES);
                amountStockOwnedList[i] = amountStockOwnedList[i] - SHARES;
                noSold = noSold + SHARES;
                if (buysell > historicAsk[i]) {
                    profitMade = profitMade + SHARES*buysell;
                }
                continue;
            }//If p(decrease) > 0.6, sell

        }
        volatilityList = updateVolatility(ns, stockList);
        forecastList = updateForecasts(ns, stockList);
        historicBid = bidPriceList;
        bidPriceList = updateBidPrice(ns, stockList);
        historicAsk = askPriceList;
        askPriceList = updateAskPrice(ns, stockList);
        let profitMadeInMillions = profitMade/(1000000);
        ns.print("profit: " + profitMadeInMillions+"m total bought:"+noBought+" total sold: "+noSold);
        await ns.stock.nextUpdate()
        //await ns.sleep(HALFSECOND);
    }
}

export function updateVolatility(ns, stockList) {
    let volatilityList = new Array();
    for (const stock of stockList) {
        volatilityList.push(Math.fround(ns.stock.getVolatility(stock)));
    }
    return volatilityList;

}

export function updateForecasts(ns, stockList) {
    let forecastList = new Array();
    for (const stock of stockList) {
        forecastList.push(Math.fround(ns.stock.getForecast(stock)));
    }
    return forecastList;
}

export function updateBidPrice(ns, stockList) {
    let bidPriceList = new Array();
    for (const stock of stockList) {
        bidPriceList.push(Math.fround(ns.stock.getBidPrice(stock)));
    }
    return bidPriceList;
}

export function updateAskPrice(ns, stockList) {
    let askPriceList = new Array();
    for (const stock of stockList) {
        askPriceList.push(Math.fround(ns.stock.getAskPrice(stock)));
    }
    return askPriceList;
}

export function initializeAmountStockOwnedList(ns,stockList) {
    let amountStockOwnedList = new Array();
    for (let i = 0; i < stockList.length; i++) {
        amountStockOwnedList[i] = 0;
    }
    return amountStockOwnedList;
}