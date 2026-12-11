

var timerVariable; 
var railroadCrossingPlayed = 0; 
var railroad650 = 0;
var railroad800 = 0;
var railroad900 = 0; 
var railroad1000 = 0;
var railroad1100 = 0;
var railroad1200 = 0;
var railroad1300 = 0;

function normalizeHeadline(str) {
    if (!str) return "";
    return String(str)
        .replace(/\\'/g, "'")
        .replace(/\\"/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/&#39;|&#x27;|&apos;/g, "'")
        .replace(/&quot;|&#34;|&#x22;/gi, '"')
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .replace(/[–—]/g, "-")
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
}
// ---------------------------
// Normalize links
// ---------------------------
function normalizeLink(str) {
    if (!str) return "";
    return String(str)
        .replace(/\\'/g, "'")        // remove escaped quotes
        .replace(/\\"/g, '"')        // unescape escaped double quotes
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .replace(/&#xD;&#xA;/g, "")
        .trim();                      // keep case & symbols intact
}

function getCurrentTime() {
        var date = new Date();
        var hours = date.getHours();
        var minutes = date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes();

        time = hours.toString() + minutes.toString();
        time = parseInt(time); 
        return time;
   };

function getCurrentTimeAMPM() {
  var date = new Date();
  var hours = date.getHours();
  var minutes = date.getMinutes();
  var ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  minutes = minutes < 10 ? '0'+minutes : minutes;
  var strTime = hours + ':' + minutes + ' ' + ampm;
  return strTime;
}


function startTimer() {
  var presentTime = document.getElementById('timeLeftSpan').innerHTML;
  var timeArray = presentTime.split(/[:]+/)
  var m = timeArray[0];
  var s = checkSecond((timeArray[1] - 1));
  var time; 
  var time24Hour = get24HourTime(); 

  if(s==59){m=m-1}
    
  time = m + ":" + s; 

  document.getElementById('timeLeftSpan').innerHTML =
    time; 

  if (time == "0:00"){
  	document.getElementById('timeLeftSpan').innerHTML = "2:00";
  	checkAllDivsForNews();
  }

  setTimeout(startTimer, 1000);
}


function get24HourTime(){
  var date = new Date();
  var hours = date.getHours();
  var minutes = date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes();
  var time24Hour = String(hours) + String(minutes);
  return parseInt(time24Hour); 
}


function playRailroadCrossing(){
  var audioRailroad = new Audio('./wav/railroad_crossing_bell.wav');
  audioRailroad.play();
}

function playCancelTrades(){
  var audioRailroad = new Audio('./wav/cancel-existing-trades.mp3');
  audioRailroad.play();
}

function playSymbolNotFoundInList(){
  var audioRailroad = new Audio('./wav/symbol_not_found_in_list.wav');
  audioRailroad.play();
}

function playAirRaidSiren(){
	var audioSiren = new Audio('./wav/tornado-siren.wav');
	audioSiren.play();
}

function playWaterSplash(){
	var waterSplash = new Audio('./wav/water-splash.wav');
	waterSplash.play();
}

function playCarDriveBy(){
	var carDriveBy = new Audio('./wav/car-drive-by.wav');
	carDriveBy.play();
}

function playCancelHighRiskTrades(){
	var carDriveBy = new Audio('./wav/cancel-high-risk-trades.mp3');
	carDriveBy.play();
}

function playOrderHasHaltedStock(){
	var playHaltedStock = new Audio('./wav/order-has-halted-stock.wav');
	playHaltedStock.play();
}

function playBigCharts(){
	var playHaltedStock = new Audio('./wav/big-charts-mild.wav');
	playHaltedStock.play();
}

function playFailedToGetPreviousClose(){
	var playFailedToGetPreviousClose = new Audio('./wav/failed-to-get-previous-close.mp3');
	playFailedToGetPreviousClose.play(); 
}

function playCheckTradeHalts(){
	var playCheckTradeHalts = new Audio('./wav/check-trade-halts.mp3');
	playCheckTradeHalts.play(); 
}

function checkSecond(sec) {
  if (sec < 10 && sec >= 0) {sec = "0" + sec}; // add zero in front of numbers < 10
  if (sec < 0) {sec = "59"};
  return sec;
}

// Grab the previous close price from the order string 

function getPreviousCloseString(currentId)
{
		var orderStub = $("#orderInput" + currentId).val();
		var symbol = $("#symbol" + currentId).val();  

		try {
				var orderStringSplit = orderStub.split(" "); 
  			var previousCloseString = orderStringSplit[5]; 
  			previousCloseString = parseFloat(previousCloseString.replace("$", "")); 

  			return previousCloseString; 

		} catch (error) {
  		console.error("Failed to get previous close", error.message);
			playFailedToGetPreviousClose(); 
			return 0.00; 
		}
}

function calculateBigChartsDifference(currentId, bigChartsPrice)
{
		var orderStub = $("#orderInput" + currentId).val(); 
		var orderStubSplit = orderStub.split(" ");
		var price = orderStubSplit[2];
		price = parseFloat(price.replace("$", "")); 
		bigChartsPrice = parseFloat(bigChartsPrice); 

		var difference = ((bigChartsPrice - price)/bigChartsPrice)*100; 

		difference = difference.toFixed(2); 

		return difference; 
}


function writeTradeStamp(id, type = "") 
{

	var orderStub = $("#orderInput" + id).val();
	var orderStubSplit = orderStub.split(" ");
	var price = orderStubSplit[2];
	var percentage = orderStubSplit[3];
	var currentTime = getCurrentTimeAMPM();

	var notes = $("#individualNotesText" + id).val();
	notes = notes + price + " " + percentage + " " + currentTime + " " + type + " -- ";

	$("#individualNotesText" + id).val(notes);
}

function normalizeText(text) {
    return text
        .toLowerCase()
        .normalize("NFD")               // separate accented chars
        .replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/[’']/g, "")            // remove apostrophes
        .replace(/[^a-z0-9\s]/g, "");    // remove other punctuation
}

function isUselessArticle(title) {
    if (!title) return true;

    const cleanTitle = normalizeText(title);

    // 1️⃣ Static low-signal phrases
    const uselessPhrases = [
        "midday movers",
        "earnings call transcript",
        "earnings highlights",
        "stocks to watch",
        "wall street set to open",
        "most active stocks",
        "todays movers",
        "market recap",
        "pre market movers",
        "after hours movers",
        "asian equities",
        "sector update", 
        "exchange-traded funds", 
        "equity futures", 
        "lower pre-bell", 
        "dow jones",
        "wall street", 
        "exciting potential", 
        "earnings call highlights", 
        "call put ratio", 
        "top midday", 
        "announces an investigation of the", 
        "stifel on", 
        "bofa on", 
        "earnings call", 
        "needham on", 
        "stock market today", 
        "best momentum stocks", 
        "reiterated at", 
        "inflated stocks", 
        "shareholder alert", 
        "td cowen on", 
        "analysts mull", 
        "regains nasdaq compliance", 
        "global energy markets", 
        "crashed today", 
        "beneficial ownership", 
        "unusual option volume", 
        "put option volume", 
        "earnings transcript", 
        "stocks mostly rise", 
        "stocks climb", 
        "european equities", 
        "chemical stocks", 
        "stocks decline", 
        "stock movers", 
        "before the stock market opens", 
        "stock plunged today", 
        "decline after", 
        "this year",
        "rating downgrade", 
        "registration now open", 
        "value stock to own",
        "stock has rallied", 
        "buy gold stocks", 
        "investors hit sell button", 
        "worst day",
        "upcoming stock splits",
        "surprising stock",
        "option volume leaders",
        "stocks crushed", 
        "bitcoin rises",
        "and more stocks",
        "more challeng", 
        "buy this",
        "should you buy"
    ];

    // 2️⃣ Dynamic regex patterns
    const uselessRegexPatterns = [
        /downgrades?.*to/,
        /upgrades?.*to/,
        /raises?.*to/,
        /lowers?.*to/,
        /cuts?.*to/,
        /price target.*to/,
        /pt.*to/,
        /(beats?|lags?|misses?|surpasses?).*estimates/,
        /analyst(s)?.*(says?|said)/,
        /initiates?.*coverage/,
        /maintains?.*rating/,
        /reiterates?.*rating/,
        /sets?.*price target/,
        /(start|initiat|assum|begin).*at\s+(buy|sell|neutral|overweight|underweight|outperform|underperform)/,
        /coverage.*at\s+(buy|sell|neutral|overweight|underweight)/, 
        /best performing?.*stocks/,
        /why is?.*falling/,
        /impact on the?.*sector/,
        /why?.*dropped today/ 
    ];

    // Check static phrases
    if (uselessPhrases.some(phrase =>
        cleanTitle.includes(normalizeText(phrase))
    )) {
        return true;
    }

    // Check regex patterns
    if (uselessRegexPatterns.some(regex =>
        regex.test(cleanTitle)
    )) {
        return true;
    }

    return false;
}

// expand all the divs so that you can see everything 

function expandAll(){

	$(".allDivs").each(function(){
		currentId = $(this).attr("id"); 
 		currentId = currentId.replace("div", ""); 	

		if ($("#upDownArrow" + currentId).attr("src") == "images/downArrow_smaller.jpg")
		{
			$("#upDownArrow" + currentId).attr("src", "images/upArrow_smaller.jpg"); 
			$("#div" + currentId).css("height", "270px");
		}

	}) // all divs each 

}   // function expandAll()

// expand all the divs so that you can see everything 

function collapseAll(){

	$(".allDivs").each(function(){
		currentId = $(this).attr("id"); 
 		currentId = currentId.replace("div", ""); 	

		if ($("#upDownArrow" + currentId).attr("src") == "images/upArrow_smaller.jpg")
		{
			$("#upDownArrow" + currentId).attr("src", "images/downArrow_smaller.jpg");
			$("#div" + currentId).css("height", "28px");
		}

	}) // all divs each 

}   // function expandAll()


function calcPrevClose(currentId)
{
		var orderStub = $("#orderInput" + currentId).val();
    var orderStubSplit = orderStub.split(" ");
    var price = orderStubSplit[3];

    price = price.replace(/\$/g, "");
    thePercentage = orderStub.match(/\((.*)\)/g); 
    thePercentage = thePercentage.toString().replace(/\(/g, ""); 
    thePercentage = thePercentage.toString().replace(/\)/g, ""); 
    thePercentage = thePercentage.toString().replace(/\%/g, ""); 

    prevClose = price/(1- (thePercentage/100)); 

    var newCalculatedPrice = prevClose - ((thePercentage/100)*prevClose)

    $("#prevClose" + currentId).html(prevClose); 
} // end of calcPrevClose 


function reCalcOrderStub(currentId)
{

	var orderStub = $.trim($("#orderInput" + currentId).val()); 
    var orderStubSplit = orderStub.split(" ");
    var numShares = orderStubSplit[1];
    var price = orderStubSplit[2];
    var prevClose = $("#prevClose" + currentId).html();
    var orderType = ""; 

    price = price.replace(/\$/g, "");
    numSharesWithoutCommas = numShares.replace(/,/g, ""); 
    thePercentage = orderStub.match(/\((.*)\)/g); 
    thePercentage = thePercentage.toString().replace(/\(/g, ""); 
    thePercentage = thePercentage.toString().replace(/\)/g, ""); 
    thePercentage = thePercentage.toString().replace(/\%/g, ""); 

	if (thePercentage.length > 4)
	{

    	var newCalculatedPrice = prevClose - ((thePercentage/100)*prevClose); 

		thePercentage = Number(thePercentage);

    	var totalValue = (numSharesWithoutCommas*newCalculatedPrice);

    	var totalValueString = totalValue.toString(); 
    	var positionOfDecimal = totalValueString.indexOf(".");
    	if (positionOfDecimal > -1)
    	{
            	totalValueString = totalValueString.substr(0, positionOfDecimal); 
    	}
    	totalValueString = totalValueString.toString().replace(/,/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ","); 

    	var ctl = document.getElementById("orderInput" + currentId);
    	var startPos = ctl.selectionStart;

		numSharesWithCommas = numShares; 
 		numSharesWithCommas = numSharesWithCommas.toString().replace(/,/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");

 		if (newCalculatedPrice > 1.00)
 		{
 			newCalculatedPrice = newCalculatedPrice.toFixed(2); 
 		}
 		else if (newCalculatedPrice < 1.00)
 		{
 			newCalculatedPrice = newCalculatedPrice.toFixed(4);
 		}

	    $("#orderInput" + currentId).val("BUY " + numSharesWithCommas + " $" + newCalculatedPrice + " (" + thePercentage.toFixed(2) + "%) -- " + orderStubSplit[5] + orderType); 

	    ctl.setSelectionRange(startPos, startPos); 

    } // if the length of the percentage number is greater than 4, i.e. "35.65" as opposed to "5.65". 

} // end of reCalcOrderStub 

// create a new news search item in the table 

function createNewNewsEntry() {

	// if the #container is empty, then just set the new Id to 1 

	if ($(".allDivs").length == 0)
	{
		newIdNumber = 1; 		
	}
	else 
	{
		highestIdNumber = $(".allDivs").last().attr('id');
		highestIdNumber = highestIdNumber.replace("div", ""); 	
		newIdNumber = parseInt(highestIdNumber) + 1; 
	}
	
	newNewsEntry =  "<div id='div" + newIdNumber + "' class='allDivs'>"; 
	newNewsEntry += "	<div class='symbolInfo'>"; 
	newNewsEntry += "		<div id='orderNumber" + newIdNumber + "' class='orderNumber'>" + newIdNumber + "</div>";
	newNewsEntry += "		<input id='symbol" + newIdNumber + "' class='symbolTextInput'>"; 
	newNewsEntry += "		<input id='orderInput" + newIdNumber + "' class='orderInput'>"; 
 	newNewsEntry += "	 	<div id='prevClose" + newIdNumber + "' class='prevClose'></div>"; 
	newNewsEntry += "   <div id='cikNumber" + newIdNumber + "' class='cikNumber'></div>"; 
	newNewsEntry += "   <div id='recovery" + newIdNumber + "' class='recovery'></div>"; 
	newNewsEntry += "	</div>"; 
	newNewsEntry += "	<div class='lowInfo'>"; 
	newNewsEntry += "	<input id='lowValue" + newIdNumber + "' class='lowValue' value='0.0'>";
	newNewsEntry += "		<div id='lowWrapper" + newIdNumber + "' class='lowWrapper'>"; 
	newNewsEntry += "		&nbsp;<span id='low" + newIdNumber + "' class='low'></span>"; 
	newNewsEntry += "		</div>";
	newNewsEntry += "		<input id='lowInput" + newIdNumber + "' class='lowInput' value='3'>";
	newNewsEntry += "	</div>";
	newNewsEntry += "	<div class='checkForLowWrapper'>";
	newNewsEntry += "&nbsp;<input type='checkbox' id='checkForLow" + newIdNumber + "' class='checkForLow' checked>";
	newNewsEntry += "	</div>";
    newNewsEntry += "&nbsp;<div class='bigChartsInfo'>"; 
    newNewsEntry += "&nbsp;<input type='checkbox' id='checkForBigCharts" + newIdNumber + "' class='checkForBigCharts' checked>"; 
	newNewsEntry += "  <div id='bigChartsWrapper" + newIdNumber+ "' class='bigChartsWrapper'>"; 
    newNewsEntry += "		 &nbsp;<span id='bigChartsPercentageMain" + newIdNumber + "' class='bigChartsPercentageMain'></span>"; 
	newNewsEntry += "		</div>"; 
	newNewsEntry += "</div>"; 
	newNewsEntry += "	<div class='checkForNewNewsWrapper'>"; 
 	newNewsEntry += "		&nbsp;<input type='checkbox' id='checkForNewNews" + newIdNumber + "' class='checkForNewNews' checked>"; 
	newNewsEntry += "	</div>"; 
	newNewsEntry += "	<div class='controlButtonDiv'>"; 
	newNewsEntry += "		<button id='controlButton" + newIdNumber + "' class='controlButton' type='button'>Start</button>"; 
	newNewsEntry += " 	</div>"; 
	newNewsEntry += " 	<div id='noNewsDiv" + newIdNumber + "' class='noNewsDiv' tabindex='-1'>";  
	newNewsEntry += " 			<span class='noNewsSpan' tabindex='-1'>N</span>"; 
    newNewsEntry += "		</div>"; 
    newNewsEntry += "   <div id='haltedTDiv" + newIdNumber + "' class='haltedTDiv' tabindex='-1'>";  
    newNewsEntry += "      <span class='noNewsSpan' tabindex='-1'>T</span>"; 
    newNewsEntry += "   </div>"; 
	newNewsEntry += "	<div id='haltDiv" + newIdNumber + "' class='haltDiv' tabindex='-1'>"; 
	newNewsEntry += "		<span class='haltSpan' tabindex='-1'>H</span>";
	newNewsEntry += "	</div>";
	newNewsEntry += "	<div id='newsResultsDiv" + newIdNumber + "' class='newsResultsDiv' tabindex='-1'>"; 
	newNewsEntry += " 		<span id='newsStatusLabel" + newIdNumber + "' class='newsStatusLabel' tabindex='-1'>";
	newNewsEntry += "			Status...</span>"; 
	newNewsEntry += " 	</div>"; 
	newNewsEntry += "	<div id='expandContractNews" + newIdNumber + "' class='expandContractNews' tabindex='-1'> "; 
	newNewsEntry += "		<img id='upDownArrow" + newIdNumber + "' class='arrowImages' src='images/downArrow_smaller.jpg' tabindex='-1'> "; 
  newNewsEntry += "	</div> "; 

/*
Not using the individual refresh anymore but I'll keep it here just in case 
	newNewsEntry += "	<div id='refresh" + newIdNumber + "' class='refresh' tabindex='-1'>"; 
	newNewsEntry += "		<img class='refreshImage' src='images/refresh_smaller.png' tabindex='-1'>"; 
	newNewsEntry += "	</div>"; 
*/
	newNewsEntry += "   <div id='closeDiv" + newIdNumber + "' class='closeNewsEntry' tabindex='-1'>"; 
	newNewsEntry += "		<span class='closeNewsX' tabindex='-1'>X</span>"; 
	newNewsEntry += "  	</div>"; 
	newNewsEntry += "	<div class='turnVolumeRedWrapper'>";
 	newNewsEntry += "		&nbsp;<input type='checkbox' id='turnVolumeRed" + newIdNumber + "' class='turnVolumeRed'>";
	newNewsEntry += "	</div>";
	newNewsEntry += "	<div class='playVolumeSoundWrapper'>";
 	newNewsEntry += "		&nbsp;<input type='checkbox' id='playVolumeSound" + newIdNumber + "' class='playVolumeSound' >";
	newNewsEntry += "   </div>";
	newNewsEntry += " 	<div id='volumeAmountDiv" + newIdNumber + "' class='volumeAmountDiv' tabindex='-1'>";
	newNewsEntry += "	 	<input id='volume30DayInput" + newIdNumber + "' class='volume30DayInput' value='0'>";
	newNewsEntry += " 		<input id='volumeRatio" + newIdNumber + "' class='volumeRatio' value='4.5'>";
	newNewsEntry += "		<span id='volumeAmountSpan" + newIdNumber + "' class='volumeAmountSpan' tabindex='-1'></span>";
	newNewsEntry += "	</div>"; 
	newNewsEntry += "	<div id='importantDiv" + newIdNumber + "' class='importantDiv' tabindex='-1'>"; 
	newNewsEntry += "		<span class='importantSpan' tabindex='-1'>!</span>"; 
	newNewsEntry += "	</div>"; 
	newNewsEntry += "	<div id='highRiskValueDiv" + newIdNumber + "' class='highRiskValueDiv' tabindex='-1'>"; 
	newNewsEntry += "		<span id='highRiskValueSpan" + newIdNumber + "' class='highRiskValueSpan' tabindex='-1'></span>"; 
	newNewsEntry += "	</div>"; 
	newNewsEntry += "	<div id='lowVolumeDiv" + newIdNumber+ "' class='lowVolumeDiv' tabindex='-1'>";
	newNewsEntry += "		<span class='lowVolumeSpan' tabindex='-1'>C</span>"; 
	newNewsEntry += "	</div>";
	newNewsEntry += "	<div id='offeringDiv" + newIdNumber + "' class='offeringDiv' tabindex='-1'>"; 
	newNewsEntry += "		<span class='offeringSpan' tabindex='-1'>O</span>";
	newNewsEntry += "	</div>";
	newNewsEntry += "	<input id='offerPrice" + newIdNumber + "' class='offerPrice'>";
	newNewsEntry += " 	<div class='newsContainer'>"; 
	   newNewsEntry += "       <div class='symbolCheckBox' tabindex='-1'>";
    newNewsEntry += "           <span class='toolbarGroup'>";
    newNewsEntry += "               <input type='text' id='newPercentage" + newIdNumber + "' class='newPercentage' placeholder='%' title='New % below the previous close'>";
    newNewsEntry += "               <button id='recalcNewPercentage" + newIdNumber + "' class='recalcNewPercentage' type='button' title='Recalculate the order at this % below the previous close'>%</button>";
    newNewsEntry += "               <input type='text' id='newPrice" + newIdNumber + "' class='newPrice' placeholder='$' title='New entry price'>";
    newNewsEntry += "               <button id='recalcNewPrice" + newIdNumber + "' class='recalcNewPrice' type='button' title='Recalculate the order at this price'>$</button>";
    newNewsEntry += "           </span>";
    newNewsEntry += "           <span class='toolbarDivider'></span>";
    newNewsEntry += "           <span class='toolbarGroup'>";
    newNewsEntry += "               <label for='amountSpending" + newIdNumber + "'>$ Spend</label>";
    newNewsEntry += "               <input type='text' id='amountSpending" + newIdNumber + "' class='amountSpending' value='250'>";
    newNewsEntry += "           </span>";
    newNewsEntry += "           <span class='toolbarDivider'></span>";
    newNewsEntry += "           <span class='toolbarGroup'>";
    newNewsEntry += "               <label><input type='checkbox' class='checkPK' id='checkPK" + newIdNumber + "' value='1'>PK</label>";
    newNewsEntry += "               <label><input type='checkbox' class='checkBB' id='checkBB" + newIdNumber + "' value='1'>BB</label>";
    newNewsEntry += "           </span>";
    newNewsEntry += "           <span class='toolbarDivider'></span>";
    newNewsEntry += "           <span class='toolbarGroup'>";
    newNewsEntry += "               <button class='copyOrderToClipboard' id='copyOrderToClipboard" + newIdNumber + "' type='button' title='Copy the order'>Copy</button>";
    newNewsEntry += "               <button id='downButton" + newIdNumber + "' class='downButton' type='button' title='Move the entry 0.25% lower'>D</button>";
    newNewsEntry += "               <button id='lowSeparation" + newIdNumber + "' class='lowSeparation' type='button' title='10% below the current low (copies the order)'>L</button>";
    newNewsEntry += "               <button id='bigChartsSeparation" + newIdNumber + "' class='bigChartsSeparation' type='button' title='10% below the last BigCharts price'>B</button>";
    newNewsEntry += "           </span>";
    newNewsEntry += "           <span class='toolbarDivider'></span>";
    newNewsEntry += "           <span class='toolbarGroup'>";
    newNewsEntry += "               <span id='bigchartsLink" + newIdNumber + "' class='fidelityLink' tabindex='-1'></span>";
    newNewsEntry += "               <button id='lookupButton" + newIdNumber + "' class='lookupButton' type='button' title='Open this symbol in newslookup'>Lookup</button>";
    newNewsEntry += "               <button id='etradeOrderButton" + newIdNumber + "' class='etradeOrderButton' type='button' title='Place this order on E*TRADE'>E*T</button>";
    newNewsEntry += "               <span class='bigChartsTime' id='bigChartsTime" + newIdNumber + "' tabindex='-1'></span>";
    newNewsEntry += "           </span>";
    newNewsEntry += "       </div>";
	newNewsEntry += "		<div class='newsLinks' tabindex='-1'> "; 
	newNewsEntry += " 			<span class='storedLinkLabel' tabIndex='-1'>Yahoo:</span> "; 
	newNewsEntry += " 			<div id='storedYahooLink" + newIdNumber + "' class='storedLink' tabIndex='-1'></div> "; 
	newNewsEntry += " 		</div> "; 
	newNewsEntry += " 		<div class='newsLinks' tabindex='-1'> "; 
	newNewsEntry += "			<span class='storedLinkLabel' tabindex='-1'>Seeking Alpha:</span> "; 
	newNewsEntry += " 			<div id='storedMarketWatchMainLink" + newIdNumber + "' class='storedLink' tabindex='-1'></div> "; 
	newNewsEntry += " 		</div> "; 
	newNewsEntry += " 		<div class='newsLinks' tabindex='-1'> "; 
	newNewsEntry += " 			<span class='storedLinkLabel' tabindex='-1'>Street Insider:</span> "; 
	newNewsEntry += " 			<div id='storedMarketWatchPartnerLink" + newIdNumber + "' class='storedLink' tabindex='-1'></div> "; 
	newNewsEntry += " 		</div> 	"; 
	newNewsEntry += "	 	<div class='newsLinks' tabindex='-1'> "; 
	newNewsEntry += "			<span class='storedLinkLabel' tabindex='-1'>SEC Filing Link:</span> "; 
	newNewsEntry += " 			<div id='storedSECFilingLink" + newIdNumber + "' class='storedLink' tabindex='-1'></div> "; 
	newNewsEntry += "  		</div> 	"; 
	newNewsEntry += "	 	<div class='volumeNotesDiv' tabindex='-1'>";
	newNewsEntry += "			<span class='volumeNotesLabel' tabindex='-1'>Notes:</span>";
	newNewsEntry += "			&nbsp;<input type='text' id='volumeNotesText" + newIdNumber + "' class='volumeNotesText'>";
	newNewsEntry += "		  <button id='tierOneButton" + newIdNumber + "' type='button' class='tierOneButton'>1</button>"; 
	newNewsEntry += "		  <button id='tierTwoButton" + newIdNumber + "' type='button' class='tierTwoButton'>2</button>"; 
	newNewsEntry += "		  <button id='tierThreeButton" + newIdNumber + "' type='button' class='tierThreeButton'>3</button>"; 
	newNewsEntry += "	 	</div>";
	newNewsEntry += "	 	<div class='individualNotesDiv' tabindex='-1'>";
	newNewsEntry += "			<span class='individualNotesLabel' tabindex='-1'>Notes:</span>";
	newNewsEntry += "			&nbsp;<textarea id='individualNotesText" + newIdNumber + "' class='individualNotesText'></textarea>";
	newNewsEntry += "			<input type='text' id='fullOrder" + newIdNumber + "' class='fullOrder'>";  
	newNewsEntry += "	 	</div>";
	newNewsEntry += "    </div>";
    newNewsEntry += "    <div id='aiNotesDiv" + newIdNumber + "' class='aiNotesDiv'>";
    newNewsEntry += "       <textarea id='aiNotesText" + newIdNumber + "' class='aiNotesText' placeholder='Paste Claude notes here...'></textarea>";
    newNewsEntry += "    </div>";
    newNewsEntry += "</div>";

//  	alert(newNewsEntry); 	

	$("#container").append(newNewsEntry);

}  // end of function crateNewNewsEntry


// Function storeOriginalStateOfNews.  If whichSite is "yahooFinance", 
// then we make an ajax call to the proxy, which will return a string containing 
// the first link in the yahoo finance news table.
//
// If whichSite is "marketWatch", then we make an ajax call to the proxy, 
// which will return 3 strings, one string for each marketwatch table 
// (the marketwatch main content table, the marketwatch partner headlines table, 
// and the marketwatch pr headlines table).

function storeOriginalStateOfNews(originalSymbol, modifiedSymbol, currentId, previousCloseString){

var yahooFound = "";     		// was the symbol even found on the yahoo website? 
var yahooCompanyName = "";      // the company name parsed out of the yahoo page
var yahooFirstLink = ""; 		// the url of the first news link in the table 
var stockOrFund = "";           // is the symbol a stock or an ETF?
var etfStringLocation; 
var marketWatchFond = "";		// was the symbol even found on the Marketwatch website? 
var mwMainContentLink1 = ""; 
var mwMainContentLink1Title = "";  
var mwPartnerHeadlinesLink1 = ""; 
var mwPartnerHeadlinesLink1Title = ""; 
var secFilingLink1 = "";
var secFilingLink1Title = "";
var checkSec = $("#checkbox-sec").is(":checked")?"1":"0";
var cikNumber = $("#cikNumber" + currentId).html(); 

	// set the status bar 

	$("#newsStatusLabel" + currentId).html("Looking up symbol...")

	$.ajax({
	   	url: "newsproxy.php",
	   	data: {modifiedSymbol: modifiedSymbol,
	   		which_website: "yahoo", 
	   		host_name: "finance.yahoo.com"} , 
		async: false,	   		
	   	dataType: 'json',
	   	success:  function (data) {
	   			yahooFirstLink = data.yahooInfo.url;
				yahooFirstLink = normalizeLink(yahooFirstLink); 

	   			yahooFirstLinkTitle = data.yahooInfo.urlTitle; 
	   			yahooFirstLinkTitle = normalizeHeadline(yahooFirstLinkTitle); 

    	}, // end of yahoo success function
    	error: function(XMLHttpRequest, textStatus, errorThrown) {
  		}
	});  // end of ajax call for yahoo finance   

 	$.ajax({
	    url: "newsproxy.php",
	    data: {modifiedSymbol: modifiedSymbol,
	    			originalSymbol: originalSymbol, 
						previousCloseString: previousCloseString, 
	    	   which_website: "marketwatch", 
	    	   host_name: "www.marketwatch.com",
	    	 	 checkSec: checkSec,
	    	 	 cikNumber: cikNumber} , 
		async: false,	    	   
	    dataType: 'json',
	    success:  function (data) {

		// MarketWatch main headline
		mwMainContentLink1 = String(data.mwMainHeadlines.url || "");
		mwMainContentLink1 = normalizeLink(mwMainContentLink1); 

		mwMainContentLink1Title = String(data.mwMainHeadlines.urlTitle || "");
		mwMainContentLink1Title = normalizeHeadline(mwMainContentLink1Title); 

		// Partner headlines
		mwPartnerHeadlinesLink1 = String(data.mwPartnerHeadLines.url || "").replace(/&amp;/g, '&');
		mwPartnerHeadlinesLink1 = normalizeLink(mwPartnerHeadlinesLink1); 

		mwPartnerHeadlinesLink1Title = String(data.mwPartnerHeadLines.urlTitle || "");
		mwPartnerHeadlinesLink1Title = normalizeHeadline(mwPartnerHeadlinesLink1Title); 

		// SEC filing
		secFilingLink1 = String(data.secFiling.url || "").replace(/&amp;/g, '&');
		secFilingLink1 = normalizeLink(secFilingLink1); 

		secFilingLink1Title = String(data.secFiling.urlTitle || "");
		secFilingLink1Title = normalizeHeadline(secFilingLink1Title); 

 				// yahoo main 

                $("#bigchartsLink" + currentId).html("<a target='_blank' title='Open " + originalSymbol + " on Fidelity' href='https://digital.fidelity.com/prgw/digital/research/quote/dashboard/summary?symbol=" + originalSymbol + "&rand=" + Math.random() + "'>Fidelity</a>"); 

				if (yahooFirstLinkTitle != "")
				{
					$("#storedYahooLink" + currentId).html("<a target='_blank' href='" + yahooFirstLink + "'>" + yahooFirstLinkTitle + "</a>");
				}
				else
				{
					$("#storedYahooLink" + currentId).html("No news");
				}

				// marketwatch main

				if (mwMainContentLink1Title != "")
				{
					$("#storedMarketWatchMainLink" + currentId).html("<a target='_blank' href='" + mwMainContentLink1 + "'>" + mwMainContentLink1Title + "</a>");
				} 
				else
				{
					$("#storedMarketWatchMainLink" + currentId).html("No news");
				}

				// marketwatch partner headlines 

				if (mwPartnerHeadlinesLink1Title != "")
				{			
					$("#storedMarketWatchPartnerLink" + currentId).html("<a target='_blank' href='" + mwPartnerHeadlinesLink1 + "'>" + mwPartnerHeadlinesLink1Title + "</a>"); 
				}
				else
				{
					$("#storedMarketWatchPartnerLink" + currentId).html("No news"); 
				}

				if (secFilingLink1 != "")
				{
					$("#storedSECFilingLink" + currentId).html("<a target='_blank' href='" + secFilingLink1 + "'>" + secFilingLink1Title + "</a>"); 		
				}
				else
				{
					$("#storedSECFilingLink" + currentId).html("No news");
				}

				// change the value of the control button to "Stop"

				$("#newsStatusLabel" + currentId).html("News links stored...");

				$("#controlButton" + currentId).html("Stop"); 



	   	} // end of marketwatch success function 

	}); // end of ajax call to Marketwatch   

}  // end of function storeOriginalStateOfNews 


// go through each news div and check for any new news

function checkAllDivsForNews()
{

	var symbolArray =  [];
	var symbolNotFound = false; 
	var checkSec = $("#checkbox-sec").is(":checked")?"1":"0";

	$(".allDivs").each(function(){

		currentId = $(this).attr("id"); 
		var currentId = currentId.replace("div", "");
		var checkNews = $("#checkForNewNews" + currentId).is(':checked')? "1": "0";
		var newsLabel = $("#newsStatusLabel" + currentId).html();
		var textFound = newsLabel.search("Looking up symbol"); 

		if ((checkNews == 1) && (textFound != -1))
		{
			symbolNotFound = true; 
			currentSymbol = $.trim($("#symbol" + currentId).val()); 
			currentSymbol = currentSymbol.toUpperCase(); 
			console.log("Symbol not found is: " + currentSymbol); 
		}
	}); // allDivs.each()

	if (symbolNotFound == true)
	{
		playSymbolNotFoundInList(); 
		return; 	
	}

	$(".allDivs").each(function(){

		var modifiedSymbol; 
		var currentId = $(this).attr("id"); 
 		var currentId = currentId.replace("div", "");
 		var checkNews = $("#checkForNewNews" + currentId).is(':checked')? "1": "0";
		var lowValue = $.trim($("#lowValue" + currentId).val()); 
		var lowValuePercentage = $("#low" + currentId).html(); 
		var cikNumber= $.trim($("#cikNumber" + currentId).html()); 
    var checkBigCharts; 

        // We don't start checking BigCharts until 6:45 AM, 645 - the 9:30 ET opening candle is 15 min old by then, so no pre-market lows
        if (getCurrentTime() >= 645)
		{
    	checkBigCharts = $("#checkForBigCharts" + currentId).is(':checked')? "1": "0";
    }
    else 
    {
    	checkBigCharts = 0; 
    }

    var previousCloseString = getPreviousCloseString(currentId); 
		var originalSymbol = $.trim($("#symbol" + currentId).val()); 
		var offerPrice = $.trim($("#offerPrice" + currentId).val());
		var positionOfPeriod = originalSymbol.indexOf(".");	
		var orderStub = $("#orderInput" + currentId).val();		
		var volumeNotes = $("#volumeNotesText" + currentId).val();
		var individualNotes = $("#individualNotesText" + currentId).val();

    if (positionOfPeriod > -1)
    {
        // if any stocks have a ".PD" or a ".WS", etc... 
        modifiedSymbol = originalSymbol.substr(0, positionOfPeriod); 
    }
		else if (originalSymbol.length == 5)
		{
			modifiedSymbol = originalSymbol.slice(0,-1); 
		}
		else
		{
			modifiedSymbol = originalSymbol;    		
		}

		symbolArray.push({
			"modifiedSymbol": modifiedSymbol, 
			"originalSymbol" : originalSymbol,
			"offerPrice" : offerPrice, 
			"checkNews" : checkNews, 
			"idNumber": currentId, 
			"lowValue": lowValue, 
			"lowPercentage" : lowValuePercentage, 
			"checkBigCharts": checkBigCharts, 
			"cikNumber": cikNumber, 
			"previousCloseString": previousCloseString, 
			"orderStub": orderStub, 
			"volumeNotes": volumeNotes, 
			"individualNotes": individualNotes 
		});

	}); // allDivs.each()




	var globalNewsFlag = false;
	var globalCloseToCurrentLow = false;
	var globalCancelHighRiskTrades = false; 
	var globalVolumeAlert = false;
	var globalBigChartsAlert = false; 

console.log("************************************"); 
console.log("symbolArray going to the back end is:");
console.log(symbolArray); 

	$.ajax({
   		url: "newsproxy.php",
			data: {symbols: JSON.stringify(symbolArray), 
						 checkSec: checkSec}, 
		async: true,	   		
			dataType: 'json',
			success:  function (data) {

                if ((data.newHalts == 1) || (data.resumingToday == 1)) {
                    console.log("ALARM CONDITION MET");
                    if ($("#checkbox-check-halts").is(":checked")) {
                        console.log("PLAYING SOUND");
                        playCheckTradeHalts();
                    }
                }
				var haltSymbolList = data.halt_symbol_list; 

				delete data.haltstring;
				delete data.halt_symbol_list; 

				$.each(data, function(index,item) {

					var yahooFirstLink = ""; 
					var yahooFirstLinkTitle = "";
					var yahooCompanyName = ""; 
					var stockOrFund = ""; 
					var mwMainContentLink1 = ""; 
					var mwMainContentLink1Title = "";
					var mwPartnerHeadlinesLink1 = ""; 
					var mwPartnerHeadlinesLink1Title = "";
					var secFilingLink1 = "";
					var secFilingLink1Title = "";
					var currentVolume = 0;
					var averageVolume = 0; 
					var averageVoulme30Day = 0;
					var volumeRatio = 0.0;
					var percentLow = 0.0;
					var offerPrice = 0.0;


					var newsFlag = false; 

					currentId = index; 

					var currentSymbol = $("#symbol" + currentId).val(); 

					var orderStub = $("#orderInput" + currentId).val();

					if (!orderStub) {
    					return; // skip this iteration
					}

					var orderStringSplit = orderStub.split(" "); 
					var previousClose = orderStringSplit[5]; 
					previousClose = parseFloat(previousClose.replace("$", "")); 

					// here we check if the current symbol (with no news and the "halt" button not checked) matches any halted symbols 
					// for non-news stocks, then we need to alert. 

					if (
						haltSymbolList.includes(currentSymbol) && 
						($("#noNewsDiv" + currentId).css("background-color") == "rgb(255, 161, 161)" ) && 
						 ($("#haltDiv" + currentId).css("background-color") == "rgb(235, 235, 224)")
						)
					{
						playOrderHasHaltedStock(); 
						$("#div" + currentId).css("background-color", "rgb(255, 0, 0)"); 
					}

					if (item.hasOwnProperty('yahoo'))
					{
						yahooData = JSON.parse(item.yahoo);
	   					yahooFound = yahooData.found; 
   						yahooCompanyName = yahooData.companyName; 

   						yahooFirstLink = yahooData.yahooInfo.url;
	   					yahooFirstLink = normalizeLink(yahooFirstLink); 

	   					yahooFirstLinkTitle = yahooData.yahooInfo.urlTitle;
	   					yahooFirstLinkTitle = normalizeHeadline(yahooFirstLinkTitle); 
					}

					if (item.hasOwnProperty('marketwatch_sec'))
					{
						mktWatchSECData = JSON.parse(item.marketwatch_sec); 

						mwMainContentLink1 = mktWatchSECData.mwMainHeadlines.url; 
						mwMainContentLink1 = normalizeLink(mwMainContentLink1); 

						mwMainContentLink1Title = mktWatchSECData.mwMainHeadlines.urlTitle;
						mwMainContentLink1Title = normalizeHeadline(mwMainContentLink1Title); 

						mwPartnerHeadlinesLink1 = mktWatchSECData.mwPartnerHeadLines.url; 
						mwPartnerHeadlinesLink1 = normalizeLink(mwPartnerHeadlinesLink1); 

						mwPartnerHeadlinesLink1Title = mktWatchSECData.mwPartnerHeadLines.urlTitle;
						mwPartnerHeadlinesLink1Title = normalizeHeadline(mwPartnerHeadlinesLink1Title); 

						secFilingLink1 = mktWatchSECData.secFiling.url; 
						secFilingLink1 = normalizeLink(secFilingLink1); 

						secFilingLink1Title = mktWatchSECData.secFiling.urlTitle;
						secFilingLink1Title = normalizeHeadline(secFilingLink1Title); 
					}

					if (item.statistics && item.statistics !== "undefined") {
					    statisticsData = JSON.parse(item.statistics);
					} else {
					    console.warn("Skipping item with no statistics:", item);
					    return; // or continue;
					}

   				currentVolume = statisticsData.currentVolume; 
   				averageVolume = statisticsData.averageVolume; 
   					
   				bigChartsPercentage = statisticsData.bigChartsPercentage; 
   				bigChartsPrice = statisticsData.bigChartsPrice; 


   				if (bigChartsPercentage == "ERR")
   				{
   					bigChartsPercentage = "GT 0"; 
   				}

   				averageVolume30Day = parseInt($("#volume30DayInput" + currentId).val().toString().replace(/\,/g,""));
   				volumeRatio = parseFloat($("#volumeRatio" + currentId).val());

   				percentLow = parseFloat(statisticsData.percentLow); 

   				lowValue = parseFloat(statisticsData.lowValue);

					if (lowValue == 0)
					{
							lowValue = $.trim($("#lowValue" + currentId).val()); 
					}

					if (percentLow == 100)
					{
						percentLow = ((previousClose - lowValue) / previousClose) * 100;
						percentLow = percentLow.toFixed(2); 
					}

					if (!Number.isNaN(percentLow)) {
							$("#low" + currentId).html(percentLow);
						}

					$("#lowValue" + currentId).val(lowValue);

					var orderInput = $("#orderInput" + currentId).val(); 
					var myRegexp = /\((.*?)\)/g; 
					var match = myRegexp.exec(orderInput);

					if (match != null)
					{
						$("#volumeAmountSpan" + currentId).html(currentVolume.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","));

						if ($("#turnVolumeRed" + currentId).is(':checked'))
						{
							if (parseInt(currentVolume) > (averageVolume30Day*volumeRatio))
							{
								$("#volumeAmountDiv" + currentId).css("background-color", "rgb(255, 0, 0)"); 
							}
							else
							{	
								$("#volumeAmountDiv" + currentId).css("background-color", "#EBEBE0");	
							}
						}
						else
						{
							$("#volumeAmountDiv" + currentId).css("background-color", "#EBEBE0");	
						}

						if ($("#playVolumeSound" + currentId).is(':checked'))
						{
							if (parseInt(currentVolume) > (averageVolume30Day*volumeRatio))
							{
								globalVolumeAlert = true;
							}
						}

						var dateObj = new Date(); 
						var hours = dateObj.getHours(); 
						var minutes = dateObj.getMinutes();
						if (minutes < 10)
						{
							minutes = "0" + minutes.toString(); 
						}
						var currentTime = hours.toString().concat(minutes); 
						currentTime = parseInt(currentTime); 

						var highRiskValue = parseInt(document.getElementById('highRiskValueSpan' + currentId).innerHTML);

						var currentPercentage = match[1];
						currentPercentage = currentPercentage.replace("%", ""); 	
						currentPercentage = parseFloat(currentPercentage);

						if ( 
									($("#highRiskValueDiv" + currentId).css("background-color") === "rgb(0, 255, 0)")
 									&& (currentTime > 800)
							)
						{
							  globalCancelHighRiskTrades = true; 
						}

						var lowInput = parseFloat($("#lowInput" + currentId).val());
						var currentMinusLow = currentPercentage - lowInput;

						if ((currentMinusLow) < percentLow)
						{
							$("#lowWrapper" + currentId).css("background-color", "#FFA500");
							if ($("#checkForLow" + currentId).is(':checked'))
							{
								globalCloseToCurrentLow = true;
							}
						}
						else
						{
							$("#lowWrapper" + currentId).css("background-color", "#EBEBE0");
						}

						var bigChartsDifference = calculateBigChartsDifference(currentId, bigChartsPrice); 

                        // We don't start checking BigCharts until 6:45 AM (same as the fetch gate)

                        if (getCurrentTime() >= 645)
						{
								if ($("#checkForBigCharts" + currentId).is(':checked'))
								{
									if (bigChartsPercentage == "NF")
   								{
   				  				$("#bigChartsPercentageMain" + currentId).html("NOT FOUND"); 
   								}
   								else
   								{
											var currentBigChartsString = $("#bigChartsPercentageMain" + currentId).html(); 
											var currnentBigChartsValues = currentBigChartsString.split(" "); 
											var currentBigChartsPrice = currnentBigChartsValues[0]; 
											currentBigChartsPrice = currentBigChartsPrice.replace("$", ""); 
											currentBigChartsPrice = parseFloat(currentBigChartsPrice); 

											if ((bigChartsPrice < currentBigChartsPrice) || isNaN(currentBigChartsPrice))
											{
   												$("#bigChartsPercentageMain" + currentId).html("$" + bigChartsPrice + " (" + bigChartsPercentage + "%) (" + bigChartsDifference + ")"); 												
											}
   								}

   								if ((previousClose < 1.00) && ((bigChartsDifference < 11.5) && (bigChartsDifference > 0))) 
   								{
   									$("#bigChartsWrapper" + currentId).css("background-color", "#FFA1A1");
										globalBigChartsAlert = true;
   								}
   								else if (((bigChartsDifference) < 9.50)	&& (bigChartsDifference > 0))
									{
										$("#bigChartsWrapper" + currentId).css("background-color", "#FDC7C7");
										globalBigChartsAlert = true;
									}
									else
									{
										$("#bigChartsWrapper" + currentId).css("background-color", "#EBEBE0");
									}
								}
								else
								{
									$("#bigChartsWrapper" + currentId).css("background-color", "#EBEBE0");
   								$("#bigChartsPercentageMain" + currentId).html(""); 
								}
						}

					}

						var storedLinkYahooTitle = $("#storedYahooLink" + currentId).find("a:first").text();

console.log("normalizeHeadline(yahooFirstLinkTitle) is " + normalizeHeadline(yahooFirstLinkTitle)); 
console.log("normalizeHeadline(storedLinkYahooTitle) is " +  normalizeHeadline(storedLinkYahooTitle)); 

						if (
						       yahooFirstLinkTitle !== "" 
						    && !isUselessArticle(yahooFirstLinkTitle)
						)
						{
			 				// then if there was currently no news stored, 
	 						if ($("#storedYahooLink" + currentId).html() == "No news")     
				 				{
                                    if ($("#lowVolumeDiv" + currentId).css("background-color") === "rgb(255, 255, 0)") {

									   $("#newsResultsDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
                                    }
                                    else if ($("#haltedTDiv" + currentId).css("background-color") === "rgb(144, 213, 255)") {
                                        $("#newsResultsDiv" + currentId).css("background-color", "rgb(144, 213, 255)"); 
                                    }
                                    else
                                    {
                                        $("#newsResultsDiv" + currentId).css("background-color", "#FFA1A1"); 
                                    }

	 								$("#newsStatusLabel" + currentId).html("<a target='_blank' href='" + yahooFirstLink + "'>" + yahooFirstLinkTitle + " - Yahoo</a> - " + getCurrentTimeAMPM());
									if ($("#controlButton" + currentId).html().toString() == 'Stop')
									{
// 									 	$("#newsStatusLabel" + currentId).append(" - " + getCurrentTimeAMPM()); 
									}	
									$("#controlButton" + currentId).html("Start"); 
									newsFlag = true; 

		 						}  // or what just came back is different than what was previously stored
	 							else if (normalizeHeadline(yahooFirstLinkTitle) != normalizeHeadline(storedLinkYahooTitle)) 
	 							{
                                    if ($("#lowVolumeDiv" + currentId).css("background-color") === "rgb(255, 255, 0)") {

                                       $("#newsResultsDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
                                    }
                                    else if ($("#haltedTDiv" + currentId).css("background-color") === "rgb(144, 213, 255)") {
                                        $("#newsResultsDiv" + currentId).css("background-color", "rgb(144, 213, 255)"); 
                                    }
                                    else
                                    {
                                        $("#newsResultsDiv" + currentId).css("background-color", "#FFA1A1"); 
                                    }


	 								$("#newsStatusLabel" + currentId).html("<a target='_blank' href='" + yahooFirstLink + "'>" + yahooFirstLinkTitle + " - Yahoo</a> - " + getCurrentTimeAMPM());
									if ($("#controlButton" + currentId).html().toString() == 'Stop')
									{
//									 	$("#newsStatusLabel" + currentId).append(" - " + getCurrentTimeAMPM()); 
									}	
									$("#controlButton" + currentId).html("Start"); 						
									newsFlag = true; 
		 						}

	 					}  // if we bring back a yahoo link 

					var storedLinkMWTitle = $("#storedMarketWatchMainLink" + currentId).find("a:first").text(); 

console.log("normalizeHeadline(mwMainContentLink1Title) is " + normalizeHeadline(mwMainContentLink1Title));
console.log("normalizeHeadline(storedLinkMWTitle) is " + normalizeHeadline(storedLinkMWTitle));  

		 			// if we bring back a marketwatch main table link 
					if (
					       mwMainContentLink1Title !== "" 
					    && !isUselessArticle(mwMainContentLink1Title)
						)
	 					{
			 				if ($("#storedMarketWatchMainLink" + currentId).html() == "No news")
	 						{
                                if ($("#lowVolumeDiv" + currentId).css("background-color") === "rgb(255, 255, 0)") {

                                   $("#newsResultsDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
                                }
                                else if ($("#haltedTDiv" + currentId).css("background-color") === "rgb(144, 213, 255)") {
                                   $("#newsResultsDiv" + currentId).css("background-color", "rgb(144, 213, 255)"); 
                                }
                                else
                                {
                                    $("#newsResultsDiv" + currentId).css("background-color", "#FFA1A1"); 
                                }

								$("#newsStatusLabel" + currentId).html("<a target='_blank' href='" + mwMainContentLink1 + "'>" + mwMainContentLink1Title + " - Seeking Alpha</a> - " + getCurrentTimeAMPM());
								if ($("#controlButton" + currentId).html().toString() == 'Stop')
								{
//								 	$("#newsStatusLabel" + currentId).append(" - " + getCurrentTimeAMPM()); 
								}							
								$("#controlButton" + currentId).html("Start"); 						 					
								newsFlag = true; 					
	 						}
	 						else if (normalizeHeadline(mwMainContentLink1Title) != normalizeHeadline(storedLinkMWTitle)) 
	 						{
                                if ($("#lowVolumeDiv" + currentId).css("background-color") === "rgb(255, 255, 0)") {

                                   $("#newsResultsDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
                                }
                                else if ($("#haltedTDiv" + currentId).css("background-color") === "rgb(144, 213, 255)") {
                                   $("#newsResultsDiv" + currentId).css("background-color", "rgb(144, 213, 255)"); 
                                }
                                else
                                {
                                    $("#newsResultsDiv" + currentId).css("background-color", "#FFA1A1"); 
                                }

								$("#newsStatusLabel" + currentId).html("<a target='_blank' href='" + mwMainContentLink1 + "'>" + mwMainContentLink1Title + " - Seeking Alpha</a> - " + getCurrentTimeAMPM());
								if ($("#controlButton" + currentId).html().toString() == 'Stop')
								{
//								 	$("#newsStatusLabel" + currentId).append(" - " + getCurrentTimeAMPM()); 
								}							
								$("#controlButton" + currentId).html("Start"); 						 					 					
								newsFlag = true; 
	 						}

	 					}  // if we bring back a marketwatch main link  

					var storedLinkMWPartnerTitle = $("#storedMarketWatchPartnerLink" + currentId).find("a:first").text(); 

console.log("normalizeHeadline(mwPartnerHeadlinesLink1Title) is " + normalizeHeadline(mwPartnerHeadlinesLink1Title));
console.log("normalizeHeadline(storedLinkMWPartnerTitle) is " + normalizeHeadline(storedLinkMWPartnerTitle)); 

	 				// if we bring back a marketwatch partner headlines link 
					if (
					       mwPartnerHeadlinesLink1Title !== "" 
					    && !isUselessArticle(mwPartnerHeadlinesLink1Title)
						)
	 					{
							if ($("#storedMarketWatchPartnerLink" + currentId).html() == "No news")
	 						{	

                                if ($("#lowVolumeDiv" + currentId).css("background-color") === "rgb(255, 255, 0)") {

                                   $("#newsResultsDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
                                }
                                else if ($("#haltedTDiv" + currentId).css("background-color") === "rgb(144, 213, 255)") {
                                   $("#newsResultsDiv" + currentId).css("background-color", "rgb(144, 213, 255)"); 
                                }
                                else
                                {
                                    $("#newsResultsDiv" + currentId).css("background-color", "#FFA1A1"); 
                                }

								$("#newsStatusLabel" + currentId).html("<a target='_blank' href='" + mwPartnerHeadlinesLink1 + "'>" + mwPartnerHeadlinesLink1Title + " - Street Insider</a> - " + getCurrentTimeAMPM());
								if ($("#controlButton" + currentId).html().toString() == 'Stop')
								{
//									 $("#newsStatusLabel" + currentId).append(" - " + getCurrentTimeAMPM()); 
								}							
								$("#controlButton" + currentId).html("Start"); 						 					 					
								newsFlag = true; 					
	 						}
	 						else if (normalizeHeadline(mwPartnerHeadlinesLink1Title) != normalizeHeadline(storedLinkMWPartnerTitle)) 
	 						{
                                if ($("#lowVolumeDiv" + currentId).css("background-color") === "rgb(255, 255, 0)") {

                                   $("#newsResultsDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
                                }
                                else if ($("#haltedTDiv" + currentId).css("background-color") === "rgb(144, 213, 255)") {
                                   $("#newsResultsDiv" + currentId).css("background-color", "rgb(144, 213, 255)"); 
                                }
                                else
                                {
                                    $("#newsResultsDiv" + currentId).css("background-color", "#FFA1A1"); 
                                }

								$("#newsStatusLabel" + currentId).html("<a target='_blank' href='" + mwPartnerHeadlinesLink1 + "'>" + mwPartnerHeadlinesLink1Title + " - Street Insider</a> - " + getCurrentTimeAMPM());
								if ($("#controlButton" + currentId).html().toString() == 'Stop')
								{
//								 	$("#newsStatusLabel" + currentId).append(" - " + getCurrentTimeAMPM()); 
								}							
								$("#controlButton" + currentId).html("Start"); 						 					 					
								newsFlag = true; 					
	 						}

	 					} // if we bring back a marketwatch partner headlines link 

	 				// if we bring back a SEC link 
					if ((secFilingLink1Title != "") && (secFilingLink1Title != "NO SEC"))
					{
						if ($("#storedSECFilingLink" + currentId).html() == "No news")
	 					{
                            if ($("#lowVolumeDiv" + currentId).css("background-color") === "rgb(255, 255, 0)") {

                               $("#newsResultsDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
                            }
                            else if ($("#haltedTDiv" + currentId).css("background-color") === "rgb(144, 213, 255)") {
                               $("#newsResultsDiv" + currentId).css("background-color", "rgb(144, 213, 255)"); 
                            }
                            else
                            {
                                $("#newsResultsDiv" + currentId).css("background-color", "#FFA1A1"); 
                            }

							$("#newsStatusLabel" + currentId).html("<a target='_blank' href='" + secFilingLink1 + "'>" + secFilingLink1Title + " - SEC</a>");
							if ($("#controlButton" + currentId).html().toString() == 'Stop')
							{
//								 $("#newsStatusLabel" + currentId).append(" - " + getCurrentTimeAMPM()); 
							}							
							$("#controlButton" + currentId).html("Start"); 						 					 					
							newsFlag = true; 					
	 					}
	 					else if (secFilingLink1Title != $("#storedSECFilingLink" + currentId).find("a:first").text()) 
	 					{
							var storedSECFilingLinkTitle = $("#storedSECFilingLink" + currentId).find("a:first").text(); 

                            if ($("#lowVolumeDiv" + currentId).css("background-color") === "rgb(255, 255, 0)") {

                               $("#newsResultsDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
                            }
                            else if ($("#haltedTDiv" + currentId).css("background-color") === "rgb(144, 213, 255)") {
                               $("#newsResultsDiv" + currentId).css("background-color", "rgb(144, 213, 255)"); 
                            }
                            else
                            {
                                $("#newsResultsDiv" + currentId).css("background-color", "#FFA1A1"); 
                            }

							$("#newsStatusLabel" + currentId).html("<a target='_blank' href='" + secFilingLink1 + "'>" + secFilingLink1Title + " - SEC</a>");
							if ($("#controlButton" + currentId).html().toString() == 'Stop')
							{
//								 $("#newsStatusLabel" + currentId).append(" - " + getCurrentTimeAMPM()); 
							}							
							$("#controlButton" + currentId).html("Start"); 						 					 					
							newsFlag = true; 					
	 					}

					} // if we bring back a marketwatch or SEC

// 					$("#div" + currentId).css("background-color", "#ADAD85"); 

					if ($("#checkForNewNews" + currentId).is(':checked'))
					{
						if (newsFlag == false)
						{				
							var timeStamp = getCurrentTimeAMPM();
	 						$("#newsStatusLabel" + currentId).html("No new news..." + timeStamp);
							$("#newsResultsDiv" + currentId).css("background-color", "#EBEBE0"); 
	 					}
	 					else 
	 					{
		 					globalNewsFlag = true; 
	 					}
						newsFlag = false; 
					}

				});  // $.each 

				if (globalNewsFlag == true)
				{
					playAirRaidSiren();
				}

				if (globalCloseToCurrentLow == true)
				{
					playWaterSplash(); 
				}

				if (globalCancelHighRiskTrades == true)
				{
					playCancelHighRiskTrades(); 
				}

				if (globalVolumeAlert == true)
				{
					playCarDriveBy();
				}

				if (globalBigChartsAlert == true)
				{
					playBigCharts(); 
				}

			}  // end of yahoo success function
	});  // end of ajax call for yahoo finance  

} // checkAllDivsForNews() 


// the timer 

function timedCount()
{

    checkAllDivsForNews(); 

}  // timedCount() 


// initialize function

$(function () {

startTimer(); 

// expand all divs

$("#expandAllButton").click(function(){

	expandAll();

}); // addSymbolButton.click 


// colllapse  all divs

$("#collapseAllButton").click(function(){

	collapseAll();

}); // addSymbolButton.click 



// the large "Add Symbol" button click

$("#addSymbolButton").click(function(){

	createNewNewsEntry();

}); // addSymbolButton.click 

// the large "Add Symbol" button click

$("#add_and_start_button").click(function(){

	new_symbol = $("#add_and_start_text").val().trim();

	if (new_symbol == "")
	{
		alert("Please type in a symbol");
	}
	else
	{
		createNewNewsEntry();
		highestIdNumber = $(".allDivs").last().attr('id');
		highestIdNumber = highestIdNumber.replace("div", ""); 	
		$("#symbol" + highestIdNumber).val(new_symbol)
		$("#add_and_start_text").val("");	
		document.getElementById('controlButton' + highestIdNumber).click();
	}

}); // add_and_start_button.click 


$( "#add_and_start_text" ).keyup(function(){

	symbol = $.trim($(this).val());

	if (symbol.length > 7)
	{
		alert("Check symbol for accuracy"); 
	}

	$(".symbolTextInput").each(function()
	{
		if ($(this).val() == symbol)
		{
			alert("You already have an order placed for " + symbol);
			$("#add_and_start_text").val("");
		}
	}); 

	var notChasingArray = [];
    $.each($('#notChasing').val().split(/\n/), function(i, line){
		var wordArray = line.split(/ /);
		if (wordArray[0] == symbol)
		{
			alert(line);
			$("#add_and_start_text").val("");
		}

    });

});  // when you past the order into the orderInput text field.





// the large "Start/Stop Timer" button click

$("#startStopTimerButton").click(function(){

//	if ( $(this).html() == "Start Timer" )
//	{
//		$(this).html("Stop Timer"); 
		timedCount(); 	
//	}
//	else
//	{
//		$(this).html("Start Timer"); 
//		clearInterval(timerVariable); 
//	}

}); // startStopTimerButton.click 


$("#printButton").click(function(){

	playCancelTrades(); 
	var finalString = ""; 

			$(".allDivs").each(function()
			{

				var currentId = $(this).attr("id"); 
 				var currentId = currentId.replace("div", "");
 				var symbol = $("#symbol" + currentId).val(); 
 				var orderInput = $("#orderInput" + currentId).val();
 				var indiviualNotes = $("#individualNotesText" + currentId).val();
 				var lowValue = $("#lowValue" + currentId).val(); 
 				var lowValuePercentage = $("#low" + currentId).html(); 
 				var highRiskSpike = $("#highRiskValueDiv" + currentId).text(); 
				var offering = $("#offerPrice" + currentId).val(); 
				var volumeNotes = $("#volumeNotesText" + currentId).val(); 


 				highRiskSpike = highRiskSpike.trim(); 

 				if (highRiskSpike != "")
 				{
 					highRiskSpike = "<br>-- HIGH RISK: " + highRiskSpike + "%"; 
 				}

 				if (offering != "")
 				{
 					offering = "<br>-- OFFERING at $" + offering; 
 				}


 				finalString += "DON'T FORGET TO CANCEL YOUR TRADES<br><br>" +  symbol + " " + orderInput + "<br>-- Low was " + lowValue + " (" + lowValuePercentage +  "%) " + highRiskSpike + offering +  "<br>-- ORDER STAMPS: " + indiviualNotes + "<br>-- NOTES: " + volumeNotes + "<br><br>*****************************<br><br>";

			}); 

	
			$("#print-orders-inner-div").html(finalString); 

			var printOrdersModal = document.getElementById('print-orders');
    	printOrdersModal.style.display = "block"; 

}); 


$("#multipleOrders").click(function(){

	var finalString = ""; 

			$(".allDivs").each(function()
			{

				var currentId = $(this).attr("id");
 				var currentId = currentId.replace("div", "");
 				var symbol = $("#symbol" + currentId).val(); 
 				var orderInput = $("#orderInput" + currentId).val();
 				var highRiskSpike = $("#highRiskValueDiv" + currentId).text(); 
				var tier = $("#volumeNotesText" + currentId).val(); 



 				highRiskSpike = highRiskSpike.trim(); 

 				if (highRiskSpike != "")
 				{
 					highRiskSpike = "HIGH_RISK"; 
 				}
 				else
 				{
 					highRiskSpike = "NON_HIGH_RISK"; 
 				}

    		if ($("#importantDiv" + currentId).css("background-color") == "rgb(255, 0, 0)")
    		{  
    			var orderStringArray = orderInput.split(" ");
		 			finalString += symbol + " " + orderInput + " " + tier + "<br>"; 
			  } 
			}); 

			finalString +=  "<br><br>"; 



		$("#multiple-orders-inner-div").html(finalString); 

		var multipleOrdersModal = document.getElementById('multiple-orders');
    multipleOrdersModal.style.display = "block"; 
}); 

// the "Start" button click

$(document.body).on('click', ".controlButton", function(){

	currentId = $(this).attr("id"); 
	currentId = currentId.replace("controlButton", ""); 

	if ($(this).html() == "Start")
	{	
		var currentTime = getCurrentTimeAMPM();
		var currentNotesVal = $("#volumeNotesText" + currentId).val(); 
		var newNotesVal = currentNotesVal + "reset " + currentTime + " -- "; 
		var checkBigCharts = 0;   // first time around we aren't checking bigCharts 
		$("#volumeNotesText" + currentId).val(newNotesVal); 

		$("#newsResultsDiv" + currentId).css("background-color", "#EBEBE0");		
		$("#newsStatusLabel" + currentId).html("Status...")		
		currentSymbol = $.trim($("#symbol" + currentId).val()); 
		currentSymbol = currentSymbol.toUpperCase(); 

		if (currentSymbol == "")
		{
			alert("Please type in a symbol");
		}
		else 
		{
   			var originalSymbol = currentSymbol; 
   			var modifiedSymbol = currentSymbol; 
   			var symbol;
   			var positionOfPeriod; 

   			positionOfPeriod = originalSymbol.indexOf(".");
   			stringLength = originalSymbol.length; 

//            $("#aiNotesText" + currentId).val("");
			$("#storedYahooLink" + currentId).html("");
			$("#storedMarketWatchMainLink" + currentId).html("");			
			$("#storedMarketWatchPartnerLink" + currentId).html("");
			$("#storedMarketWatchPRLink" + currentId).html("");
			$("#storedSECFilingLink" + currentId).html("");

		   	// take out the 5th "W/R/Z" for symbols like CBSTZ. 


  			if (positionOfPeriod > -1)
   			{
   				// if any stocks have a ".PD" or a ".WS", etc... 
					modifiedSymbol = originalSymbol.substr(0, positionOfPeriod); 
   			}
   			else if (originalSymbol.length == 5)
   			{
   				modifiedSymbol = originalSymbol.slice(0,-1); 
   			}
    		else
   			{
				modifiedSymbol = originalSymbol;    		
		   	}

		  var previousCloseString = getPreviousCloseString(currentId); 

			storeOriginalStateOfNews(originalSymbol, modifiedSymbol, currentId, previousCloseString); 

			originalSymbol = originalSymbol.replace(/\.p\./gi, ".P"); 

																								
//			$("#startStopTimerButton").show();			
// 			timedCount();
		}
	}
	else if ($(this).html() == "Stop")
	{
		$("#newsStatusLabel" + currentId).removeClass("hasNews");
		$("#newsStatusLabel" + currentId).html("Status..."); 	
 		$(this).html("Start");
	}

});  // when the user clicks the "start" button


// Lookup button: opens this row's symbol in newslookup (new tab)
$(document.body).on('click', ".lookupButton", function(){

    var rowId  = $(this).attr("id").replace("lookupButton", "");
    var symbol = $.trim($("#symbol" + rowId).val()).toUpperCase();

    if (symbol === "") return;          // no symbol typed in this row yet

    window.open("../newslookup/index.php?symbol=" + encodeURIComponent(symbol) + "&check-sec=1", "_blank");
});

// E*T button: places this row's order on E*TRADE, using newslookup's order script
$(document.body).on('click', ".etradeOrderButton", function(){

    var rowId     = $(this).attr("id").replace("etradeOrderButton", "");
    var symbol    = $.trim($("#symbol" + rowId).val()).toUpperCase();
    var orderStub = $.trim(symbol + " " + $.trim($("#orderInput" + rowId).val()));   // same text the Copy button builds

    if (symbol === "" || orderStub.indexOf("BUY") === -1) { alert("No order in this row yet."); return; }

    if (!confirm("Place this order on E*TRADE?\n\n" + orderStub.split("--")[0])) return;   // delete this line for no confirmation

    $.ajax({
        url: '../newslookup/etrade-order-chat-gpt.php',
        type: 'POST',
        data: { order_stub: orderStub },
        dataType: 'json',
        success: function (response) {
            console.log("E*TRADE response:", response);
            if (response.success === true) alert("\u2705 " + symbol + " order placed successfully!");
            else                           alert("\u274C " + symbol + " order failed at " + response.stage);
        },
        error: function (xhr) {
            console.error("E*TRADE order error:", xhr.status, xhr.responseText);
            alert("\u274C " + symbol + " order did not go through:\n\n" + String(xhr.responseText || "HTTP " + xhr.status).slice(0, 300));
        }
    });
});


// When the user clicks on the "D" (for down) button, to lower the percentage down 1 percent at a time. 
$(document.body).on('click', ".downButton", function(){

	currentId = $(this).attr("id"); 
	currentId = currentId.replace("downButton", ""); 

	var orderStub = $("#orderInput" + currentId).val();

	var orderStringSplit = orderStub.split(" "); 
	var percentage = orderStringSplit[3]; 

	percentage = percentage.slice(1, -1); 
	percentage = percentage.slice(0, -1); 

	percentageFloat = parseFloat(percentage); 
	percentageFloat = percentageFloat + 0.25; 

	var newOrderStub = orderStringSplit[0] + " " + orderStringSplit[1] + " " + orderStringSplit[2] + " (" + percentageFloat.toFixed(2) + "%) " + orderStringSplit[4] + " " + orderStringSplit[5]; 

	$("#orderInput" + currentId).val(newOrderStub); 

	reCalcOrderStub(currentId); 

//	orderString = $("#orderInput" + currentId).

}); 

function smartRound(shares) {
    if (shares >= 1000) {
        return Math.round(shares / 100) * 100;  // Round to nearest 100
    } else if (shares >= 200) {
        return Math.round(shares / 50) * 50;    // Round to nearest 50
    } else if (shares >= 50) {
        return Math.round(shares / 10) * 10;    // Round to nearest 10
    } else {
        return Math.round(shares / 5) * 5;      // Round to nearest 5
    }
}

// When the user clicks on the "L" button for 10 percent below the current low button, to bump it down 10% past whatever the 
// current low-of-the-day is, if it recovered 5% ore more from it 
$(document.body).on('click', ".lowSeparation", function(){
    currentId = $(this).attr("id"); 
    currentId = currentId.replace("lowSeparation", ""); 
    var orderStub = $("#orderInput" + currentId).val();
    var orderStringSplit = orderStub.split(" "); 
    var currentLow = parseFloat($("#lowValue" + currentId).val()); 
    var newPrice = currentLow - currentLow*0.1;
    var previousClose = orderStringSplit[5]; 
    previousClose = parseFloat(previousClose.replace("$", "")); 
    if (newPrice >= 1.00)
    {
        newPrice = newPrice.toFixed(2);
    }
    else 
    {
        if (previousClose >= 1.00)
        {
            newPrice = newPrice.toFixed(2);
        }
        else 
        {
            newPrice = newPrice.toFixed(4); 
        }
    }

    // Grab amountSpending and calculate optimally rounded number of shares
    var amountSpending = parseFloat($("#amountSpending" + currentId).val());
    var rawShares = amountSpending / parseFloat(newPrice);
    var newShares = smartRound(rawShares);

    var prevCloseMinusNewPrice = previousClose - newPrice;
    var prevCloseMinusNewPriceDivPrevClose = prevCloseMinusNewPrice/previousClose; 
    var newPercentage = ((previousClose - newPrice)/previousClose)*100.00; 
    var newPercentage = newPercentage.toFixed(2); 
    var newOrderStub = orderStringSplit[0] + " " + newShares + " $" + newPrice + " (" + newPercentage + "%) " + orderStringSplit[4] + " " + orderStringSplit[5];
    $("#orderInput" + currentId).val(newOrderStub); 
    $("#fullOrder" + currentId).val($("#symbol" + currentId).val() + " " + $("#orderInput" + currentId).val());
    var copyTextarea = $("#fullOrder" + currentId);
    copyTextarea.select();
    try 
    {
        var successful = document.execCommand('copy');
        var msg = successful ? 'successful' : 'unsuccessful';
        alert($("#fullOrder" + currentId).val() + " successfully copied");
    } 
    catch (err) 
    {
        alert('Order did not succesfully copy');
    }
    writeTradeStamp(currentId, "Low");   
});

// When the user clicks on the "B" button for 10 percent big charts separation button, to bump it down 10% past whatever the 
// last bigcharts value was 
$(document.body).on('click', ".bigChartsSeparation", function(){

	currentId = $(this).attr("id"); 
	currentId = currentId.replace("bigChartsSeparation", ""); 

	var bigChartsString = $("#bigChartsPercentageMain" + currentId).html(); 

	var bigChartsValues = bigChartsString.split(" "); 
	var bigChartsPrice = bigChartsValues[0]; 
	bigChartsPrice = bigChartsPrice.replace("$", ""); 
	bigChartsPrice = parseFloat(bigChartsPrice); 

	var orderStub = $("#orderInput" + currentId).val();
	var orderStringSplit = orderStub.split(" "); 
	var previousClose = orderStringSplit[5]; 
	previousClose = previousClose.replace("$", ""); 
	previousClose = parseFloat(previousClose); 
	var currentPrice = parseFloat(orderStringSplit[3].replace("$", "")); 

	var newPrice; 

	if (previousClose < 1.00)
	{
		newPrice = bigChartsPrice - bigChartsPrice*0.1251;
	}
	else 
	{
		newPrice = bigChartsPrice - bigChartsPrice*0.105;
	}

	if (previousClose >= 1.00)
	{
		newPrice = newPrice.toFixed(2); 

    let numberStr = newPrice.toString();

    // Split the number by the decimal point
    let parts = numberStr.split('.');

    // Truncate the last two decimal places
    let truncatedDecimal = parts[1].substring(0, 2);

    // Combine the integer part with the truncated decimal part
    let truncatedNumberStr = parts[0] + '.' + truncatedDecimal;

    newPrice = parseFloat(truncatedNumberStr); 
	}
	else
	{
		newPrice = newPrice.toFixed(4); 
	}

	var newPercentage = ((previousClose - newPrice)/previousClose)*100.00; 
	newPercentage = newPercentage.toFixed(2); 


	var newOrderStub = 	orderStringSplit[0] + " " + orderStringSplit[1] + " $" + newPrice + " (" + newPercentage + "%) " + orderStringSplit[4] + " " + orderStringSplit[5]; 

	if (newPrice > currentPrice)
	{ 
  	var bigChartsEmergencyModal = document.getElementById('big-charts-emergency');
    bigChartsEmergencyModal.style.display = "block"; 

 		$("#fullOrder" + currentId).val("--------------");

	  	var copyTextarea = $("#fullOrder" + currentId);
  		copyTextarea.select();
  		try 
  		{
		    var successful = document.execCommand('copy');
	    	var msg = successful ? 'successful' : 'unsuccessful';
		  	alert($("#fullOrder" + currentId).val() + " succesfully copied.");
  		} 
  		catch (err) 
  		{
		    alert('Order did not succesfully copy');
  		}
  }
  else
  {
		$("#orderInput" + currentId).val(newOrderStub); 

		reCalcOrderStub(currentId); 

 		$("#fullOrder" + currentId).val($("#symbol" + currentId).val() + " " + $("#orderInput" + currentId).val());

	  	var copyTextarea = $("#fullOrder" + currentId);
  		copyTextarea.select();
  		try 
  		{
		    var successful = document.execCommand('copy');
	    	var msg = successful ? 'successful' : 'unsuccessful';
		  	alert($("#fullOrder" + currentId).val() + " succesfully copied.");
  		} 
  		catch (err) 
  		{
		    alert('Order did not succesfully copy');
  		}
	}

	writeTradeStamp(currentId, "BigCharts");	 

}); 


// clicking on the up/down arrows to expand/contract the area which 
// displays the news links 


$(document.body).on('click', ".expandContractNews", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("expandContractNews", ""); 

	if ($("#upDownArrow" + currentId).attr("src") == "images/downArrow_smaller.jpg")
	{
		$("#upDownArrow" + currentId).attr("src", "images/upArrow_smaller.jpg")
		$("#div" + currentId).css("height", "270px");
	}
	else
	{
		$("#upDownArrow" + currentId).attr("src", "images/downArrow_smaller.jpg")
		$("#div" + currentId).css("height", "28px"); 	 	
	}	
});  // on clicking expand/contract news 


$(document.body).on('click', ".closeNewsEntry", function(){

	currentId = $(this).attr("id"); 
	currentId = currentId.replace("closeDiv", ""); 

	$("#div" + currentId).remove();    

});  // end of close news "X" click function

$(document.body).on('click', ".importantDiv", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("importantDiv", ""); 

    if ($("#importantDiv" + currentId).css("background-color") == "rgb(235, 235, 224)")
    {  
			$("#importantDiv" + currentId).css("background-color", "rgb(255, 0, 0)"); 
    } 
    else 
    {
    		$("#importantDiv" + currentId).css("background-color", "rgb(235, 235, 224)"); 
    }	
});  // on clicking important box with the "!"

$(document.body).on('click', ".offeringDiv", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("offeringDiv", ""); 

    if ($("#offeringDiv" + currentId).css("background-color") == "rgb(235, 235, 224)")
    {  
			$("#offeringDiv" + currentId).css("background-color", "rgb(0, 249, 255)"); 
    } 
    else 
    {
    		$("#offeringDiv" + currentId).css("background-color", "rgb(235, 235, 224)"); 
    }	

});  // on clicking offering box with the "O"

$(document.body).on('click', ".haltDiv", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("haltDiv", ""); 

	$("#div" + currentId).css("background-color", "#ADAD85"); 

    if ($("#haltDiv" + currentId).css("background-color") == "rgb(235, 235, 224)")
    {  
			$("#haltDiv" + currentId).css("background-color", "rgb(255, 0, 0)"); 
    } 
    else 
    {
    		$("#haltDiv" + currentId).css("background-color", "rgb(235, 235, 224)"); 
    }	

		var currentTime = getCurrentTimeAMPM();
		var currentNotesVal = $("#volumeNotesText" + currentId).val(); 
		var newNotesVal = currentNotesVal + "Halt inspected " + currentTime + " -- "; 
		$("#volumeNotesText" + currentId).val(newNotesVal); 



});  // on clicking high risk box with the "H"

$(document.body).on('click', ".highRiskValueDiv", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("highRiskValueDiv", ""); 

    if ($("#highRiskValueDiv" + currentId).css("background-color") == "rgb(235, 235, 224)")
    {  
			$("#highRiskDiv" + currentId).css("background-color", "rgb(0, 255, 0)"); 
			$("#highRiskValueDiv" + currentId).css("background-color", "rgb(0, 255, 0)"); 
    } 
    else 
    {
    		$("#highRiskDiv" + currentId).css("background-color", "rgb(235, 235, 224)"); 
    		$("#highRiskValueDiv" + currentId).css("background-color", "rgb(235, 235, 224)"); 
    }	
});  // on clicking high risk box with the "H"

$(document.body).on('click', ".lowVolumeDiv", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("lowVolumeDiv", ""); 

    if ($("#lowVolumeDiv" + currentId).css("background-color") == "rgb(235, 235, 224)")
    {  
			$("#lowVolumeDiv" + currentId).css("background-color", "rgb(255, 255, 0)"); 
    } 
    else 
    {
    		$("#lowVolumeDiv" + currentId).css("background-color", "rgb(235, 235, 224)"); 
    }	
});  // on clicking high risk box with the "L"



// ---------- NEW % / NEW PRICE boxes: recalculate the order stub on the spot ----------
// Stub format: "BUY 800 $0.2975 (60.86%) -- $0.76"   (the last $ value is the previous close)
// New % -> works out the price.  New price -> works out the %.  Shares come from that row's $ Spend box.

function getPrevCloseForRow(currentId) {
    var stub = $.trim($("#orderInput" + currentId).val() || "");
    var m = stub.match(/--\s*\$([\d.,]+)\s*$/);                          // " -- $0.76" at the end of the stub
    if (m) {
        var v = parseFloat(m[1].replace(/,/g, ""));
        if (v > 0) return {value: v, text: m[1].replace(/,/g, "")};      // keep it exactly as pasted
    }
    var stored = parseFloat($("#prevClose" + currentId).html());          // fallback: the stored value
    if (stored > 0) return {value: stored, text: stored.toFixed(stored < 1 ? 4 : 2)};
    return null;
}

function recalcOrderFromInput(currentId, mode) {          // mode: "pct" or "price"
    var prevClose = getPrevCloseForRow(currentId);
    if (!prevClose) {
        alert("Can't find the previous close for this row - paste the order stub first.");
        return;
    }

    var box   = mode === "pct" ? "#newPercentage" + currentId : "#newPrice" + currentId;
    var raw   = $.trim($(box).val()).replace(/[%$,\s]/g, "");
    var value = parseFloat(raw);
    var newPrice, priceText;

    if (mode === "pct") {
        if (!(value > 0 && value < 100)) {
            alert("Type a percentage between 0 and 100 (e.g. 60 = 60% below the previous close of $" + prevClose.text + ").");
            return;
        }
        newPrice = prevClose.value * (1 - value / 100);
        // same decimals rule as the L button: 4 decimals only when both the price and the previous close are under $1.00
        priceText = newPrice.toFixed((newPrice < 1 && prevClose.value < 1) ? 4 : 2);
    } else {
        if (!(value > 0 && value < prevClose.value)) {
            alert("Type a price above $0 and below the previous close ($" + prevClose.text + ").");
            return;
        }
        var typedDecimals = (raw.split(".")[1] || "").length;              // keep your price as typed (2 to 4 decimals)
        priceText = value.toFixed(Math.min(4, Math.max(2, typedDecimals)));
    }
    newPrice = parseFloat(priceText);

    var amountSpending = parseFloat($("#amountSpending" + currentId).val());
    if (!(amountSpending > 0)) {
        alert("The $ Spend box is empty or not a number.");
        return;
    }
    var rawShares = amountSpending / newPrice;
    var newShares = smartRound(rawShares);
    if (newShares < 1) newShares = Math.max(1, Math.floor(rawShares));    // very high-priced stock: at least 1 share

    var newPercentage = ((prevClose.value - newPrice) / prevClose.value * 100).toFixed(2);

    var stub = $.trim($("#orderInput" + currentId).val() || "");
    var side = stub.split(" ")[0] || "BUY";
    var newOrderStub = side + " " + newShares + " $" + priceText + " (" + newPercentage + "%) -- $" + prevClose.text;

    $("#orderInput" + currentId).val(newOrderStub);
    $("#prevClose" + currentId).html(prevClose.value);                    // keep the stored value in step with the stub
    $("#fullOrder" + currentId).val($("#symbol" + currentId).val() + " " + newOrderStub);

    var copyTextarea = $("#fullOrder" + currentId);
    copyTextarea.select();
    try {
        document.execCommand('copy');
        alert($("#fullOrder" + currentId).val() + " successfully copied.");
    } catch (err) {
        alert('Order did not succesfully copy');
    }

    writeTradeStamp(currentId, mode === "pct" ? "Pct" : "Price");

    // clear both boxes so only the "%" and "$" placeholders show again
    $("#newPercentage" + currentId).val("");
    $("#newPrice" + currentId).val("");
}

$(document.body).on('click', ".recalcNewPercentage", function () {
    recalcOrderFromInput($(this).attr("id").replace("recalcNewPercentage", ""), "pct");
});

$(document.body).on('click', ".recalcNewPrice", function () {
    recalcOrderFromInput($(this).attr("id").replace("recalcNewPrice", ""), "price");
});

// Enter in either box = same as clicking its button
$(document.body).on('keydown', ".newPercentage, .newPrice", function (e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    var id = $(this).attr("id");
    if (id.indexOf("newPercentage") === 0) recalcOrderFromInput(id.replace("newPercentage", ""), "pct");
    else                                   recalcOrderFromInput(id.replace("newPrice", ""), "price");
});


$(document.body).on('click', ".checkPK", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("checkPK", ""); 

 	if ($(this).is(':checked'))
 	{
		$("#orderInput" + currentId).css("background-color", "rgb(255,192,203)"); 
	}
	else
	{
		$("#orderInput" + currentId).css("background-color", "rgb(255,255,255)"); 
	}

});  // Highlight pink sheet orders pink.

$(document.body).on('click', ".checkBB", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("checkBB", ""); 

 	if ($(this).is(':checked'))
 	{
		$("#orderInput" + currentId).css("background-color", "rgb(255, 207, 158)"); 
 	}
 	else
 	{
		$("#orderInput" + currentId).css("background-color", "rgb(255, 255, 255)"); 
 	}
});  // Highlight BB orders orange.

$(document.body).on('click', ".copyOrderToClipboard", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("copyOrderToClipboard", ""); 

 	$("#fullOrder" + currentId).val($("#symbol" + currentId).val() + " " + $("#orderInput" + currentId).val());

  	var copyTextarea = $("#fullOrder" + currentId);
  	copyTextarea.select();
  	try 
  	{
	    var successful = document.execCommand('copy');
	    var msg = successful ? 'successful' : 'unsuccessful';
		  alert($("#fullOrder" + currentId).val() + " successfully copied.");
  	} 
  	catch (err) 
  	{
	    alert('Order did not succesfully copy');
  	}

	writeTradeStamp(currentId, "Copy");

});  // Copy current order to clipboard 


//split the order in half, to average down 
$(document.body).on('click', ".halfOrder", function(){
	
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("halfOrder", ""); 
	

	var orderStub = $("#orderInput" + currentId).val(); 
	var orderStringSplit = 	orderStub.split(" "); 

	var originalNumShares = orderStringSplit[1]; 
	numShares = parseInt(originalNumShares); 
	numShares = numShares/3; 

	numShares = (Math.floor(numShares/50)*50); 

    // if the final number of shares is less than 50 (i.e. 0), then we're going to just start over again and 
    //  round it to the nearest 10 

    if (numShares < 50)
    {
        originalNumShares = orderStringSplit[1]; 
		numShares = parseInt(originalNumShares); 
		numShares = numShares/3; 
        numShares = (Math.floor(numShares/10)*10); 
        if (numShares < 10)
        {
        	numShares = 10; 
        }
    }

	$("#orderInput" + currentId).val(orderStringSplit[0] + " " +  numShares + " " + orderStringSplit[2] + " " + orderStringSplit[3] + " " + orderStringSplit[4] + " " + orderStringSplit[5]); 

 	$("#fullOrder" + currentId).val($("#symbol" + currentId).val() + " " + $("#orderInput" + currentId).val());

  	var copyTextarea = $("#fullOrder" + currentId);
  	copyTextarea.select();
  	try 
  	{
	    var successful = document.execCommand('copy');
	    var msg = successful ? 'successful' : 'unsuccessful';
	    alert($("#fullOrder" + currentId).val() + " succesfully copied");
  	} 
  	catch (err) 
  	{
	    alert('Order did not succesfully copy');
  	}

	$("#averageDownDiv" + currentId).css("background-color", "rgb(255, 165, 0)"); 

	writeTradeStamp(currentId, "Half");

});  // Split the order in half, to average down



    // email the trade to Jay 
$(document.body).on('click', ".emailOrder", function(){

	currentId = $(this).attr("id"); 
	currentId = currentId.replace("emailOrder", ""); 

	var orderStub = $("#orderInput" + currentId).val();
	var orderStringSplit = orderStub.split(" "); 

	var symbol = $("#symbol" + currentId).val(); 
	var orderString = symbol + " " + orderStringSplit[0] + " " + orderStringSplit[1] + " " + orderStringSplit[2] + " " + orderStringSplit[3]; 

	  $.ajax({
	      url: "email.php",
	      data: {trade: orderString},
	       async: false, 
	      dataType: 'html',
	      success:  function (data) {
	        alert(data);
	      }
	  });  // end of AJAX call 

}); // end of e-mail trade button 

$(document.body).on('click', ".tierOneButton", function(){
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("tierOneButton", ""); 
 	$("#volumeNotesText" + currentId).val("ONE_TIER"); 
});  

$(document.body).on('click', ".tierTwoButton", function(){
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("tierTwoButton", ""); 
 	$("#volumeNotesText" + currentId).val("TWO_TIER"); 
});  

$(document.body).on('click', ".tierThreeButton", function(){
	currentId = $(this).attr("id"); 
 	currentId = currentId.replace("tierThreeButton", ""); 
 	$("#volumeNotesText" + currentId).val("THREE_TIER"); 
});  

function processOrder(currentId, orderStub, symbol, entryPrice, percentage, isNews, volAmt) {

    $(".symbolTextInput").each(function() {
        if ($(this).val() == symbol) {
            alert("You already have an order placed for " + symbol);
            $("#orderInput" + currentId).val("");
        }
    }); 

    if (!isNews) {
        $("#noNewsDiv" + currentId).css("background-color", "#FFA1A1"); 
    }

    if (!isNews && percentage < 79.00)
    {
        $("#orderInput" + currentId).css("background-color", "#CCE6FF"); 
        $("#symbol"     + currentId).css("background-color", "#CCE6FF");
    }
    else
    {
        $("#orderInput" + currentId).css("background-color", "#FFFFFF"); 
        $("#symbol"     + currentId).css("background-color", "#FFFFFF");
    }

    if (volAmt !== "") {
        $("#volume30DayInput" + currentId).val(volAmt);  
        $("#turnVolumeRed"    + currentId).prop('checked', true);
        $("#playVolumeSound"  + currentId).prop('checked', true);
    }

    if (percentage >= 69)
    {
        $("#lowInput" + currentId).val("20"); 
    }
    else if (percentage >= 60)
    {
        $("#lowInput" + currentId).val("8"); 
    }

    var dateObj     = new Date(); 
    var hours       = dateObj.getHours(); 
    var minutes     = dateObj.getMinutes();
    if (minutes < 10) { minutes = "0" + minutes.toString(); }
    var currentTime = parseInt(hours.toString().concat(minutes)); 

    if (currentTime < 630)
    {
        $("#symbol" + currentId).css("background-color", "orange"); 
    }
    else if (currentTime < 650)
    {
        $("#symbol" + currentId).css("background-color", "yellow"); 
    }

    if (orderStub.search("HR_") != -1) {
        $("#highRiskValueDiv" + currentId).css("background-color", "rgb(0, 255, 0)"); 
        var highRiskValue = orderStub.toString().match(/HR_(.*) /g); 
        highRiskValue = highRiskValue[0]; 
        highRiskValue = highRiskValue.replace(/HR_/, ""); 
        $("#highRiskValueSpan" + currentId).html(highRiskValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")); 
    }

    var cikRegex      = /CIK_(\d+|NOT_FOUND)/;
    var cikRegexMatch = orderStub.match(cikRegex); 
    $("#cikNumber" + currentId).html(cikRegexMatch[1]); 
    orderStub = orderStub.replace(cikRegex, '').trim(); 

    calcPrevClose(currentId);       
    orderStub = orderStub.replace(/(.*)BUY/, "BUY"); 
    orderStub = orderStub.replace(/HR_\d+/, ""); 
    $("#orderInput" + currentId).val(orderStub);        

    if ($.trim($("#symbol" + currentId).val()) == "")
    {
        $("#symbol"        + currentId).val(symbol);
        $("#controlButton" + currentId).click();
    }

    writeTradeStamp(currentId, "OriginalPaste");

}


$(document).on('click', '#paste-modal-no', function() {
    $('#paste-modal-no').css({ background:'#2196F3', color:'#fff' });
    $('#paste-modal-yes').css({ background:'#e0e0e0', color:'#333' });
    $('#paste-modal-vol-input').val('');
});

$(document).on('click', '#paste-modal-continue', function() {
    var currentId  = $('#paste-options-modal').data('currentId');
    var orderStub  = $('#paste-options-modal').data('orderStub');
    var symbol     = $('#paste-options-modal').data('symbol');
    var entryPrice = $('#paste-options-modal').data('entryPrice');
    var percentage = $('#paste-options-modal').data('percentage');
    var volAmt     = $.trim($('#paste-modal-vol-input').val());
    var isNews = true; 

    if ($('#paste-modal-bounce-check').is(':checked')) {
        $('#lowVolumeDiv' + currentId).css('background-color', 'yellow');
        if (entryPrice >= 1.00) {
            $("#lowInput" + currentId).val("33");
        } else {
            $("#lowInput" + currentId).val("48");
        }
    } else {
        if (entryPrice < 1.00) {
            $("#lowInput" + currentId).val("5");
        }
    }

    if ($('#paste-modal-change-entry').is(':checked')){
        $('#lowVolumeDiv' + currentId).css('background-color', 'yellow');
    }


    if ($('#paste-modal-no').css('background-color') === 'rgb(33, 150, 243)') {
        isNews = false; 
    }

    $('#paste-modal-bounce-check').prop('checked', false);
    $('#paste-modal-change-entry').prop('checked', false); 
    $('#paste-options-modal').hide();
    $('#paste-modal-vol-input').val('');
    processOrder(currentId, orderStub, symbol, entryPrice, percentage, isNews, volAmt);
});

$(document).on('change', '#paste-modal-vol-check', function() {
    if ($(this).is(':checked')) {
        $('#paste-modal-vol-section').show();
        $('#paste-modal-vol-input').focus();
    } else {
        $('#paste-modal-vol-section').hide();
        $('#paste-modal-vol-input').val('');
    }
});

$(document).on('click', '.noNewsDiv', function() {
    var currentId = $(this).attr("id");
    currentId = currentId.replace("orderInput", "");
    
    var currentColor = $(this).css('background-color');
    
    if (currentColor === 'rgb(235, 235, 224)') {
        $(this).css('background-color', 'rgb(255, 161, 161)');
    } else {
        $(this).css('background-color', 'rgb(235, 235, 224)');
    }
});

$(document).on('click', '.haltedTDiv', function() {
    var currentId = $(this).attr("id");
    currentId = currentId.replace("orderInput", "");
    
    var currentColor = $(this).css('background-color');
    
    if (currentColor === 'rgb(235, 235, 224)') {
        $(this).css('background-color', 'rgb(144, 213, 255)');
    } else {
        $(this).css('background-color', 'rgb(235, 235, 224)');
    }
});

$(document).on('keydown', '#paste-options-modal', function(e) {
    if (e.key === 'Enter') {
        if ($('#paste-modal-nonews-section').is(':hidden')) {
            $('#paste-modal-yes').trigger('click');
        } else {
            $('#paste-modal-continue').trigger('click');
        }
    }
});

$(document.body).on('paste', ".orderInput", function(){

	currentId = $(this).attr("id"); 
	currentId = currentId.replace("orderInput", ""); 
	var percentage;
	var orderStub;
	var symbol;
	var entryPrice; 

    setTimeout(function() {

        var orderStub  = $.trim($("#orderInput" + currentId).val());
        var orderStubSplit = orderStub.split(" ");
        var symbol     = orderStubSplit[0];
        var entryPrice = parseFloat(orderStubSplit[3].toString().replace(/\$/g, ""));
        var percentage = parseFloat(orderStubSplit[4].toString().replace(/[()%]/g, ""));

        $('#paste-modal-yes').css({ background:'#2196F3', color:'#fff' });
        $('#paste-modal-no').css({ background:'#e0e0e0', color:'#333' });
        $('#paste-modal-vol-input').val('');

        $('#paste-options-modal')
            .data('currentId',  currentId)
            .data('orderStub',  orderStub)
            .data('symbol',     symbol)
            .data('entryPrice', entryPrice)
            .data('percentage', percentage)
            .show()
            .focus();

    }, 200);

});  // when you past the order into the orderInput text field.

$(document.body).on('keyup', ".orderInput", function(){

	currentId = $(this).attr("id"); 
	currentId = currentId.replace("orderInput", ""); 

//	orderString = $("#orderInput" + currentId).val();

	var orderStub = $.trim($(this).val());
    var orderStubSplit = orderStub.split(" ");
//    var secondWord = orderStubSplit[1];
    var firstWord = orderStubSplit[0];

//    if (secondWord == "BUY")
//    {
/*     	calcPrevClose(currentId);    	
    	orderString = orderString.replace(/(.*)BUY/, "BUY"); 
		$("#orderInput" + currentId).val(orderString);    	*/
//    }
    //else 
    //{
    	if (firstWord == "BUY")
    	{
    		reCalcOrderStub(currentId); 
    	}
    //}

// 	reCalcOrderStub(currentId); 

});  // when you past the order into the orderInput text field.

$(document.body).on('keyup', ".symbolTextInput", function(){
       
	currentId = $(this).attr("id"); 
	currentId = currentId.replace("symbol", ""); 

	currentSymbol = $("#symbol" + currentId).val();

	if (currentSymbol.length > 7)
	{
		alert("Check symbol for accuracy"); 
	}

});  // when you past the order into the orderInput text field.



$("#big-charts-emergency").click(function(){
    var bigChartsEmergencyModal = document.getElementById('big-charts-emergency');
        bigChartsEmergencyModal.style.display = "none"; 
}); 

$("#close-multiple-orders-window").click(function(){
    var bigChartsEmergencyModal = document.getElementById('multiple-orders');
        bigChartsEmergencyModal.style.display = "none"; 
}); 

$("#close-print-orders-window").click(function(){
    var bigChartsEmergencyModal = document.getElementById('print-orders');
        bigChartsEmergencyModal.style.display = "none"; 
}); 

});  // end of init function