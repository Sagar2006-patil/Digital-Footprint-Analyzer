// ---------- Platform reputation baseline (illustrative, based on general public knowledge) ----------
// base: 'low' | 'medium' | 'high' underlying risk before this account's own breach/2FA flags are applied.
const PLATFORM_RISK_PROFILE = {
  "gmail":{base:"low", reason:"Strong account security options, mandatory recovery features, no major recent breach."},
  "outlook":{base:"low", reason:"Backed by enterprise-grade security infrastructure, no major recent breach."},
  "icloud":{base:"low", reason:"Strong default encryption and device-tied security."},
  "onedrive":{base:"low", reason:"Enterprise-grade security infrastructure."},
  "protonmail":{base:"low", reason:"Privacy-focused provider with end-to-end encryption by design."},
  "github":{base:"low", reason:"Strong security culture, mandatory 2FA pushes for many orgs."},
  "gitlab":{base:"low", reason:"Strong security posture for a developer platform."},
  "aws console":{base:"low", reason:"Enterprise cloud provider, strong security tooling available."},
  "vercel":{base:"low", reason:"Developer platform with modern security defaults."},
  "docker hub":{base:"medium", reason:"Had a 2019 breach exposing ~190k accounts."},
  "figma":{base:"low", reason:"No major public breach on record."},
  "notion":{base:"low", reason:"No major public breach on record."},
  "slack":{base:"low", reason:"Had a 2015 breach but improved security significantly since."},
  "adobe creative cloud":{base:"medium", reason:"Adobe had a major 2013 breach exposing ~150M records."},
  "linkedin":{base:"medium", reason:"Large-scale 2012 and 2021 data scrapes/breaches exposed user data."},
  "xing":{base:"low", reason:"No major public breach on record."},
  "facebook":{base:"medium", reason:"Multiple incidents including the 2019 data exposure of 500M+ accounts."},
  "instagram":{base:"medium", reason:"Owned by Meta; has had account-scraping incidents."},
  "whatsapp":{base:"low", reason:"End-to-end encrypted by default."},
  "twitter/x":{base:"medium", reason:"2022 breach exposed millions of linked emails."},
  "reddit":{base:"medium", reason:"2023 breach exposed internal data after a phishing attack."},
  "tiktok":{base:"medium", reason:"Ongoing scrutiny over data handling and cross-border data practices."},
  "pinterest":{base:"low", reason:"No major public breach on record."},
  "discord":{base:"medium", reason:"Repeated phishing/token-theft campaigns target Discord accounts specifically."},
  "telegram":{base:"low", reason:"Optional encrypted chats; no major account-database breach on record."},
  "vk":{base:"high", reason:"Large 2012 credential leak of 100M+ accounts still circulates."},
  "wechat":{base:"medium", reason:"Data practices vary by region and are less transparent than most Western platforms."},
  "line":{base:"low", reason:"No major public breach on record."},
  "amazon":{base:"low", reason:"Strong fraud-detection systems, no major account-credential breach."},
  "ebay":{base:"medium", reason:"2014 breach exposed 145M user records."},
  "etsy":{base:"low", reason:"No major public breach on record."},
  "flipkart":{base:"low", reason:"No major public breach on record."},
  "zomato":{base:"medium", reason:"2017 breach exposed ~17M user records."},
  "rakuten":{base:"low", reason:"No major public breach on record."},
  "mercadolibre":{base:"medium", reason:"2023 incident involving exposed source code and some user data."},
  "jumia":{base:"medium", reason:"2020 database exposure incident affecting user records."},
  "sephora":{base:"low", reason:"No major public breach on record."},
  "deliveroo":{base:"low", reason:"No major public breach on record."},
  "chase bank":{base:"low", reason:"Heavily regulated, strong fraud monitoring and encryption standards."},
  "deutsche bank online":{base:"low", reason:"Heavily regulated banking security standards."},
  "paypal":{base:"low", reason:"Strong fraud detection, though a frequent phishing target."},
  "venmo":{base:"medium", reason:"Default public transaction feed has drawn privacy criticism."},
  "fidelity":{base:"low", reason:"Heavily regulated financial security standards."},
  "robinhood":{base:"medium", reason:"2021 breach exposed data of ~7M users."},
  "coinbase":{base:"medium", reason:"High-value target for account-takeover attacks; had a 2021 incident affecting ~6,000 users."},
  "binance":{base:"high", reason:"Repeated regulatory and security incidents across its history; high-value attacker target."},
  "webmd portal":{base:"medium", reason:"Health data is high-sensitivity regardless of provider track record."},
  "myfitnesspal":{base:"medium", reason:"2018 breach exposed ~150M accounts."},
  "23andme":{base:"high", reason:"2023 breach exposed sensitive genetic and family data for millions of users."},
  "peloton":{base:"low", reason:"2021 API exposure was patched; no major credential breach."},
  "netflix":{base:"low", reason:"No major account-database breach on record."},
  "spotify":{base:"low", reason:"No major account-database breach on record."},
  "twitch":{base:"medium", reason:"2021 breach exposed source code and creator payout data."},
  "steam":{base:"medium", reason:"Frequent target of phishing and account-theft schemes."},
  "epic games":{base:"medium", reason:"Past incidents involving exposed account data via third-party integrations."},
  "xbox live":{base:"low", reason:"Backed by Microsoft's enterprise security infrastructure."},
  "duolingo":{base:"medium", reason:"2023 incident exposed scraped data for 2.6M users."},
  "coursera":{base:"low", reason:"No major public breach on record."},
  "uber":{base:"medium", reason:"2016 breach (concealed for a year) exposed 57M accounts."},
  "doordash":{base:"medium", reason:"2019 breach exposed ~4.9M user records."},
  "airbnb":{base:"low", reason:"No major account-database breach on record."},
  "tinder":{base:"medium", reason:"Frequent target of scraping and impersonation schemes."},
  "hinge":{base:"low", reason:"No major public breach on record."},
  "bumble":{base:"medium", reason:"2021 API vulnerability exposed sensitive user location/profile data."},
  "okcupid":{base:"medium", reason:"2020 credential-stuffing campaigns targeted the platform heavily."},
  "grindr":{base:"high", reason:"History of location and identity data exposure with outsized real-world safety risk."},
  "alipay":{base:"low", reason:"Strong transaction security standards."},
  "taobao":{base:"medium", reason:"2016 large-scale credential-stuffing campaign affected millions of accounts."},
  "opera news":{base:"medium", reason:"Limited public transparency on data-handling practices."}
};

function platformKey(name){ return name.trim().toLowerCase(); }

function riskProfileFor(name){
  return PLATFORM_RISK_PROFILE[platformKey(name)] || {base:"medium", reason:"Not in the reputation baseline — treated as medium risk by default."};
}

// Composite score per platform instance: base reputation + this account's own breach/2FA flags
function compositeRisk(p){
  const profile = riskProfileFor(p.name);
  let score = profile.base === "high" ? 3 : profile.base === "medium" ? 1.5 : 0;
  const reasons = [profile.reason];
  if(p.breached){ score += 2.5; reasons.push("This specific account has appeared in a known breach."); }
  if(!p.twoFactor){ score += 1; reasons.push("Two-factor authentication is not enabled on this account."); }
  if(!p.breached && p.twoFactor){ reasons.push("This account has 2FA enabled and no known breach on record."); }

  let category;
  if(score >= 4) category = "high";
  else if(score >= 1.8) category = "moderate";
  else category = "good";

  return {category, score, reasons};
}
