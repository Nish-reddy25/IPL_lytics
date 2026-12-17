/* IPLytics demo data.
   Replace match/player/venue sample values with verified Cricsheet-derived API data.
   Championship history is a separate curated reference dataset. */
window.IPLYTICS_DATA = {
  championships: [
    {team:"Chennai Super Kings",short:"CSK",logo:"https://documents.iplt20.com/ipl/CSK/logos/Logooutline/CSKoutline.png",titles:5,years:[2010,2011,2018,2021,2023],color:"#FDB913",active:true},
    {team:"Mumbai Indians",short:"MI",logo:"https://documents.iplt20.com/ipl/MI/Logos/Logooutline/MIoutline.png",titles:5,years:[2013,2015,2017,2019,2020],color:"#0078BC",active:true},
    {team:"Kolkata Knight Riders",short:"KKR",logo:"https://documents.iplt20.com/ipl/KKR/Logos/Logooutline/KKRoutline.png",titles:3,years:[2012,2014,2024],color:"#6F2C91",active:true},
    {team:"Royal Challengers Bengaluru",short:"RCB",logo:"https://documents.iplt20.com/ipl/RCB/Logos/Logooutline/RCBoutline.png",titles:2,years:[2025,2026],color:"#D71920",active:true},
    {team:"Rajasthan Royals",short:"RR",logo:"https://1000logos.net/wp-content/uploads/2024/03/Rajasthan-Royals-Logo-768x432.png",titles:1,years:[2008],color:"#EA1A85",active:true},
    {team:"Sunrisers Hyderabad",short:"SRH",logo:"https://documents.iplt20.com/ipl/SRH/Logos/Logooutline/SRHoutline.png",titles:1,years:[2016],color:"#F26522",active:true},
    {team:"Gujarat Titans",short:"GT",logo:"https://documents.iplt20.com/ipl/GT/Logos/Logooutline/GToutline.png",titles:1,years:[2022],color:"#1C2C5B",active:true},
    {team:"Delhi Capitals",short:"DC",logo:"https://upload.wikimedia.org/wikipedia/commons/c/c5/Delhi_Capitals_Logo.png",titles:0,years:[],color:"#17479E",active:true},
    {team:"Punjab Kings",short:"PBKS",logo:"https://documents.iplt20.com/ipl/PBKS/Logos/Logooutline/PBKSoutline.png",titles:0,years:[],color:"#ED1B24",active:true},
    {team:"Lucknow Super Giants",short:"LSG",logo:"https://documents.iplt20.com/ipl/LSG/Logos/Logooutline/LSGoutline.png",titles:0,years:[],color:"#00AEEF",active:true}
  ],
  teams: [
    {name:"Chennai Super Kings",short:"CSK",logo:"https://documents.iplt20.com/ipl/CSK/logos/Logooutline/CSKoutline.png",matches:238,wins:138,losses:96,winRate:58.0,color:"#FDB913"},
    {name:"Mumbai Indians",short:"MI",logo:"https://documents.iplt20.com/ipl/MI/Logos/Logooutline/MIoutline.png",matches:261,wins:144,losses:112,winRate:55.2,color:"#0078BC"},
    {name:"Kolkata Knight Riders",short:"KKR",logo:"https://documents.iplt20.com/ipl/KKR/Logos/Logooutline/KKRoutline.png",matches:252,wins:130,losses:116,winRate:51.6,color:"#6F2C91"},
    {name:"Royal Challengers Bengaluru",short:"RCB",logo:"https://documents.iplt20.com/ipl/RCB/Logos/Logooutline/RCBoutline.png",matches:245,wins:120,losses:118,winRate:49.0,color:"#D71920"},
    {name:"Rajasthan Royals",short:"RR",logo:"https://1000logos.net/wp-content/uploads/2024/03/Rajasthan-Royals-Logo-768x432.png",matches:222,wins:112,losses:105,winRate:50.5,color:"#EA1A85"},
    {name:"Sunrisers Hyderabad",short:"SRH",logo:"https://documents.iplt20.com/ipl/SRH/Logos/Logooutline/SRHoutline.png",matches:182,wins:87,losses:90,winRate:47.8,color:"#F26522"},
    {name:"Gujarat Titans",short:"GT",logo:"https://documents.iplt20.com/ipl/GT/Logos/Logooutline/GToutline.png",matches:45,wins:28,losses:17,winRate:62.2,color:"#1C2C5B"},
    {name:"Punjab Kings",short:"PBKS",logo:"https://documents.iplt20.com/ipl/PBKS/Logos/Logooutline/PBKSoutline.png",matches:245,wins:109,losses:130,winRate:44.5,color:"#ED1B24"},
    {name:"Delhi Capitals",short:"DC",logo:"https://upload.wikimedia.org/wikipedia/commons/c/c5/Delhi_Capitals_Logo.png",matches:0,wins:0,losses:0,winRate:0,color:"#17479E"},
    {name:"Lucknow Super Giants",short:"LSG",logo:"https://documents.iplt20.com/ipl/LSG/Logos/Logooutline/LSGoutline.png",matches:0,wins:0,losses:0,winRate:0,color:"#00AEEF"}
  ],
  batters: [
    {name:"Virat Kohli",team:"RCB",runs:8661,average:39.5,strike:132.2,high:113},
    {name:"Rohit Sharma",team:"MI",runs:7046,average:29.7,strike:132.1,high:109},
    {name:"Shikhar Dhawan",team:"PBKS",runs:6769,average:35.3,strike:127.1,high:106},
    {name:"David Warner",team:"SRH",runs:6565,average:40.5,strike:139.8,high:126},
    {name:"Suresh Raina",team:"CSK",runs:5528,average:32.5,strike:136.7,high:100}
  ],
  bowlers: [
    {name:"Yuzvendra Chahal",team:"Various",wickets:221,economy:7.8,average:22.4,best:"5/40"},
    {name:"Bhuvneshwar Kumar",team:"RCB",wickets:190,economy:7.6,average:27.2,best:"5/19"},
    {name:"Sunil Narine",team:"KKR",wickets:190,economy:6.7,average:25.4,best:"5/19"},
    {name:"Piyush Chawla",team:"Various",wickets:192,economy:7.9,average:26.6,best:"4/17"},
    {name:"Ravichandran Ashwin",team:"Various",wickets:180,economy:7.2,average:28.7,best:"4/34"}
  ],
  venues: [
    {name:"M. Chinnaswamy Stadium",city:"Bengaluru",matches:95,score:171,second:158},
    {name:"Wankhede Stadium",city:"Mumbai",matches:100,score:169,second:157},
    {name:"MA Chidambaram Stadium",city:"Chennai",matches:85,score:164,second:151},
    {name:"Eden Gardens",city:"Kolkata",matches:90,score:167,second:154},
    {name:"Narendra Modi Stadium",city:"Ahmedabad",matches:40,score:178,second:165},
    {name:"Rajiv Gandhi Intl. Stadium",city:"Hyderabad",matches:75,score:169,second:156}
  ],
  matches: [
    {id:"DEMO-2026-01",date:"2026-05-31",season:2026,teamA:"RCB",scoreA:"161/5",teamB:"GT",scoreB:"155/8",venue:"Narendra Modi Stadium",result:"RCB won by 5 wickets"},
    {id:"DEMO-2025-01",date:"2025-06-03",season:2025,teamA:"RCB",scoreA:"190/9",teamB:"PBKS",scoreB:"184/7",venue:"Narendra Modi Stadium",result:"RCB won by 6 runs"},
    {id:"DEMO-2024-01",date:"2024-05-26",season:2024,teamA:"KKR",scoreA:"114/2",teamB:"SRH",scoreB:"113",venue:"MA Chidambaram Stadium",result:"KKR won by 8 wickets"},
    {id:"DEMO-2023-01",date:"2023-05-29",season:2023,teamA:"CSK",scoreA:"171/5",teamB:"GT",scoreB:"214/4",venue:"Narendra Modi Stadium",result:"CSK won by DLS"},
    {id:"DEMO-2022-01",date:"2022-05-29",season:2022,teamA:"GT",scoreA:"133/3",teamB:"RR",scoreB:"130/9",venue:"Narendra Modi Stadium",result:"GT won by 7 wickets"}
  ],
  seasons:[2019,2020,2021,2022,2023,2024,2025,2026],
  runs:[12800,13250,13900,15100,15400,15700,16000,16200],
  teamColors:["#FDB913","#0078BC","#6F2C91","#D71920","#EA1A85","#F26522"]
};