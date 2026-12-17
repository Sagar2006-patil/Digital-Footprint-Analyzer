// ---------- Synthetic seed dataset (25 fictional profiles) ----------
const SEED_DATA = [
  {email:"alex.rivera92@gmail.com", name:"Alex Rivera", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:true},
    {name:"Instagram",category:"social",breached:true,twoFactor:false},
    {name:"LinkedIn",category:"professional",breached:false,twoFactor:true},
    {name:"Amazon",category:"shopping",breached:false,twoFactor:false},
    {name:"Chase Bank",category:"finance",breached:false,twoFactor:true}
  ]},
  {email:"jordan.lee.dev@protonmail.com", name:"Jordan Lee", platforms:[
    {name:"GitHub",category:"dev",breached:false,twoFactor:true},
    {name:"GitLab",category:"dev",breached:false,twoFactor:true},
    {name:"Reddit",category:"social",breached:false,twoFactor:true},
    {name:"Docker Hub",category:"dev",breached:false,twoFactor:false}
  ]},
  {email:"priya.nair88@yahoo.com", name:"Priya Nair", platforms:[
    {name:"Facebook",category:"social",breached:true,twoFactor:false},
    {name:"Twitter/X",category:"social",breached:true,twoFactor:false},
    {name:"PayPal",category:"finance",breached:false,twoFactor:false},
    {name:"eBay",category:"shopping",breached:true,twoFactor:false},
    {name:"Netflix",category:"entertainment",breached:false,twoFactor:false},
    {name:"Spotify",category:"entertainment",breached:false,twoFactor:false}
  ]},
  {email:"marcus.webb@outlook.com", name:"Marcus Webb", platforms:[
    {name:"Outlook",category:"cloud",breached:false,twoFactor:true},
    {name:"Microsoft Teams",category:"professional",breached:false,twoFactor:true},
    {name:"Xbox Live",category:"gaming",breached:false,twoFactor:true}
  ]},
  {email:"sofia.moretti@icloud.com", name:"Sofia Moretti", platforms:[
    {name:"iCloud",category:"cloud",breached:false,twoFactor:true},
    {name:"Pinterest",category:"social",breached:false,twoFactor:false},
    {name:"Etsy",category:"shopping",breached:false,twoFactor:false},
    {name:"Hinge",category:"dating",breached:false,twoFactor:false}
  ]},
  {email:"devon.blake77@gmail.com", name:"Devon Blake", platforms:[
    {name:"Coinbase",category:"finance",breached:true,twoFactor:false},
    {name:"Binance",category:"finance",breached:true,twoFactor:false},
    {name:"Discord",category:"social",breached:true,twoFactor:false},
    {name:"Steam",category:"gaming",breached:false,twoFactor:true},
    {name:"Telegram",category:"social",breached:false,twoFactor:false}
  ]},
  {email:"hannah.oconnor@gmail.com", name:"Hannah O'Connor", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:true},
    {name:"Slack",category:"professional",breached:false,twoFactor:true},
    {name:"Notion",category:"cloud",breached:false,twoFactor:true},
    {name:"Figma",category:"dev",breached:false,twoFactor:true}
  ]},
  {email:"raj.patel1990@hotmail.com", name:"Raj Patel", platforms:[
    {name:"Hotmail",category:"cloud",breached:true,twoFactor:false},
    {name:"Facebook",category:"social",breached:true,twoFactor:false},
    {name:"Flipkart",category:"shopping",breached:false,twoFactor:false},
    {name:"Zomato",category:"shopping",breached:true,twoFactor:false},
    {name:"WebMD Portal",category:"health",breached:false,twoFactor:false}
  ]},
  {email:"lena.schmidt@gmx.de", name:"Lena Schmidt", platforms:[
    {name:"LinkedIn",category:"professional",breached:false,twoFactor:true},
    {name:"Xing",category:"professional",breached:false,twoFactor:false},
    {name:"Deutsche Bank Online",category:"finance",breached:false,twoFactor:true}
  ]},
  {email:"tyler.brooks@gmail.com", name:"Tyler Brooks", platforms:[
    {name:"Twitch",category:"entertainment",breached:false,twoFactor:false},
    {name:"Discord",category:"social",breached:true,twoFactor:false},
    {name:"Steam",category:"gaming",breached:true,twoFactor:false},
    {name:"Epic Games",category:"gaming",breached:false,twoFactor:false},
    {name:"Robinhood",category:"finance",breached:false,twoFactor:false},
    {name:"Venmo",category:"finance",breached:false,twoFactor:false}
  ]},
  {email:"amara.johnson@gmail.com", name:"Amara Johnson", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:true},
    {name:"LinkedIn",category:"professional",breached:false,twoFactor:true},
    {name:"Fidelity",category:"finance",breached:false,twoFactor:true},
    {name:"Peloton",category:"health",breached:false,twoFactor:false}
  ]},
  {email:"carlos.mendez@yahoo.com", name:"Carlos Mendez", platforms:[
    {name:"Yahoo Mail",category:"cloud",breached:true,twoFactor:false},
    {name:"Tinder",category:"dating",breached:true,twoFactor:false},
    {name:"Uber",category:"shopping",breached:false,twoFactor:false},
    {name:"DoorDash",category:"shopping",breached:true,twoFactor:false}
  ]},
  {email:"ingrid.larsen@gmail.com", name:"Ingrid Larsen", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:true},
    {name:"Airbnb",category:"shopping",breached:false,twoFactor:true},
    {name:"Duolingo",category:"entertainment",breached:false,twoFactor:false}
  ]},
  {email:"kwame.owusu@gmail.com", name:"Kwame Owusu", platforms:[
    {name:"GitHub",category:"dev",breached:false,twoFactor:true},
    {name:"AWS Console",category:"dev",breached:false,twoFactor:true},
    {name:"Vercel",category:"dev",breached:false,twoFactor:true},
    {name:"LinkedIn",category:"professional",breached:false,twoFactor:true}
  ]},
  {email:"mei.chen@qq.com", name:"Mei Chen", platforms:[
    {name:"WeChat",category:"social",breached:false,twoFactor:false},
    {name:"Alipay",category:"finance",breached:false,twoFactor:true},
    {name:"Taobao",category:"shopping",breached:false,twoFactor:false}
  ]},
  {email:"oscar.dupont@gmail.com", name:"Oscar Dupont", platforms:[
    {name:"Facebook",category:"social",breached:true,twoFactor:false},
    {name:"Instagram",category:"social",breached:true,twoFactor:false},
    {name:"TikTok",category:"social",breached:false,twoFactor:false},
    {name:"OkCupid",category:"dating",breached:true,twoFactor:false},
    {name:"PayPal",category:"finance",breached:false,twoFactor:false},
    {name:"Amazon",category:"shopping",breached:true,twoFactor:false},
    {name:"eBay",category:"shopping",breached:false,twoFactor:false}
  ]},
  {email:"nadia.hussain@outlook.com", name:"Nadia Hussain", platforms:[
    {name:"Outlook",category:"cloud",breached:false,twoFactor:true},
    {name:"OneDrive",category:"cloud",breached:false,twoFactor:true},
    {name:"Coursera",category:"entertainment",breached:false,twoFactor:false}
  ]},
  {email:"ben.foster@gmail.com", name:"Ben Foster", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:false},
    {name:"Facebook",category:"social",breached:true,twoFactor:false},
    {name:"MyFitnessPal",category:"health",breached:true,twoFactor:false},
    {name:"23andMe",category:"health",breached:true,twoFactor:false},
    {name:"Robinhood",category:"finance",breached:false,twoFactor:false}
  ]},
  {email:"yuki.tanaka@gmail.com", name:"Yuki Tanaka", platforms:[
    {name:"LINE",category:"social",breached:false,twoFactor:false},
    {name:"Rakuten",category:"shopping",breached:false,twoFactor:false},
    {name:"GitHub",category:"dev",breached:false,twoFactor:true}
  ]},
  {email:"claire.dubois@gmail.com", name:"Claire Dubois", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:true},
    {name:"Notion",category:"cloud",breached:false,twoFactor:true},
    {name:"Figma",category:"dev",breached:false,twoFactor:true},
    {name:"LinkedIn",category:"professional",breached:false,twoFactor:true},
    {name:"Adobe Creative Cloud",category:"dev",breached:false,twoFactor:true}
  ]},
  {email:"victor.sokolov@mail.ru", name:"Victor Sokolov", platforms:[
    {name:"VK",category:"social",breached:true,twoFactor:false},
    {name:"Telegram",category:"social",breached:false,twoFactor:false},
    {name:"Steam",category:"gaming",breached:true,twoFactor:false},
    {name:"Binance",category:"finance",breached:false,twoFactor:false}
  ]},
  {email:"grace.kim@gmail.com", name:"Grace Kim", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:true},
    {name:"Bumble",category:"dating",breached:false,twoFactor:false},
    {name:"Sephora",category:"shopping",breached:false,twoFactor:false},
    {name:"Peloton",category:"health",breached:false,twoFactor:false}
  ]},
  {email:"emeka.eze@gmail.com", name:"Emeka Eze", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:true},
    {name:"Twitter/X",category:"social",breached:true,twoFactor:false},
    {name:"Binance",category:"finance",breached:true,twoFactor:false},
    {name:"Opera News",category:"entertainment",breached:false,twoFactor:false},
    {name:"Jumia",category:"shopping",breached:true,twoFactor:false}
  ]},
  {email:"sophie.andersen@gmail.com", name:"Sophie Andersen", platforms:[
    {name:"Gmail",category:"cloud",breached:false,twoFactor:true},
    {name:"LinkedIn",category:"professional",breached:false,twoFactor:true},
    {name:"Deliveroo",category:"shopping",breached:false,twoFactor:false}
  ]},
  {email:"diego.fernandez@gmail.com", name:"Diego Fernandez", platforms:[
    {name:"Facebook",category:"social",breached:true,twoFactor:false},
    {name:"WhatsApp",category:"social",breached:false,twoFactor:false},
    {name:"MercadoLibre",category:"shopping",breached:true,twoFactor:false},
    {name:"Grindr",category:"dating",breached:true,twoFactor:false},
    {name:"Chase Bank",category:"finance",breached:false,twoFactor:false}
  ]}
];

const SENSITIVE_CATEGORIES = ["finance","health","dating"];
