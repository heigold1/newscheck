<?php 

require_once("../newslookup/regex-street-insider.php"); 

// E*TRADE SDK, borrowed from newslookup - for the halt price check in getTradeHalts()
include_once(__DIR__ . '/../newslookup/Samples/config.php');
require_once(__DIR__ . '/../newslookup/Common/Common.php');
require_once(__DIR__ . '/../newslookup/Market/MarketClient.class.php');

/* 
oauth_consumer_key: 874c996f1f6ecaa46c65abb115da9912
consumer_secret: 886529f1c9d06729e97b6f511a89b4df
*/

require_once(__DIR__ . '/../newslookup/yesterday-days.php');     // sets $yesterdayDays

error_reporting(1);



function get_yahoo_trade_date($daysBack)
{
    $trade_date = "";

    $week_day = date('l', strtotime("-" . $daysBack . " days"));
    $week_day = mb_substr($week_day, 0, 3);
    $month_day = date(', d M Y', strtotime("-" . $daysBack . " days"));
    $trade_date = $week_day . $month_day;

    return $trade_date;
}


function get_yahoo_yesterday_trade_date()
{
    $yesterday_yahoo_trade_date = "";

    $yesterday_yahoo_trade_week_day = date('l', strtotime("-1 days"));
    $yesterday_yahoo_trade_week_day = mb_substr($yesterday_yahoo_trade_week_day, 0, 3);
    $yesterday_yahoo_trade_month_day = date(', d M Y', strtotime("-1 days"));
    $yesterday_yahoo_trade_date = $yesterday_yahoo_trade_week_day . $yesterday_yahoo_trade_month_day;

    return $yesterday_yahoo_trade_date;
}

function get_yahoo_todays_trade_date()
{
    $todays_yahoo_trade_date = "";

    $todays_yahoo_trade_week_day = date('l');
    $todays_yahoo_trade_week_day = mb_substr($todays_yahoo_trade_week_day, 0, 3);
    $todays_yahoo_trade_month_day = date(', d M Y');
    $todays_yahoo_trade_date = $todays_yahoo_trade_week_day . $todays_yahoo_trade_month_day;

    return $todays_yahoo_trade_date;
}



require_once("simple_html_dom.php"); 
//error_reporting(E_ALL);

// header('Content-type: text/html');
if(isset($_GET['checkSec']))
{
  $checkSec=intval($_GET['checkSec']); 
}
if(isset($_GET['cikNumber']))
{
  $cikNumber=$_GET['cikNumber']; 
}
if(isset($_GET['modifiedSymbol']))
{
  $modifiedSymbol=$_GET['modifiedSymbol'];
}
if(isset($_GET['originalSymbol']))
{
  $originalSymbol=$_GET['originalSymbol'];
}
if (isset($_GET['previousCloseString']))
{
  $previousCloseString=$_GET['previousCloseString'];
}
if (isset($_GET['offerPrice']))
{
  $offerPrice=$_GET['offerPrice'];
}
if(isset($_GET['host_name']))
{
  $host_name=$_GET['host_name'];
}
if(isset($_GET['which_website']))
{
  $which_website=$_GET['which_website'];
}
if(isset($_GET['google_keyword_string']))
{
  $google_keyword_string = $_GET['google_keyword_string'];
}
if(isset($_GET['symbols']))
{
  $symbols=$_GET['symbols']; 
}

fopen("cookies.txt", "w");

function curl_get_contents($url)
{
    $ch = curl_init();

    curl_setopt($ch, CURLOPT_HEADER, 0);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    curl_setopt($ch, CURLOPT_URL, $url);

    $data = curl_exec($ch);
    curl_close($ch);

    return $data;
}

function grabHTML($function_host_name, $url)
{

$ch = curl_init();
$header=array('GET /1575051 HTTP/1.1',
    "Host: $function_host_name",
    'Accept:text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language:en-US,en;q=0.8',
    'Cache-Control:max-age=0',
    'Connection:keep-alive',
    'User-Agent:brent@heigoldinvestments.com',
    );

//    'User-Agent:Mozilla/5.0 (Macintosh; Intel Mac OS X 10_8_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/27.0.1453.116 Safari/537.36',

    curl_setopt($ch,CURLOPT_URL,$url);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, 0);
    curl_setopt($ch,CURLOPT_RETURNTRANSFER,true);
    curl_setopt($ch,CURLOPT_CONNECTTIMEOUT, 300);
    curl_setopt( $ch, CURLOPT_COOKIESESSION, true );

    curl_setopt($ch, CURLOPT_HTTPAUTH, CURLAUTH_BASIC);

    curl_setopt($ch,CURLOPT_COOKIEFILE,'cookies.txt');
    curl_setopt($ch,CURLOPT_COOKIEJAR,'cookies.txt');
    curl_setopt($ch,CURLOPT_HTTPHEADER,$header);

    $returnHTML = curl_exec($ch); 

if($errno = curl_errno($ch)) {
    $error_message = curl_strerror($errno);
    echo "cURL error ({$errno}):\n {$error_message}";
}   
   curl_close($ch);
    return $returnHTML; 

} // end of function grabHTML

function calculatePercentLow($previousClose, $low)
{

}

function createSECCompanyName($companyName)
{
    $companyName = preg_replace('/ INC.*/', '', $companyName);
    $companyName = preg_replace('/ HLDG.*/', '', $companyName);
    $companyName = preg_replace('/ COM.*/', '', $companyName);
    $companyName = preg_replace('/ LTD.*/', '', $companyName);
    $companyName = preg_replace('/ NEW.*/', '', $companyName);
    $companyName = preg_replace('/ SHS.*/', '', $companyName);
    $companyName = preg_replace('/ CORPORATION.*/', ' CORP', $companyName); 

    $companyNameArray = explode(" ", $companyName);
    $arrayLength = count($companyNameArray);

    if ($arrayLength == 1)
    {
        return $companyName;
    }
    else
    {

        // build out the "outlook+theraputics"
        $returnCompanyName = "";
        for ($i = 0; $i < $arrayLength; $i++) {
            $returnCompanyName .= $companyNameArray[$i];
            if ($i + 1 < $arrayLength)
            {
               $returnCompanyName .= "+";
            }
        }

        return $returnCompanyName; 
    }
}


function getETradeAPIData($symbol)
{

    $url = $_SERVER['SERVER_NAME'] . '/newslookup/yesterday_close.php?symbol=' . $symbol;

    $eTradeObject = curl_get_contents($url);

    return json_decode($eTradeObject); 
}

function getBigChartsData($symbol, $checkBigCharts)
{
    $bigChartsData = "|"; 

    if ($checkBigCharts == 1)
    {
      $venv_python = '/var/www/html/newslookup/venv/bin/python3';
      $command = escapeshellcmd($venv_python . ' ../newslookup/pythonscrape/scrape-bigcharts.py ' . $symbol);

      $bigChartsValues = shell_exec($command);

      $values = explode('|', $bigChartsValues); 

      $bigChartsPercentage = $values[0];
      $bigChartsPercentage = str_replace("%", "", $bigChartsPercentage);
      $bigChartsPercentage = str_replace("-", "", $bigChartsPercentage);
      $bigChartsPrice = $values[1]; 
      $bigChartsPrice = str_replace("$", "", $bigChartsPrice);

      $bigChartsData = $bigChartsPercentage . "|" . $bigChartsPrice; 
    }

    return $bigChartsData; 
}

function saveOrderInfo($originalSymbol, $orderStub, $volumeNotes, $individualNotes, $lowPrice, $lowPercentage)
{


    $servername = "localhost";
    $username = "superuser";
    $password = "heimer27";
    $db = "daytrade"; 
    $mysqli = null;
    $date = date("Y-m-d"); 
    $lowPrice = ($lowPrice === '' || $lowPrice === null) ? 'NULL' : $lowPrice;
    $lowPercentage = ($lowPercentage === '' || $lowPercentage === null) ? 'NULL' : $lowPercentage;

    // Before building the query — coerce invalid/NaN to NULL
    if (!is_numeric($lowPercentage) || $lowPercentage === 'NaN') {
        $lowPercentage = 'NULL';   // or '0' if you'd rather store zero
    }

    // Check connection
    try {
        $mysqli = new mysqli($servername, $username, $password, $db);
    } catch (mysqli_sql_exception $e) {

    } 

    $originalSymbol   = $mysqli->real_escape_string($originalSymbol);
    $orderStub        = $mysqli->real_escape_string($orderStub);
    $volumeNotes      = $mysqli->real_escape_string($volumeNotes);
    $individualNotes  = $mysqli->real_escape_string($individualNotes);

error_log("SQL Query: " . 
        "REPLACE INTO orders (symbol, order_stub, volume_notes, individual_notes, low_price, low_percentage, created_at) VALUES ('"
        . $originalSymbol . "', '"
        . $orderStub . "', '"
        . $volumeNotes . "', '"
        . $individualNotes . "', "
        . $lowPrice . ", "
        . $lowPercentage . ", CURRENT_TIMESTAMP)"); 

    $mysqli->query(
        "REPLACE INTO orders (symbol, order_stub, volume_notes, individual_notes, low_price, low_percentage, created_at) VALUES ('"
        . $originalSymbol . "', '"
        . $orderStub . "', '"
        . $volumeNotes . "', '"
        . $individualNotes . "', "
        . $lowPrice . ", "
        . $lowPercentage . ", CURRENT_TIMESTAMP)"
    );

}

function getStatistics($originalSymbol, $offerPrice, $lowValue, $checkBigCharts, $previousCloseString)
{
    $currentVolume = ""; 
    $averageVolume = "";
    $percentLow = ""; 
    $low = 0.0;

    $etradeAPIData = getEtradeAPIData($originalSymbol);

    $bigChartsData = getBigChartsData($originalSymbol, $checkBigCharts);

    $bigChartsValues = explode('|', $bigChartsData); 
    $bigChartsPercentage = $bigChartsValues[0];
    $bigChartsPrice = $bigChartsValues[1]; 

    if ($etradeAPIData != null)
    {
      $companyName = $etradeAPIData->company_name; 
       if (preg_match('/ etf /i', $company_name))
       {
          $stockOrFund = "fund";
       }
       $currentVolume = $etradeAPIData->total_volume; 
       $averageVolume = $etradeAPIData->ten_day_volume; 
       $lastTrade = floatval($etradeAPIData->last_trade);
       $premarketLastTrade = floatval($etradeAPIData->extended_hour_last_trade); 
       $prevClose = floatval($etradeAPIData->prev_close);
       if ($prevClose <= 0.00)
       {
          $prevClose = $previousCloseString; 
       }
       $eTradeLowValue = floatval($etradeAPIData->low);

       if ($lowValue == 0.0)
       {
           $low = $eTradeLowValue; 
           $lowValue = $low; 
       }
       else
       {
          // if we are in the pre-market, and therefore ETRADE does not provide the pre-market low: 
          if ($eTradeLowValue == 0.0)
          {
              if ($premarketLastTrade < $lowValue)
              {
                $low = $premarketLastTrade;
                $lowValue = $premarketLastTrade;
              }
              else 
              {
                $low = $lowValue; 
              }
          }
          else
          {
              // we are no longer in the pre-market, and so ETRADE is providing us with the pre-market low.
              if ($eTradeLowValue < $lowValue)
              {
                $low = $eTradeLowValue; 
                $lowValue = $eTradeLowValue; 
              }
              else 
              {
                $low = $lowValue;
              }
          }
       }

       // if the company put out an additional public offering
       if (trim($offerPrice) != "")
       {
         $offerPrice = floatval($offerPrice);
         $percentLow = number_format((($offerPrice-$low)/$offerPrice)*100, 2);  
       }
       else
       {
         $percentLow = number_format((($prevClose-$low)/$prevClose)*100, 2);  
       }
    }

    $returnArray = '{"currentVolume":"' . $currentVolume . '", "averageVolume":"'. $averageVolume . '", "percentLow":"' . $percentLow . '", "lowValue":"' . $lowValue . '", "companyName": "' . $companyName . '", "bigChartsPercentage": "' . $bigChartsPercentage .'", "bigChartsPrice": "' . $bigChartsPrice . '"}'; 

    return $returnArray; 
}

$ret = "";
$finalReturn = "";


function produce_XML_object_tree($raw_XML) {
    libxml_use_internal_errors(true);
    try {
        $xmlTree = new SimpleXMLElement($raw_XML);
    } catch (Exception $e) {
        // Something went wrong.
        $error_message = 'SimpleXMLElement threw an exception.';
        foreach(libxml_get_errors() as $error_line) {
            $error_message .= "\t" . $error_line->message;
        }
        trigger_error($error_message);
        return false;
    }
    return $xmlTree;
}

// untouched copy of one StreetInsider headline for newslookup's Claude dump (before any highlighting rules)
function siCleanItem($title, $link, $pubDate)
{
    $item = array('source' => 'StreetInsider', 'title' => trim((string) $title), 'link' => trim((string) $link),
                  'pub_date_raw' => trim((string) $pubDate), 'date_et' => '', 'time_et' => '', 'epoch' => null);
    if ($item['pub_date_raw'] !== '')
    {
        try {
            $dt = new DateTime($item['pub_date_raw']);
            $item['epoch'] = $dt->getTimestamp();                     // seconds since 1970, for headline-age math
            $dt->setTimezone(new DateTimeZone('America/New_York'));
            $item['date_et'] = $dt->format('D, d M Y');
            $item['time_et'] = $dt->format('g:i A T');
        } catch (Exception $e) { }
    }
    return $item;
}

function getStreetInsider($symbol, $yesterdayDays)
{

    $servername = "localhost";
    $username = "superuser";
    $password = "heimer27";
    $db = "daytrade"; 
    $mysqli = null;
    $date = date("Y-m-d"); 
    $streetInsiderNews = "";
    $link = null; 
    $query = null; 
    $reScrape = false; 
    $returnArray = []; 

    // Check connection
    try {
        $link = mysqli_connect($servername, $username, $password, $db) or die($link); 
    } catch (mysqli_sql_exception $e) {

    } 

    $SQL = "SELECT symbol, lastTitle, lastLink, lastUpdated FROM streetinsider WHERE symbol = '" . $symbol . "'"; 
    try 
    {
        $link->set_charset("utf8");
        $query = mysqli_query($link, $SQL);
        if(!$query)
        {
            error_log("Error: " . mysqli_error($link));
        }
    } 
    catch (mysqli_sql_exception $e) 
    {
        error_log("Error when selecting from database is " . $e->errorMessage() . "<br>"); 
    } 

    $rowCount = mysqli_num_rows($query); 
    $currentTimeInt = strtotime('- 8 hours'); 
    $currentTime = date('Y-m-d H:i:s', $currentTimeInt); 

    // If it's been over 25 minutes since we last scraped, or we haven't scraped it yet (i.e. no rows in the database) 
    // then we re-scrape (i.e. $reScrape = true) 
    if ($rowCount >= 1)
    {
        while ($myRow = mysqli_fetch_assoc($query))
        {
            $lastUpdatedInt = strtotime($myRow['lastUpdated'] . "- 8 hours");
            $lastUpdated = date('Y-m-d H:i:s', $lastUpdatedInt); 
            $timeDiff = ($currentTimeInt - $lastUpdatedInt)/60; 
            // If it's newer than 15 minutes then just use what's stored in the database, because
            // the StreetInsider bot hasn't expired. 
            if ($timeDiff < 15.00)
            {
                $returnArray['link'] = $myRow['lastLink']; 
                $returnArray['title'] = $myRow['lastTitle']; 
                return $returnArray; 
            }
            else 
            {
                $reScrape = true; 
            }
        }
    }
    else 
    {
        $reScrape = true; 
    }

    if ($reScrape == true)
    {    
        $rssStreetInsider = "https://www.streetinsider.com/freefeed.php?ticker=" . $symbol;
        $xmlStreetInsider=grabHTML('www.streetinsider.com', $rssStreetInsider);
        $xmlFinalObject = produce_XML_object_tree($xmlStreetInsider); 

        $streetInsiderLink = $xmlFinalObject->channel->item{0}->link;
        $streetInsiderTitle = $xmlFinalObject->channel->item{0}->title;

        $streetInsiderLink = mysqli_real_escape_string($link, $streetInsiderLink);
        $streetInsiderTitle = mysqli_real_escape_string($link, $streetInsiderTitle);

        $streetInsiderNews = "<ul class='newsSide'>";
        $streetInsiderNews .= "<li style='font-size: 20px !important; background-color: #00ff00;'>
<a style='font-size: 25px' target='_blank' href='https://www.streetinsider.com/stock_lookup.php?LookUp=Get+Quote&q=" . $symbol . "'>StreetInsider News</a> -- <a style='font-size: 25px' target='_blank' href='https://newsquantified.com/" . $symbol . "'>News Quantified</a></li>";


        $classActionAdded = false;
        $j = 0;

        $previousNewsTitle = "";
        $currentNewsTitle = ""; 

        $siClean = array();     // untouched headlines for newslookup's Claude dump

        foreach ($xmlFinalObject->channel->item as $feedItem) {
            $j++;

            // Convert time from GMT to AM/PM New York (handles EST/EDT automatically)
            $convertedDate = new DateTime((string) $feedItem->pubDate);
            $convertedDate->setTimezone(new DateTimeZone('America/New_York'));

            $publicationDate = $feedItem->pubDate;
            $publicationDate = preg_replace("/[0-9][0-9]\:[0-9][0-9]\:[0-9][0-9] \-[0-9][0-9][0-9][0-9]/", "", $publicationDate); 
            error_log("[SI-DEBUG] symbol=$symbol rawPubDate='" . $feedItem->pubDate . "' strippedPubDate='" . $publicationDate . "' todayString='" .    get_yahoo_todays_trade_date() . "'"); 
            $publicationTime = $convertedDate->format("g:i A");

            $newsTitle = $feedItem->title; 
            $newsTitle = regexStreetInsider($newsTitle);

            $currentNewsTitle = $newsTitle; 
            if (strcmp($previousNewsTitle, $currentNewsTitle) == 0)
            {
                $j--; 
                continue; 
            }

            if (preg_match('/class.action/i', $newsTitle))
            {
                if ($classActionAdded == true)
                {
                  $j--;
                  continue;              
                }
                else
                {
                  $classActionAdded = true;
                }
            }

            if (preg_match('/^form.*?4/i', $newsTitle) ||
               preg_match('/^form.*?sc.*?13/i', $newsTitle)
                )
            {
                continue; 
            }


            // untouched copy for newslookup's Claude dump - saved BEFORE the title regex rules below
            $siClean[] = siCleanItem($feedItem->title, $feedItem->link, $feedItem->pubDate);

            $streetInsiderNews .= "<li "; 

            // red/green highlighting for yesterday/today
            for ($i = $yesterdayDays; $i >= 1; $i--)
            {
                if (preg_match('/(' .  get_yahoo_trade_date($i) . ')/', $publicationDate))
                {
                    $publicationTime = preg_replace('/PM/', '<span style="background-color: red; font-size: 18px; ">PM</span>', $publicationTime); 
                    if ($i == $yesterdayDays) 
                    {
                        $publicationTime = preg_replace('/AM/', '<span style="background-color: #00ff00; font-size: 18px; ">AM</span>', $publicationTime); 
                  
                    }
                    else
                    {
                        $publicationTime = preg_replace('/AM/', '<span style="background-color: red; font-size: 18px; ">AM</span>', $publicationTime); 
                    }  
                }
            }

            if ($j % 2 == 1)
            {
              $streetInsiderNews .=  "style='background-color: #ebd8bd; '"; 
            };
            
            // if the regular expression contains (.*) then we need to do it per title, to avoid greedy regular expressions

            $newsTitle = preg_replace('/ withdrawal(.*?)application/i', '<span style="font-size: 12px; background-color:red; color:black"><b> withdrawal $1 application (55%) </b></span> ', $newsTitle);
            $newsTitle = preg_replace('/nasdaq rejects(.*?)listing/i', '<span style="font-size: 12px; background-color:red; color:black"><b>Nasdaq rejects $1 listing</span> </b>&nbsp;', $newsTitle);
            $newsTitle = preg_replace('/ announces(.*?)offering/i', '<span style="font-size: 35px; background-color:red; color:black"><b> ANNOUNCES $1 OFFERING </b></span> ', $newsTitle);

            $streetInsiderNews .=  " ><a target='_blank' href='$feedItem->link'> " . $publicationDate . " " . $publicationTime . " - <br>" . $newsTitle . "</a><button onclick=\"prepareChatGPTQuestion('$symbol', '$feedItem->link')\" style='margin-left:5px;'>ChatGPT</button> <button onclick=\"prepareChatGPTEarn('$feedItem->link')\">EARN</button> <button onclick=\"prepareChatGPTMisc('$feedItem->link')\">MISC</button></li>";

            $previousNewsTitle = $currentNewsTitle; 
        } // looping through each news channel item 

        $streetInsiderNews .=  "</ul>";

        // light yellow highlighting for - from two weeks ago to a week ago.
        // light yellow is #fffdaf 

        $streetInsiderNews = preg_replace('/(' . get_yahoo_todays_trade_date() . ')/', '<span style="font-size: 12px;   background-color: black; color:white"> $1</span>', $streetInsiderNews);

        for ($daysBack = 14; $daysBack >= 7; $daysBack--)
        {
            $streetInsiderNews = preg_replace('/(' .  get_yahoo_trade_date($daysBack) . ')/', '<span style="font-size: 12px; background-color:yellow; color:black">$1</span>', $streetInsiderNews);      
        }

        // yellow highlighting for before yesterday
        for ($daysBack = 6; $daysBack > $yesterdayDays; $daysBack--)
        {
            $streetInsiderNews = preg_replace('/(' .  get_yahoo_trade_date($daysBack) . ')/', '<span style="font-size: 12px; background-color:yellow ; color:black">$1</span>', $streetInsiderNews);      
        }

        // blue highlighting for yesterday
        for ($daysBack = $yesterdayDays; $daysBack >= 1; $daysBack--)
        {
            $streetInsiderNews = preg_replace('/(' .  get_yahoo_trade_date($daysBack) . ')/', '<span style="font-size: 12px; background-color:#0747a1 ; color:white">$1</span>', $streetInsiderNews);
        }

        $streetInsiderNews .= "<!--CLEAN_SI_JSON-->" . json_encode($siClean);   // clean list for newslookup's Claude dump (newscheck ignores it)

//        $streetInsiderNews = regexStreetInsider($streetInsiderNews); 

        try 
        {
            $link->set_charset("utf8");

            $sqlStatement = "REPLACE INTO streetinsider (symbol, htmltext, lastLink, lastTitle) VALUES ('" . $symbol . "', '" . mysqli_real_escape_string($link, $streetInsiderNews) . "', '" . $streetInsiderLink . "', '" . $streetInsiderTitle . "')"; 

            $query = mysqli_query($link, $sqlStatement);
            if(!$query)
            {
                echo "Error: " . mysqli_error($link);
            }
        } 
        catch (mysqli_sql_exception $e) 
        {
            echo "Error when writing to database is " . $e->errorMessage() . "<br>"; 
        } 
    }  // if either we didn't find it in the database, or it hasn't been half an hour since we last scraped it. 

    $returnArray['link'] = $streetInsiderLink; 
    $returnArray['title'] = $streetInsiderTitle; 

    return $returnArray; 

} // end of getStreetInsider 

function getSEC($originalSymbol, $modifiedSymbol, $companyName, $checkSec, $cikNumber)
{

$entireMarketwatchPage = "";
$finalReturn = "";
$mwMainContentLink1 = ""; 
$mwMainContentLink1Title = ""; 
$mwPartnerHeadlinesLink1 = ""; 
$mwPartnerHeadlinesLink1Title = "";
$secFilingLink1 = ""; 
$secFilingLink1Title = ""; 
$stockOrFund = "stock"; 
$percentLow = "";
$currentVolume = "";
$averageVolume = ""; 

    $rssSeekingAlpha = simplexml_load_file("https://seekingalpha.com/api/sa/combined/" . $originalSymbol . ".xml");
    $mwMainContentLink1 = $rssSeekingAlpha->channel->item{0}->link;
    $mwMainContentLink1Title = $rssSeekingAlpha->channel->item{0}->title;

    $streetInsider = getStreetInsider($modifiedSymbol, $yesterdayDays);
    $mwPartnerHeadlinesLink1 = $streetInsider['link'];
    $mwPartnerHeadlinesLink1Title = $streetInsider['title']; 

        // now we do the SEC filing 

        $command = escapeshellcmd('/var/www/html/newslookup/venv/bin/python3 ../newslookup/pythonscrape/scrape-sec-gov-single.py ' . $modifiedSymbol . " " . $cikNumber . " " . $companyName);
        $secValues = shell_exec($command);

        $secValuesObject = json_decode($secValues); 

        $secUrl = $secValuesObject->url;
        $secUrlTitle = $secValuesObject->url_title; 

        $returnArray = [
            "mwMainHeadlines" => [
                "url" => (string) $mwMainContentLink1,
                "urlTitle" => (string) $mwMainContentLink1Title
            ],
            "mwPartnerHeadLines" => [
                "url" => (string) $mwPartnerHeadlinesLink1,
                "urlTitle" => (string) $mwPartnerHeadlinesLink1Title
            ],
            "secFiling" => [
                "url" => (string) $secUrl,
                "urlTitle" => (string) $secUrlTitle
            ]
        ];

        return json_encode($returnArray, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

}

function getYahoo($modifiedSymbol)
{

    $url = "";
    $urlTitle = "";


      $venv_python = '/var/www/html/newslookup/venv/bin/python3';
      $command = escapeshellcmd($venv_python . ' ../newslookup/pythonscrape/scrape-yahoo-finance-newscheck-links.py ' . $modifiedSymbol);
      $returnArray = shell_exec($command);

      return $returnArray; 

} // if ($which_website == "yahoo")


// Same rule as the IB screener (C:\TWS API\...\MarketDataPanel.java): ((avg_volume > 200) && (symbol_length < 5) && (last > 0.10))
// IB counts volume in lots of 100 shares, so 200 = 20,000 shares/day. E*TRADE's averageVolume is in plain shares.
const HALT_MIN_AVG_VOLUME = 20000;   // halted stocks averaging this many shares/day or fewer are dropped (AGXI, Dec 2026)
const HALT_MIN_PRICE      = 0.10;    // ...and so are ones trading at or below this price
const HALT_MIN_DROP_PCT   = 10;      // halted stocks must be at least this % below yesterday's close to be shown

// Asks E*TRADE for the current price, previous close and average volume of a list of symbols (25 per call).
// Returns array('SYM' => array('current' => 1.23, 'prev_close' => 1.50, 'avg_volume' => 250000)).
// Symbols E*TRADE gives no usable price for are left out, so the caller keeps them (better than missing a real one).
function getHaltQuotes($symbols)
{
    $quotes  = array();
    $symbols = array_values(array_unique($symbols));
    if (count($symbols) == 0) return $quotes;

    $ini = @parse_ini_file(__DIR__ . '/../newslookup/etrade.ini', true);    // same token file newslookup uses
    if ($ini === false) return $quotes;

    $consumer = new etOAuthConsumer($ini['OAuth']['oauth_consumer_key'], $ini['OAuth']['consumer_secret']);
    $consumer->oauth_token        = $ini['OAuth']['oauth_token'];
    $consumer->oauth_token_secret = $ini['OAuth']['oauth_token_secret'];
    $client = new MarketClient($consumer);

    // outside 9:30-4:00 ET, use the pre-market / after-hours price if there is one
    $nowET = new DateTime('now', new DateTimeZone('America/New_York'));
    $hhmm  = (int) $nowET->format('Hi');
    $regularHours = ($hhmm >= 930 && $hhmm < 1600);

    foreach (array_chunk($symbols, 25) as $chunk) {
        try {
            $params = new getQuoteParams();
            $params->__set('symbolList', $chunk);
            $params->__set('afterhourFlag', true);
            $params->__set('detailFlag', 'All');
            $xml = @simplexml_load_string($client->getQuote($params));
        } catch (Exception $e) {
            continue;                                // this batch failed - those symbols are kept
        }
        if (!$xml) continue;

        foreach ($xml->QuoteData as $qd) {
            $sym  = strtoupper(trim((string) $qd->Product->symbol));
            $all  = $qd->All;
            $prev = haltQuoteNum($all->previousClose);
            $last = haltQuoteNum($all->lastTrade);
            $ext  = haltQuoteNum($all->ExtendedHourQuoteDetail->lastPrice);
            $current = (!$regularHours && $ext > 0) ? $ext : $last;
            if ($sym !== '' && $prev > 0 && $current > 0) {
                $quotes[$sym] = array('current'    => $current,
                                      'prev_close' => $prev,
                                      'avg_volume' => (float) $all->averageVolume);   // shares/day (the "eTradeAVG" number)
            }
        }
    }
    return $quotes;
}

// E*TRADE sends sub-penny prices like "12E-4" - turns them into 0.0012
function haltQuoteNum($value)
{
    $value = trim((string) $value);
    if (preg_match('/E-4$/', $value)) return floatval(preg_replace('/E-4$/', '', $value)) / 10000;
    return floatval($value);
}


function getTradeHalts()
{
    /* ----------------------------
       DB: Get all symbols you already have orders for
    ---------------------------- */

    $servername = "localhost";
    $username = "superuser";
    $password = "heimer27";
    $db = "daytrade"; 

    // Check connection
    try {
        $mysqli = new mysqli($servername, $username, $password, $db);
    } catch (mysqli_sql_exception $e) {

    } 

    $orderSymbols = array(); 

    try {
        $result = $mysqli->query("SELECT DISTINCT symbol FROM orders");
        while ($row = $result->fetch_assoc()) {
            $orderSymbols[] = strtoupper(trim($row['symbol']));
        }
    } catch (mysqli_sql_exception $e) {
        // optional logging
    }

    try {
        $result = $mysqli->query("SELECT DISTINCT symbol FROM halts");
        while ($row = $result->fetch_assoc()) {
            $orderSymbols[] = strtoupper(trim($row['symbol']));
        }
    } catch (mysqli_sql_exception $e) {
        // optional logging
    }

    $orderSymbols = array_unique($orderSymbols);

    /* ----------------------------
       NASDAQ HALTS FEED
    ---------------------------- */

    $rss_feed = simplexml_load_file("https://www.nasdaqtrader.com/rss.aspx?feed=tradehalts");

    $returnArray = [];
    $returnArray['haltstring']    = ""; 
    $returnArray['haltalert']     = 0; 
    $returnArray['newHalts']      = 0;   // green flag
    $returnArray['resumingToday'] = 0;   // 👈 NEW: red flag (latches to 1 if any found)

    $haltSymbolList     = [];   // green symbols
    $resumingTodayList  = [];   // 👈 NEW: red symbols

    $dateTime = new DateTime(); 
    $dateTime->modify('-8 hours'); 
    $currentDate = $dateTime->format("m/d/Y"); 

    $now = new DateTime();        // 👈 NEW: for the future-time gate
    $now->modify('-8 hours');     // same clock basis as $currentDate

    foreach ($rss_feed->channel->item as $feed_item) {

        $ns = $feed_item->getNamespaces(true); 
        $child = $feed_item->children($ns["ndaq"]);

        $date           = (string)$child->HaltDate; 
        $resumptionTime = (string)$child->ResumptionTradeTime; 
        $symbol         = strtoupper(trim($feed_item->title)); 
        $reasonCode     = trim($child->ReasonCode); 

        if (!preg_match('/^[A-Za-z]+$/', $symbol)) {          // skip anything that isn't plain letters (SLG$!, ABC.W, XYZ-P, ...)
          continue;
        }

        // ---- extra fields needed for red detection ----
        $resumptionDateStr = trim($child->ResumptionDate);
        $quoteTimeStr      = trim($child->ResumptionQuoteTime);
        $tradeTimeStr      = trim($child->ResumptionTradeTime);

        $returnArray['haltstring'] .= "symbol=$symbol date=$date resume=*{$resumptionTime}* reason=*{$reasonCode}* "; 

        // ======================================================
        // RED: deep-halt resumption candidates (resuming today)
        // Keys off ResumptionDate == today; halted on a PRIOR day.
        // Runs independently of the green check below.
        // ======================================================
        if (
              $date !== $currentDate                  // halted on a prior day (deep halt)
           && $resumptionDateStr === $currentDate       // resuming today
           && $reasonCode !== "LUDP"                     // exclude 5-min volatility pauses
        ) {
            $quoteDateTime = ($quoteTimeStr !== "")
                ? DateTime::createFromFormat('m/d/Y H:i:s', $resumptionDateStr . ' ' . $quoteTimeStr)
                : null;
            $tradeDateTime = ($tradeTimeStr !== "")
                ? DateTime::createFromFormat('m/d/Y H:i:s', $resumptionDateStr . ' ' . $tradeTimeStr)
                : null;

            $quoteAhead = ($quoteDateTime instanceof DateTime && $quoteDateTime > $now);
            $tradeAhead = ($tradeDateTime instanceof DateTime && $tradeDateTime > $now);

            // either/or: still upcoming if quote OR trade reopen is in the future
            if ($quoteAhead || $tradeAhead) {
                if (!in_array($symbol, $orderSymbols) && !in_array($symbol, $resumingTodayList)) {
                    $resumingTodayList[] = $symbol;
                    $returnArray['resumingToday'] = 1;   // latches — stays 1 once any found
                }
            }
        }

        // ======================================================
        // GREEN: currently halted today (existing logic)
        // ======================================================
        if (($date == $currentDate) && ($resumptionTime == "")) {

            // dedupe: don't green-list something already flagged red
            if (!in_array($symbol, $resumingTodayList)) {
                $haltSymbolList[] = $symbol;

                if (!in_array($symbol, $orderSymbols)) {
                    $returnArray['newHalts'] = 1;
                }
            }

            $returnArray['haltstring'] .= " HALT\n"; 

        } else {
            $returnArray['haltstring'] .= " NO HALT\n"; 
        }
    }

    // ---- only keep halted stocks that are down at least HALT_MIN_DROP_PCT% from yesterday's close ----
    $haltQuotes = getHaltQuotes(array_merge($haltSymbolList, $resumingTodayList));
    $notDropping = function ($s) use ($haltQuotes) {
        return isset($haltQuotes[$s])
            && $haltQuotes[$s]['current'] > $haltQuotes[$s]['prev_close'] * (1 - HALT_MIN_DROP_PCT / 100);
    };
    // ---- and drop super-thin / sub-dime stocks, same as the IB screener (5+ letter symbols skip this, like the screener) ----
    $tooThin = function ($s) use ($haltQuotes) {
        if (strlen($s) >= 5 || !isset($haltQuotes[$s])) return false;     // no E*TRADE quote -> keep it (better than missing a real one)
        return $haltQuotes[$s]['avg_volume'] <= HALT_MIN_AVG_VOLUME
            || $haltQuotes[$s]['current']    <= HALT_MIN_PRICE;
    };
    $keep = function ($s) use ($notDropping, $tooThin) { return !$notDropping($s) && !$tooThin($s); };
    $haltSymbolList    = array_values(array_filter($haltSymbolList,    $keep));
    $resumingTodayList = array_values(array_filter($resumingTodayList, $keep));

    // the alarm flags were switched on inside the loop - work them out again from what's left
    $returnArray['newHalts']      = count(array_diff($haltSymbolList, $orderSymbols)) > 0 ? 1 : 0;
    $returnArray['resumingToday'] = count($resumingTodayList) > 0 ? 1 : 0;

    $returnArray['halt_symbol_list'] = json_encode($haltSymbolList); 
    $returnArray['resuming_today']   = json_encode($resumingTodayList);   // 👈 NEW
    return $returnArray; 
}


if (isset($which_website) && ($which_website == "marketwatch"))
{
  $checkBigCharts = 0; // we're not checking bigCharts first time around 

  $statistics = getStatistics($originalSymbol, $offerPrice, $lowValue, $checkBigCharts, $previousCloseString);
  $statisticsJSON = json_decode($statistics); 

  $companyName = $statisticsJSON->companyName;

  $companyName = createSECCompanyName($companyName);

  $returnLinks = getSEC($originalSymbol, $modifiedSymbol, $companyName, $checkSec, $cikNumber);
  echo $returnLinks;
}
elseif (isset($which_website) && ($which_website == "yahoo"))
{
  $returnLinks = getYahoo($modifiedSymbol);
  echo $returnLinks;
}
elseif ($symbols != null)
{
    $returnArray = array(); 
    $symbols = json_decode($symbols);

    foreach ($symbols as $symbol)
    {
      $offerPrice = $symbol->offerPrice;
      $index = $symbol->idNumber;
      $modifiedSymbol = $symbol->modifiedSymbol;
      $checkNews = $symbol->checkNews; 
      $lowValue = $symbol->lowValue; 
      $lowPercentage = $symbol->lowPercentage; 
      $checkBigCharts = $symbol->checkBigCharts; 
      $cikNumber = $symbol->cikNumber; 
      $orderStub = $symbol->orderStub; 
      $volumeNotes = $symbol->volumeNotes; 
      $individualNotes = $symbol->individualNotes; 

      // the previous closing price that we are grabbing from the order stub (i.e. not grabbing it from E*TRADE API)
      $previousCloseString = $symbol->previousCloseString; 

      if (isset($symbol->originalSymbol))
      {
          $originalSymbol = $symbol->originalSymbol; 
      }

      saveOrderInfo($originalSymbol, $orderStub, $volumeNotes, $individualNotes, $lowValue, $lowPercentage); 

      $returnArray[$index]['statistics'] = getStatistics($originalSymbol, $offerPrice, $lowValue, $checkBigCharts, $previousCloseString);
      $statisticsJSON = json_decode($returnArray[$index]['statistics']); 



      $companyName = $statisticsJSON->companyName;

      $companyName = createSECCompanyName($companyName);

      if ((int) $checkNews == 1)
      {
          $returnArray[$index]['yahoo'] = getYahoo($modifiedSymbol);
          $yahooObject = json_decode($returnArray[$index]['yahoo']); 

          $stockOrFund = $yahooObject->stockOrFund; 

          $returnArray[$index]['marketwatch_sec'] = getSEC($originalSymbol, $modifiedSymbol, $companyName, $checkSec, $cikNumber);
      }

      $returnArray[$index]['symbol'] = $modifiedSymbol;
      if (isset($originalSymbol))
      {
          $returnArray[$index]['originalSymbol'] = $originalSymbol;
      }

      $returnArray[$index]['checkNews'] = $checkNews;

    }

    $tradeHaltsArray = getTradeHalts(); 

    $returnArray['haltstring'] = $tradeHaltsArray["haltstring"]; 
    $returnArray['haltalert'] = $tradeHaltsArray["haltalert"]; 
    $returnArray['halt_symbol_list'] = $tradeHaltsArray['halt_symbol_list']; 
    $returnArray['newHalts'] = $tradeHaltsArray['newHalts'];
    $returnArray['resumingToday']  = $tradeHaltsArray['resumingToday'];    // 👈 NEW (the flag)

file_put_contents(__DIR__ . "/debug.txt", print_r($returnArray, true));

    echo (json_encode($returnArray)); 
}


?>
