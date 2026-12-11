import fs from 'fs'
import path from 'path'

type CitySeed = { name: string; slug: string; county?: string; population?: number; zips: { code: string; lat?: number; lon?: number }[] }
type StateSeed = { code: string; name: string; slug: string; cities: CitySeed[] }

const states: StateSeed[] = [
  { code:'AL', name:'Alabama', slug:'alabama', cities:[
    {name:'Birmingham', slug:'birmingham-al', county:'Jefferson', population:200733, zips:[{code:'35203',lat:33.5186,lon:-86.8104},{code:'35209',lat:33.4700,lon:-86.8000},{code:'35242',lat:33.4000,lon:-86.7000}]},
    {name:'Montgomery', slug:'montgomery-al', county:'Montgomery', population:200603, zips:[{code:'36104',lat:32.3668,lon:-86.3000},{code:'36117',lat:32.3500,lon:-86.1700}]},
    {name:'Huntsville', slug:'huntsville-al', county:'Madison', population:215006, zips:[{code:'35801',lat:34.7304,lon:-86.5861},{code:'35806',lat:34.7500,lon:-86.6700}]},
    {name:'Mobile', slug:'mobile-al', county:'Mobile', population:187041, zips:[{code:'36602',lat:30.6954,lon:-88.0399}]},
  ]},
  { code:'AK', name:'Alaska', slug:'alaska', cities:[
    {name:'Anchorage', slug:'anchorage-ak', county:'Anchorage', population:291247, zips:[{code:'99501',lat:61.2181,lon:-149.9003},{code:'99504',lat:61.2100,lon:-149.7400}]},
    {name:'Fairbanks', slug:'fairbanks-ak', county:'Fairbanks North Star', population:32515, zips:[{code:'99701',lat:64.8378,lon:-147.7164}]},
  ]},
  { code:'AZ', name:'Arizona', slug:'arizona', cities:[
    {name:'Phoenix', slug:'phoenix-az', county:'Maricopa', population:1608139, zips:[{code:'85001',lat:33.4484,lon:-112.0740},{code:'85032',lat:33.6200,lon:-112.0000},{code:'85041',lat:33.3800,lon:-112.1200}]},
    {name:'Tucson', slug:'tucson-az', county:'Pima', population:542629, zips:[{code:'85701',lat:32.2226,lon:-110.9747},{code:'85719',lat:32.2500,lon:-110.9500}]},
    {name:'Mesa', slug:'mesa-az', county:'Maricopa', population:504258, zips:[{code:'85201',lat:33.4152,lon:-111.8315}]},
    {name:'Scottsdale', slug:'scottsdale-az', county:'Maricopa', population:241361, zips:[{code:'85251',lat:33.4942,lon:-111.9261}]},
  ]},
  { code:'AR', name:'Arkansas', slug:'arkansas', cities:[
    {name:'Little Rock', slug:'little-rock-ar', county:'Pulaski', population:202591, zips:[{code:'72201',lat:34.7465,lon:-92.2896},{code:'72211',lat:34.7400,lon:-92.4200}]},
    {name:'Fayetteville', slug:'fayetteville-ar', county:'Washington', population:93949, zips:[{code:'72701',lat:36.0626,lon:-94.1574}]},
  ]},
  { code:'CA', name:'California', slug:'california', cities:[
    {name:'Los Angeles', slug:'los-angeles-ca', county:'Los Angeles', population:3898747, zips:[{code:'90001',lat:33.9731,lon:-118.2479},{code:'90012',lat:34.0625,lon:-118.2405},{code:'90024',lat:34.0635,lon:-118.4455},{code:'90210',lat:34.0901,lon:-118.4065}]},
    {name:'San Diego', slug:'san-diego-ca', county:'San Diego', population:1386932, zips:[{code:'92101',lat:32.7157,lon:-117.1611},{code:'92109',lat:32.7920,lon:-117.2320}]},
    {name:'San Jose', slug:'san-jose-ca', county:'Santa Clara', population:1013240, zips:[{code:'95112',lat:37.3473,lon:-121.8863},{code:'95123',lat:37.2400,lon:-121.8300}]},
    {name:'San Francisco', slug:'san-francisco-ca', county:'San Francisco', population:873965, zips:[{code:'94102',lat:37.7793,lon:-122.4193},{code:'94110',lat:37.7486,lon:-122.4150}]},
    {name:'Fresno', slug:'fresno-ca', county:'Fresno', population:542107, zips:[{code:'93701',lat:36.7477,lon:-119.7724}]},
    {name:'Sacramento', slug:'sacramento-ca', county:'Sacramento', population:524943, zips:[{code:'95814',lat:38.5816,lon:-121.4944}]},
    {name:'Oakland', slug:'oakland-ca', county:'Alameda', population:440646, zips:[{code:'94601',lat:37.7762,lon:-122.2174}]},
    {name:'Anaheim', slug:'anaheim-ca', county:'Orange', population:346824, zips:[{code:'92801',lat:33.8366,lon:-117.9143}]},
  ]},
  { code:'CO', name:'Colorado', slug:'colorado', cities:[
    {name:'Denver', slug:'denver-co', county:'Denver', population:715522, zips:[{code:'80202',lat:39.7527,lon:-104.9998},{code:'80210',lat:39.6800,lon:-104.9700}]},
    {name:'Colorado Springs', slug:'colorado-springs-co', county:'El Paso', population:478961, zips:[{code:'80903',lat:38.8339,lon:-104.8214}]},
    {name:'Aurora', slug:'aurora-co', county:'Arapahoe', population:386261, zips:[{code:'80012',lat:39.6989,lon:-104.8386}]},
    {name:'Fort Collins', slug:'fort-collins-co', county:'Larimer', population:169810, zips:[{code:'80524',lat:40.5853,lon:-105.0844}]},
  ]},
  { code:'CT', name:'Connecticut', slug:'connecticut', cities:[
    {name:'Bridgeport', slug:'bridgeport-ct', county:'Fairfield', population:148654, zips:[{code:'06604',lat:41.1792,lon:-73.2017}]},
    {name:'Hartford', slug:'hartford-ct', county:'Hartford', population:121054, zips:[{code:'06103',lat:41.7658,lon:-72.6734}]},
    {name:'New Haven', slug:'new-haven-ct', county:'New Haven', population:134023, zips:[{code:'06510',lat:41.3083,lon:-72.9279}]},
  ]},
  { code:'DE', name:'Delaware', slug:'delaware', cities:[
    {name:'Wilmington', slug:'wilmington-de', county:'New Castle', population:70898, zips:[{code:'19801',lat:39.7447,lon:-75.5484}]},
    {name:'Dover', slug:'dover-de', county:'Kent', population:39403, zips:[{code:'19901',lat:39.1582,lon:-75.5244}]},
  ]},
  { code:'DC', name:'District of Columbia', slug:'district-of-columbia', cities:[
    {name:'Washington', slug:'washington-dc', county:'District of Columbia', population:689545, zips:[{code:'20001',lat:38.9101,lon:-77.0147},{code:'20002',lat:38.9050,lon:-76.9830},{code:'20011',lat:38.9500,lon:-77.0200}]},
  ]},
  { code:'FL', name:'Florida', slug:'florida', cities:[
    {name:'Jacksonville', slug:'jacksonville-fl', county:'Duval', population:949611, zips:[{code:'32202',lat:30.3322,lon:-81.6557},{code:'32256',lat:30.2100,lon:-81.5600}]},
    {name:'Miami', slug:'miami-fl', county:'Miami-Dade', population:442241, zips:[{code:'33101',lat:25.7617,lon:-80.1918},{code:'33130',lat:25.7670,lon:-80.2000},{code:'33139',lat:25.7830,lon:-80.1300}]},
    {name:'Tampa', slug:'tampa-fl', county:'Hillsborough', population:384959, zips:[{code:'33602',lat:27.9506,lon:-82.4572},{code:'33612',lat:28.0600,lon:-82.4400}]},
    {name:'Orlando', slug:'orlando-fl', county:'Orange', population:307573, zips:[{code:'32801',lat:28.5383,lon:-81.3792},{code:'32819',lat:28.4600,lon:-81.4700}]},
    {name:'St. Petersburg', slug:'st-petersburg-fl', county:'Pinellas', population:258308, zips:[{code:'33701',lat:27.7676,lon:-82.6403}]},
    {name:'Fort Lauderdale', slug:'fort-lauderdale-fl', county:'Broward', population:182760, zips:[{code:'33301',lat:26.1224,lon:-80.1373}]},
  ]},
  { code:'GA', name:'Georgia', slug:'georgia', cities:[
    {name:'Atlanta', slug:'atlanta-ga', county:'Fulton', population:498715, zips:[{code:'30301',lat:33.7490,lon:-84.3880},{code:'30303',lat:33.7525,lon:-84.3915},{code:'30309',lat:33.7900,lon:-84.3900}]},
    {name:'Augusta', slug:'augusta-ga', county:'Richmond', population:202081, zips:[{code:'30901',lat:33.4735,lon:-82.0105}]},
    {name:'Savannah', slug:'savannah-ga', county:'Chatham', population:147780, zips:[{code:'31401',lat:32.0809,lon:-81.0912}]},
    {name:'Columbus', slug:'columbus-ga', county:'Muscogee', population:206922, zips:[{code:'31901',lat:32.4610,lon:-84.9877}]},
  ]},
  { code:'HI', name:'Hawaii', slug:'hawaii', cities:[
    {name:'Honolulu', slug:'honolulu-hi', county:'Honolulu', population:350964, zips:[{code:'96813',lat:21.3069,lon:-157.8583},{code:'96815',lat:21.2800,lon:-157.8300}]},
  ]},
  { code:'ID', name:'Idaho', slug:'idaho', cities:[
    {name:'Boise', slug:'boise-id', county:'Ada', population:235684, zips:[{code:'83702',lat:43.6150,lon:-116.2023},{code:'83704',lat:43.6200,lon:-116.2900}]},
    {name:'Meridian', slug:'meridian-id', county:'Ada', population:117635, zips:[{code:'83642',lat:43.6121,lon:-116.3915}]},
  ]},
  { code:'IL', name:'Illinois', slug:'illinois', cities:[
    {name:'Chicago', slug:'chicago-il', county:'Cook', population:2746388, zips:[{code:'60601',lat:41.8853,lon:-87.6221},{code:'60614',lat:41.9227,lon:-87.6526},{code:'60629',lat:41.7750,lon:-87.7100}]},
    {name:'Aurora', slug:'aurora-il', county:'Kane', population:180542, zips:[{code:'60505',lat:41.7606,lon:-88.3201}]},
    {name:'Naperville', slug:'naperville-il', county:'DuPage', population:149540, zips:[{code:'60540',lat:41.7508,lon:-88.1535}]},
    {name:'Springfield', slug:'springfield-il', county:'Sangamon', population:114394, zips:[{code:'62701',lat:39.7817,lon:-89.6501}]},
  ]},
  { code:'IN', name:'Indiana', slug:'indiana', cities:[
    {name:'Indianapolis', slug:'indianapolis-in', county:'Marion', population:887642, zips:[{code:'46204',lat:39.7684,lon:-86.1581},{code:'46220',lat:39.8600,lon:-86.1200}]},
    {name:'Fort Wayne', slug:'fort-wayne-in', county:'Allen', population:263886, zips:[{code:'46802',lat:41.0793,lon:-85.1394}]},
    {name:'Evansville', slug:'evansville-in', county:'Vanderburgh', population:117298, zips:[{code:'47708',lat:37.9716,lon:-87.5711}]},
  ]},
  { code:'IA', name:'Iowa', slug:'iowa', cities:[
    {name:'Des Moines', slug:'des-moines-ia', county:'Polk', population:214133, zips:[{code:'50309',lat:41.5868,lon:-93.6250}]},
    {name:'Cedar Rapids', slug:'cedar-rapids-ia', county:'Linn', population:137710, zips:[{code:'52401',lat:41.9779,lon:-91.6656}]},
  ]},
  { code:'KS', name:'Kansas', slug:'kansas', cities:[
    {name:'Wichita', slug:'wichita-ks', county:'Sedgwick', population:397532, zips:[{code:'67202',lat:37.6872,lon:-97.3301}]},
    {name:'Overland Park', slug:'overland-park-ks', county:'Johnson', population:197238, zips:[{code:'66204',lat:38.9822,lon:-94.6708}]},
    {name:'Kansas City', slug:'kansas-city-ks', county:'Wyandotte', population:156607, zips:[{code:'66101',lat:39.1155,lon:-94.6268}]},
  ]},
  { code:'KY', name:'Kentucky', slug:'kentucky', cities:[
    {name:'Louisville', slug:'louisville-ky', county:'Jefferson', population:633045, zips:[{code:'40202',lat:38.2527,lon:-85.7585},{code:'40214',lat:38.1600,lon:-85.7800}]},
    {name:'Lexington', slug:'lexington-ky', county:'Fayette', population:322570, zips:[{code:'40507',lat:38.0406,lon:-84.5037}]},
  ]},
  { code:'LA', name:'Louisiana', slug:'louisiana', cities:[
    {name:'New Orleans', slug:'new-orleans-la', county:'Orleans', population:383997, zips:[{code:'70112',lat:29.9511,lon:-90.0715},{code:'70115',lat:29.9200,lon:-90.1000}]},
    {name:'Baton Rouge', slug:'baton-rouge-la', county:'East Baton Rouge', population:227470, zips:[{code:'70801',lat:30.4515,lon:-91.1871}]},
    {name:'Shreveport', slug:'shreveport-la', county:'Caddo', population:187593, zips:[{code:'71101',lat:32.5252,lon:-93.7502}]},
  ]},
  { code:'ME', name:'Maine', slug:'maine', cities:[
    {name:'Portland', slug:'portland-me', county:'Cumberland', population:68408, zips:[{code:'04101',lat:43.6615,lon:-70.2553}]},
  ]},
  { code:'MD', name:'Maryland', slug:'maryland', cities:[
    {name:'Baltimore', slug:'baltimore-md', county:'Baltimore City', population:585708, zips:[{code:'21201',lat:39.2904,lon:-76.6122},{code:'21218',lat:39.3300,lon:-76.6100}]},
    {name:'Columbia', slug:'columbia-md', county:'Howard', population:104681, zips:[{code:'21044',lat:39.2037,lon:-76.8610}]},
    {name:'Silver Spring', slug:'silver-spring-md', county:'Montgomery', population:81015, zips:[{code:'20910',lat:38.9907,lon:-77.0261}]},
  ]},
  { code:'MA', name:'Massachusetts', slug:'massachusetts', cities:[
    {name:'Boston', slug:'boston-ma', county:'Suffolk', population:675647, zips:[{code:'02108',lat:42.3584,lon:-71.0598},{code:'02116',lat:42.3496,lon:-71.0746}]},
    {name:'Worcester', slug:'worcester-ma', county:'Worcester', population:206518, zips:[{code:'01608',lat:42.2626,lon:-71.8023}]},
    {name:'Springfield', slug:'springfield-ma', county:'Hampden', population:155929, zips:[{code:'01103',lat:42.1015,lon:-72.5898}]},
    {name:'Cambridge', slug:'cambridge-ma', county:'Middlesex', population:118403, zips:[{code:'02139',lat:42.3647,lon:-71.1042}]},
  ]},
  { code:'MI', name:'Michigan', slug:'michigan', cities:[
    {name:'Detroit', slug:'detroit-mi', county:'Wayne', population:639111, zips:[{code:'48201',lat:42.3467,lon:-83.0600},{code:'48226',lat:42.3314,lon:-83.0458}]},
    {name:'Grand Rapids', slug:'grand-rapids-mi', county:'Kent', population:198917, zips:[{code:'49503',lat:42.9634,lon:-85.6681}]},
    {name:'Ann Arbor', slug:'ann-arbor-mi', county:'Washtenaw', population:123851, zips:[{code:'48104',lat:42.2808,lon:-83.7430}]},
  ]},
  { code:'MN', name:'Minnesota', slug:'minnesota', cities:[
    {name:'Minneapolis', slug:'minneapolis-mn', county:'Hennepin', population:429954, zips:[{code:'55401',lat:44.9833,lon:-93.2683},{code:'55408',lat:44.9400,lon:-93.2900}]},
    {name:'Saint Paul', slug:'saint-paul-mn', county:'Ramsey', population:311527, zips:[{code:'55101',lat:44.9537,lon:-93.0900}]},
    {name:'Rochester', slug:'rochester-mn', county:'Olmsted', population:121395, zips:[{code:'55901',lat:44.0121,lon:-92.4802}]},
  ]},
  { code:'MS', name:'Mississippi', slug:'mississippi', cities:[
    {name:'Jackson', slug:'jackson-ms', county:'Hinds', population:153701, zips:[{code:'39201',lat:32.2988,lon:-90.1848}]},
    {name:'Gulfport', slug:'gulfport-ms', county:'Harrison', population:72926, zips:[{code:'39501',lat:30.3674,lon:-89.0928}]},
  ]},
  { code:'MO', name:'Missouri', slug:'missouri', cities:[
    {name:'Kansas City', slug:'kansas-city-mo', county:'Jackson', population:508090, zips:[{code:'64106',lat:39.0997,lon:-94.5786},{code:'64111',lat:39.0600,lon:-94.5900}]},
    {name:'St. Louis', slug:'st-louis-mo', county:'St. Louis City', population:301578, zips:[{code:'63101',lat:38.6270,lon:-90.1994},{code:'63118',lat:38.5900,lon:-90.2300}]},
    {name:'Springfield', slug:'springfield-mo', county:'Greene', population:169176, zips:[{code:'65806',lat:37.2090,lon:-93.2923}]},
  ]},
  { code:'MT', name:'Montana', slug:'montana', cities:[
    {name:'Billings', slug:'billings-mt', county:'Yellowstone', population:117116, zips:[{code:'59101',lat:45.7833,lon:-108.5007}]},
    {name:'Missoula', slug:'missoula-mt', county:'Missoula', population:73489, zips:[{code:'59801',lat:46.8721,lon:-113.9940}]},
  ]},
  { code:'NE', name:'Nebraska', slug:'nebraska', cities:[
    {name:'Omaha', slug:'omaha-ne', county:'Douglas', population:486051, zips:[{code:'68102',lat:41.2565,lon:-95.9345},{code:'68154',lat:41.2600,lon:-96.1200}]},
    {name:'Lincoln', slug:'lincoln-ne', county:'Lancaster', population:291082, zips:[{code:'68508',lat:40.8136,lon:-96.7026}]},
  ]},
  { code:'NV', name:'Nevada', slug:'nevada', cities:[
    {name:'Las Vegas', slug:'las-vegas-nv', county:'Clark', population:641903, zips:[{code:'89101',lat:36.1699,lon:-115.1398},{code:'89109',lat:36.1300,lon:-115.1400}]},
    {name:'Henderson', slug:'henderson-nv', county:'Clark', population:317610, zips:[{code:'89002',lat:36.0000,lon:-114.9800}]},
    {name:'Reno', slug:'reno-nv', county:'Washoe', population:264165, zips:[{code:'89501',lat:39.5296,lon:-119.8138}]},
  ]},
  { code:'NH', name:'New Hampshire', slug:'new-hampshire', cities:[
    {name:'Manchester', slug:'manchester-nh', county:'Hillsborough', population:115644, zips:[{code:'03101',lat:42.9956,lon:-71.4548}]},
    {name:'Nashua', slug:'nashua-nh', county:'Hillsborough', population:91322, zips:[{code:'03060',lat:42.7654,lon:-71.4676}]},
  ]},
  { code:'NJ', name:'New Jersey', slug:'new-jersey', cities:[
    {name:'Newark', slug:'newark-nj', county:'Essex', population:311549, zips:[{code:'07102',lat:40.7357,lon:-74.1724}]},
    {name:'Jersey City', slug:'jersey-city-nj', county:'Hudson', population:292449, zips:[{code:'07302',lat:40.7178,lon:-74.0431}]},
    {name:'Paterson', slug:'paterson-nj', county:'Passaic', population:159732, zips:[{code:'07501',lat:40.9168,lon:-74.1718}]},
    {name:'Edison', slug:'edison-nj', county:'Middlesex', population:107588, zips:[{code:'08817',lat:40.5187,lon:-74.4121}]},
  ]},
  { code:'NM', name:'New Mexico', slug:'new-mexico', cities:[
    {name:'Albuquerque', slug:'albuquerque-nm', county:'Bernalillo', population:564559, zips:[{code:'87101',lat:35.0844,lon:-106.6504},{code:'87110',lat:35.1100,lon:-106.5900}]},
    {name:'Santa Fe', slug:'santa-fe-nm', county:'Santa Fe', population:87505, zips:[{code:'87501',lat:35.6870,lon:-105.9378}]},
  ]},
  { code:'NY', name:'New York', slug:'new-york', cities:[
    {name:'New York', slug:'new-york-ny', county:'New York', population:8804190, zips:[{code:'10001',lat:40.7506,lon:-73.9972},{code:'10016',lat:40.7450,lon:-73.9780},{code:'11201',lat:40.6940,lon:-73.9903},{code:'10453',lat:40.8520,lon:-73.9120}]},
    {name:'Buffalo', slug:'buffalo-ny', county:'Erie', population:278349, zips:[{code:'14202',lat:42.8864,lon:-78.8784}]},
    {name:'Rochester', slug:'rochester-ny', county:'Monroe', population:211328, zips:[{code:'14604',lat:43.1566,lon:-77.6088}]},
    {name:'Yonkers', slug:'yonkers-ny', county:'Westchester', population:211569, zips:[{code:'10701',lat:40.9312,lon:-73.8988}]},
    {name:'Albany', slug:'albany-ny', county:'Albany', population:99224, zips:[{code:'12207',lat:42.6526,lon:-73.7562}]},
  ]},
  { code:'NC', name:'North Carolina', slug:'north-carolina', cities:[
    {name:'Charlotte', slug:'charlotte-nc', county:'Mecklenburg', population:874579, zips:[{code:'28202',lat:35.2271,lon:-80.8431},{code:'28277',lat:35.0500,lon:-80.8200}]},
    {name:'Raleigh', slug:'raleigh-nc', county:'Wake', population:467665, zips:[{code:'27601',lat:35.7796,lon:-78.6382}]},
    {name:'Greensboro', slug:'greensboro-nc', county:'Guilford', population:299035, zips:[{code:'27401',lat:36.0726,lon:-79.7920}]},
    {name:'Durham', slug:'durham-nc', county:'Durham', population:283506, zips:[{code:'27701',lat:35.9940,lon:-78.8986}]},
  ]},
  { code:'ND', name:'North Dakota', slug:'north-dakota', cities:[
    {name:'Fargo', slug:'fargo-nd', county:'Cass', population:125990, zips:[{code:'58102',lat:46.8772,lon:-96.7898}]},
    {name:'Bismarck', slug:'bismarck-nd', county:'Burleigh', population:73622, zips:[{code:'58501',lat:46.8083,lon:-100.7837}]},
  ]},
  { code:'OH', name:'Ohio', slug:'ohio', cities:[
    {name:'Columbus', slug:'columbus-oh', county:'Franklin', population:905748, zips:[{code:'43215',lat:39.9612,lon:-82.9988},{code:'43229',lat:40.0900,lon:-82.9700}]},
    {name:'Cleveland', slug:'cleveland-oh', county:'Cuyahoga', population:372624, zips:[{code:'44101',lat:41.4993,lon:-81.6944}]},
    {name:'Cincinnati', slug:'cincinnati-oh', county:'Hamilton', population:309317, zips:[{code:'45202',lat:39.1031,lon:-84.5120}]},
    {name:'Toledo', slug:'toledo-oh', county:'Lucas', population:270871, zips:[{code:'43604',lat:41.6528,lon:-83.5379}]},
  ]},
  { code:'OK', name:'Oklahoma', slug:'oklahoma', cities:[
    {name:'Oklahoma City', slug:'oklahoma-city-ok', county:'Oklahoma', population:681054, zips:[{code:'73102',lat:35.4676,lon:-97.5164}]},
    {name:'Tulsa', slug:'tulsa-ok', county:'Tulsa', population:413066, zips:[{code:'74103',lat:36.1539,lon:-95.9928}]},
  ]},
  { code:'OR', name:'Oregon', slug:'oregon', cities:[
    {name:'Portland', slug:'portland-or', county:'Multnomah', population:652503, zips:[{code:'97201',lat:45.5051,lon:-122.6750},{code:'97209',lat:45.5300,lon:-122.6800}]},
    {name:'Salem', slug:'salem-or', county:'Marion', population:175535, zips:[{code:'97301',lat:44.9429,lon:-123.0351}]},
    {name:'Eugene', slug:'eugene-or', county:'Lane', population:176654, zips:[{code:'97401',lat:44.0521,lon:-123.0868}]},
  ]},
  { code:'PA', name:'Pennsylvania', slug:'pennsylvania', cities:[
    {name:'Philadelphia', slug:'philadelphia-pa', county:'Philadelphia', population:1603797, zips:[{code:'19103',lat:39.9526,lon:-75.1652},{code:'19104',lat:39.9600,lon:-75.2000},{code:'19147',lat:39.9350,lon:-75.1500}]},
    {name:'Pittsburgh', slug:'pittsburgh-pa', county:'Allegheny', population:302971, zips:[{code:'15222',lat:40.4406,lon:-79.9959}]},
    {name:'Allentown', slug:'allentown-pa', county:'Lehigh', population:125845, zips:[{code:'18101',lat:40.6084,lon:-75.4902}]},
  ]},
  { code:'RI', name:'Rhode Island', slug:'rhode-island', cities:[
    {name:'Providence', slug:'providence-ri', county:'Providence', population:190934, zips:[{code:'02903',lat:41.8240,lon:-71.4128}]},
  ]},
  { code:'SC', name:'South Carolina', slug:'south-carolina', cities:[
    {name:'Charleston', slug:'charleston-sc', county:'Charleston', population:150227, zips:[{code:'29401',lat:32.7765,lon:-79.9311}]},
    {name:'Columbia', slug:'columbia-sc', county:'Richland', population:136632, zips:[{code:'29201',lat:34.0007,lon:-81.0348}]},
    {name:'Greenville', slug:'greenville-sc', county:'Greenville', population:70720, zips:[{code:'29601',lat:34.8526,lon:-82.3940}]},
  ]},
  { code:'SD', name:'South Dakota', slug:'south-dakota', cities:[
    {name:'Sioux Falls', slug:'sioux-falls-sd', county:'Minnehaha', population:192517, zips:[{code:'57104',lat:43.5446,lon:-96.7311}]},
  ]},
  { code:'TN', name:'Tennessee', slug:'tennessee', cities:[
    {name:'Nashville', slug:'nashville-tn', county:'Davidson', population:689447, zips:[{code:'37201',lat:36.1627,lon:-86.7816},{code:'37211',lat:36.0700,lon:-86.7200}]},
    {name:'Memphis', slug:'memphis-tn', county:'Shelby', population:633104, zips:[{code:'38103',lat:35.1495,lon:-90.0490}]},
    {name:'Knoxville', slug:'knoxville-tn', county:'Knox', population:190740, zips:[{code:'37902',lat:35.9606,lon:-83.9207}]},
    {name:'Chattanooga', slug:'chattanooga-tn', county:'Hamilton', population:181099, zips:[{code:'37402',lat:35.0456,lon:-85.3097}]},
  ]},
  { code:'TX', name:'Texas', slug:'texas', cities:[
    {name:'Houston', slug:'houston-tx', county:'Harris', population:2304580, zips:[{code:'77001',lat:29.7604,lon:-95.3698},{code:'77002',lat:29.7569,lon:-95.3626},{code:'77024',lat:29.7800,lon:-95.5000},{code:'77084',lat:29.8300,lon:-95.6600}]},
    {name:'San Antonio', slug:'san-antonio-tx', county:'Bexar', population:1434625, zips:[{code:'78201',lat:29.4711,lon:-98.5269},{code:'78205',lat:29.4241,lon:-98.4936}]},
    {name:'Dallas', slug:'dallas-tx', county:'Dallas', population:1304379, zips:[{code:'75201',lat:32.7877,lon:-96.7985},{code:'75204',lat:32.8000,lon:-96.7800}]},
    {name:'Austin', slug:'austin-tx', county:'Travis', population:978908, zips:[{code:'78701',lat:30.2672,lon:-97.7431},{code:'78704',lat:30.2500,lon:-97.7600}]},
    {name:'Fort Worth', slug:'fort-worth-tx', county:'Tarrant', population:918915, zips:[{code:'76102',lat:32.7555,lon:-97.3308}]},
    {name:'El Paso', slug:'el-paso-tx', county:'El Paso', population:678815, zips:[{code:'79901',lat:31.7619,lon:-106.4850}]},
    {name:'Plano', slug:'plano-tx', county:'Collin', population:285494, zips:[{code:'75023',lat:33.0500,lon:-96.7300}]},
  ]},
  { code:'UT', name:'Utah', slug:'utah', cities:[
    {name:'Salt Lake City', slug:'salt-lake-city-ut', county:'Salt Lake', population:199723, zips:[{code:'84101',lat:40.7608,lon:-111.8910},{code:'84111',lat:40.7500,lon:-111.8800}]},
    {name:'Provo', slug:'provo-ut', county:'Utah', population:115162, zips:[{code:'84601',lat:40.2338,lon:-111.6585}]},
  ]},
  { code:'VT', name:'Vermont', slug:'vermont', cities:[
    {name:'Burlington', slug:'burlington-vt', county:'Chittenden', population:44743, zips:[{code:'05401',lat:44.4759,lon:-73.2121}]},
  ]},
  { code:'VA', name:'Virginia', slug:'virginia', cities:[
    {name:'Virginia Beach', slug:'virginia-beach-va', county:'Virginia Beach City', population:459470, zips:[{code:'23451',lat:36.8529,lon:-75.9780}]},
    {name:'Richmond', slug:'richmond-va', county:'Richmond City', population:226610, zips:[{code:'23219',lat:37.5407,lon:-77.4360}]},
    {name:'Norfolk', slug:'norfolk-va', county:'Norfolk City', population:238005, zips:[{code:'23510',lat:36.8468,lon:-76.2852}]},
    {name:'Arlington', slug:'arlington-va', county:'Arlington', population:238643, zips:[{code:'22201',lat:38.8816,lon:-77.0910}]},
  ]},
  { code:'WA', name:'Washington', slug:'washington', cities:[
    {name:'Seattle', slug:'seattle-wa', county:'King', population:737015, zips:[{code:'98101',lat:47.6101,lon:-122.3344},{code:'98109',lat:47.6330,lon:-122.3470}]},
    {name:'Spokane', slug:'spokane-wa', county:'Spokane', population:228989, zips:[{code:'99201',lat:47.6588,lon:-117.4260}]},
    {name:'Tacoma', slug:'tacoma-wa', county:'Pierce', population:219346, zips:[{code:'98402',lat:47.2529,lon:-122.4443}]},
  ]},
  { code:'WV', name:'West Virginia', slug:'west-virginia', cities:[
    {name:'Charleston', slug:'charleston-wv', county:'Kanawha', population:48864, zips:[{code:'25301',lat:38.3498,lon:-81.6326}]},
  ]},
  { code:'WI', name:'Wisconsin', slug:'wisconsin', cities:[
    {name:'Milwaukee', slug:'milwaukee-wi', county:'Milwaukee', population:577222, zips:[{code:'53202',lat:43.0389,lon:-87.9065}]},
    {name:'Madison', slug:'madison-wi', county:'Dane', population:269840, zips:[{code:'53703',lat:43.0731,lon:-89.4012}]},
    {name:'Green Bay', slug:'green-bay-wi', county:'Brown', population:107395, zips:[{code:'54301',lat:44.5133,lon:-88.0133}]},
  ]},
  { code:'WY', name:'Wyoming', slug:'wyoming', cities:[
    {name:'Cheyenne', slug:'cheyenne-wy', county:'Laramie', population:65132, zips:[{code:'82001',lat:41.1400,lon:-104.8202}]},
    {name:'Casper', slug:'casper-wy', county:'Natrona', population:59038, zips:[{code:'82601',lat:42.8666,lon:-106.3131}]},
  ]},
]

const out = path.join(process.cwd(), 'data', 'locations.json')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(states, null, 2))
console.log('states:', states.length)
console.log('cities:', states.reduce((a,s)=>a+s.cities.length,0))
console.log('zips:', states.reduce((a,s)=>a+s.cities.reduce((b,c)=>b+c.zips.length,0),0))
