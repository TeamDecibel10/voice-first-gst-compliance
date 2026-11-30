/** 91 Decibel Electronics SKUs. Costs are rupees before GST. */
export interface SkuSeed {
  sku: string;
  name: string;
  cat: string;
  hsn: string;
  unit: string;
  mrp: number;
  sell: number;
  cost: number;
  supplier: string;
  perMonth: number;
  reorder: number;
  opening: number;
}

export const CATALOGUE: SkuSeed[] = [
  ["MOB-SAM-A17", "Samsung Galaxy A17 5G (6GB/128GB)", "MOB", "85171300", "pcs", 21999, 18499, 14736.44, "SVD", 1.5, 2, 4],
  ["MOB-SAM-A26", "Samsung Galaxy A26 5G (8GB/128GB)", "MOB", "85171300", "pcs", 27999, 23999, 19117.8, "SVD", 1, 2, 4],
  ["MOB-SAM-M36", "Samsung Galaxy M36 5G (6GB/128GB)", "MOB", "85171300", "pcs", 22999, 16499, 13143.22, "SVD", 1, 2, 4],
  ["MOB-SAM-A07", "Samsung Galaxy A07 (4GB/64GB)", "MOB", "85171300", "pcs", 9999, 8499, 6770.34, "SVD", 1, 2, 4],
  ["MOB-VIV-Y29", "Vivo Y29 5G (6GB/128GB)", "MOB", "85171300", "pcs", 17999, 14999, 11948.31, "SVD", 1, 2, 4],
  ["MOB-VIV-T4X", "Vivo T4x 5G (6GB/128GB)", "MOB", "85171300", "pcs", 16999, 14499, 11550, "SVD", 0.5, 1, 2],
  ["MOB-OPP-A5P", "Oppo A5 Pro 5G (8GB/128GB)", "MOB", "85171300", "pcs", 19999, 17999, 14338.14, "SVD", 0.5, 1, 2],
  ["MOB-OPP-K13X", "Oppo K13x 5G (4GB/128GB)", "MOB", "85171300", "pcs", 13999, 11999, 9558.47, "SVD", 0.5, 1, 2],
  ["MOB-RED-15", "Redmi 15 5G (6GB/128GB)", "MOB", "85171300", "pcs", 17999, 14999, 11948.31, "DTA", 1, 2, 4],
  ["MOB-RED-N14", "Redmi Note 14 5G (8GB/128GB)", "MOB", "85171300", "pcs", 21999, 17499, 13939.83, "DTA", 1, 2, 4],
  ["MOB-RED-A5", "Redmi A5 (4GB/64GB)", "MOB", "85171300", "pcs", 7999, 6999, 5575.42, "DTA", 1, 2, 4],
  ["MOB-POC-M7", "POCO M7 5G (6GB/128GB)", "MOB", "85171300", "pcs", 12999, 10499, 8363.56, "DTA", 0.5, 1, 2],
  ["MOB-RLM-N80X", "realme NARZO 80x 5G (6GB/128GB)", "MOB", "85171300", "pcs", 15999, 13499, 10753.39, "DTA", 0.5, 1, 2],
  ["MOB-IQO-Z10X", "iQOO Z10x 5G (6GB/128GB)", "MOB", "85171300", "pcs", 15999, 13999, 11151.69, "DTA", 0.5, 1, 2],
  ["MOB-MOT-G35", "Motorola g35 5G (4GB/128GB)", "MOB", "85171300", "pcs", 11999, 9999, 7965.25, "DTA", 0.5, 1, 2],
  ["FPH-NOK-105", "Nokia 105 Dual SIM", "FPH", "85171400", "pcs", 1399, 1149, 876.27, "DTA", 4, 3, 6],
  ["FPH-NOK-110", "Nokia 110 4G", "FPH", "85171400", "pcs", 2499, 2149, 1638.98, "DTA", 2, 2, 4],
  ["TV-SAM-32H", "Samsung 32\" HD Smart LED TV", "TV", "85287217", "pcs", 18900, 13490, 10288.98, "LCE", 1.1, 2, 4],
  ["TV-MI-32A", "Xiaomi 32\" HD Smart Google TV", "TV", "85287217", "pcs", 17999, 11999, 9151.69, "LCE", 1.1, 2, 4],
  ["TV-TCL-32S", "TCL 32\" HD Smart Google TV", "TV", "85287217", "pcs", 16990, 9990, 7619.49, "LCE", 0.6, 1, 2],
  ["TV-LG-43U", "LG 43\" 4K UHD Smart webOS TV", "TV", "85287217", "pcs", 49990, 29990, 22873.73, "LCE", 0.6, 1, 2],
  ["TV-SAM-43C", "Samsung 43\" Crystal 4K UHD Smart TV", "TV", "85287217", "pcs", 47900, 28990, 22111.02, "LCE", 0.6, 1, 2],
  ["TV-TCL-55P", "TCL 55\" 4K UHD Google TV", "TV", "85287217", "pcs", 64990, 32990, 25161.86, "LCE", 0.6, 1, 2],
  ["LAP-LG-WM7", "LG 7 kg Top Load Washing Machine", "LAP", "84501100", "pcs", 24990, 17990, 13416.1, "LCE", 0.6, 1, 2],
  ["LAP-WHP-WM7S", "Whirlpool 7 kg Semi-Automatic Washing Machine", "LAP", "84502000", "pcs", 13800, 10490, 7822.88, "LCE", 0.6, 1, 2],
  ["LAP-SAM-RF183", "Samsung 183 L Single Door Refrigerator", "LAP", "84182100", "pcs", 20990, 15490, 11551.69, "LCE", 0.6, 1, 2],
  ["LAP-WHP-RF184", "Whirlpool 184 L Single Door Refrigerator", "LAP", "84182100", "pcs", 19050, 14490, 10805.93, "LCE", 0.6, 1, 2],
  ["AC-VOL-15T", "Voltas 1.5 Ton 3 Star Split AC", "AC", "84151010", "pcs", 62990, 32990, 25441.53, "LCE", 0.3, 1, 2],
  ["AC-LG-15T", "LG 1.5 Ton 3 Star Split AC", "AC", "84151010", "pcs", 75990, 36990, 28526.27, "LCE", 0.3, 1, 2],
  ["AUD-JBL-GO3", "JBL Go 3 Bluetooth Speaker", "AUD", "85182200", "pcs", 3999, 2999, 1905.93, "SAD", 2.1, 2, 4],
  ["AUD-BOT-S352", "boAt Stone 352 Bluetooth Speaker", "AUD", "85182200", "pcs", 3990, 1799, 1143.22, "SAD", 2.8, 3, 6],
  ["AUD-SNY-XB100", "Sony SRS-XB100 Bluetooth Speaker", "AUD", "85182200", "pcs", 4990, 3989, 2535.59, "SAD", 0.7, 1, 2],
  ["AUD-ZEB-JB3900", "Zebronics Juke Bar 3900 Soundbar", "AUD", "85182200", "pcs", 9999, 4999, 3177.12, "SAD", 0.7, 1, 2],
  ["AUD-SNY-CH520", "Sony WH-CH520 Wireless Headphones", "AUD", "85183000", "pcs", 5990, 3989, 2535.59, "SAD", 0.7, 1, 2],
  ["AUD-BOT-R450", "boAt Rockerz 450 Headphones", "AUD", "85183000", "pcs", 3990, 1499, 952.54, "SAD", 2.1, 2, 4],
  ["WRB-NOI-CFI2", "Noise ColorFit Icon 2 Smartwatch", "AUD", "85176290", "pcs", 5999, 1499, 952.54, "SAD", 2.8, 3, 6],
  ["WRB-BOT-WC2", "boAt Wave Call 2 Smartwatch", "AUD", "85176290", "pcs", 6999, 1299, 825.42, "SAD", 2.1, 2, 4],
  ["ACC-SAM-25W", "Samsung 25W Type-C Travel Adapter", "ACC", "85044030", "pcs", 1699, 1099, 511.86, "HMW", 4.3, 5, 10],
  ["ACC-MI-33W", "Xiaomi 33W Charger Combo", "ACC", "85044030", "pcs", 1499, 899, 418.64, "HMW", 4.3, 5, 10],
  ["ACC-AMB-20W", "Ambrane 20W PD Fast Charger", "ACC", "85044030", "pcs", 1299, 549, 255.93, "HMW", 5.4, 6, 12],
  ["ACC-BOT-CC15", "boAt Type-C to Type-C Cable 1.5 m", "ACC", "85444290", "pcs", 799, 299, 138.98, "HMW", 8.1, 10, 20],
  ["ACC-PTR-MU1", "Portronics Micro USB Cable 1 m", "ACC", "85444290", "pcs", 499, 199, 92.37, "HMW", 5.4, 8, 16],
  ["ACC-AMB-LT1", "Ambrane Lightning Cable 1 m", "ACC", "85444290", "pcs", 699, 349, 162.71, "HMW", 2.7, 4, 8],
  ["ACC-SHX-TG", "ShieldX 9H Tempered Glass", "ACC", "70071900", "pcs", 499, 199, 92.37, "HMW", 21.6, 25, 50],
  ["ACC-SHX-BC", "Silicone Back Cover", "ACC", "39269099", "pcs", 599, 249, 116.1, "SGA", 18.9, 20, 40],
  ["ACC-SDK-64", "SanDisk Ultra 64GB microSD", "ACC", "85235100", "pcs", 1350, 599, 278.81, "HMW", 4.3, 5, 10],
  ["ACC-SDK-128", "SanDisk Ultra 128GB microSD", "ACC", "85235100", "pcs", 2250, 999, 465.25, "HMW", 2.7, 4, 8],
  ["ACC-MI-PB10", "Xiaomi Power Bank 3i 10000 mAh", "ACC", "85076000", "pcs", 2199, 1099, 511.86, "HMW", 3.2, 4, 8],
  ["ACC-AMB-PB20", "Ambrane 20000 mAh Power Bank", "ACC", "85076000", "pcs", 2999, 1499, 698.31, "HMW", 1.6, 3, 6],
  ["ACC-BOT-BH100", "boAt BassHeads 100 Wired Earphones", "ACC", "85183000", "pcs", 999, 379, 176.27, "SGA", 10.8, 12, 24],
  ["ACC-BOT-AD141", "boAt Airdopes 141 TWS Earbuds", "ACC", "85183000", "pcs", 4490, 1199, 558.47, "SGA", 4.3, 5, 10],
  ["ACC-BOT-R255", "boAt Rockerz 255 Pro+ Neckband", "ACC", "85183000", "pcs", 3990, 1299, 605.08, "SGA", 2.7, 4, 8],
  ["ACC-NOI-VS104", "Noise Buds VS104 TWS Earbuds", "ACC", "85183000", "pcs", 3499, 1099, 511.86, "SGA", 2.7, 4, 8],
  ["ACC-PTR-CAR3", "Portronics Car Power 3 Car Charger", "ACC", "85044030", "pcs", 999, 499, 232.2, "SGA", 1.6, 3, 6],
  ["ACC-GEN-OTG", "Type-C OTG Adapter", "ACC", "85366990", "pcs", 299, 149, 69.49, "SGA", 4.3, 5, 10],
  ["ACC-GEN-STD", "Foldable Mobile Stand", "ACC", "39269099", "pcs", 499, 199, 92.37, "SGA", 3.2, 4, 8],
  ["ACC-GEN-TRI", "Bluetooth Selfie Stick Tripod", "ACC", "96200000", "pcs", 1299, 599, 278.81, "SGA", 1.6, 2, 4],
  ["SAP-BAJ-REX", "Bajaj Rex 500W Mixer Grinder", "SAP", "85094010", "pcs", 3570, 2099, 1387.29, "SKH", 2.7, 3, 6],
  ["SAP-PRE-BLP", "Preethi Blue Leaf Platinum Mixer", "SAP", "85094010", "pcs", 6050, 4299, 2841.53, "SKH", 1.4, 2, 4],
  ["SAP-PHL-GC1905", "Philips GC1905 Steam Iron", "SAP", "85164000", "pcs", 2195, 1599, 1056.78, "SKH", 1.4, 2, 4],
  ["SAP-BAJ-DX6", "Bajaj DX-6 Dry Iron", "SAP", "85164000", "pcs", 995, 649, 428.81, "SKH", 3.4, 3, 6],
  ["SAP-PRS-PIC20", "Prestige PIC 20 Induction Cooktop", "SAP", "85166000", "pcs", 3695, 2399, 1585.59, "SKH", 2, 2, 4],
  ["SAP-PIG-KT15", "Pigeon 1.5 L Electric Kettle", "SAP", "85167920", "pcs", 1295, 599, 395.76, "SKH", 3.4, 3, 6],
  ["SAP-CRM-HSP", "Crompton HS Plus 1200 mm Ceiling Fan", "SAP", "84145110", "pcs", 2650, 1899, 1255.08, "SKH", 3.4, 4, 8],
  ["SAP-ORI-APX", "Orient Apex-FX 1200 mm Ceiling Fan", "SAP", "84145110", "pcs", 2490, 1799, 1188.98, "SKH", 2.7, 3, 6],
  ["SAP-USH-MXA", "Usha Maxx Air 400 mm Table Fan", "SAP", "84145120", "pcs", 2890, 1999, 1321.19, "SKH", 2, 2, 4],
  ["SAP-BAJ-RX11", "Bajaj Majesty RX11 Room Heater", "SAP", "85162900", "pcs", 3499, 2199, 1453.39, "SKH", 0.3, 1, 2],
  ["SAP-CRM-IWH3", "Crompton 3 L Instant Water Heater", "SAP", "85161000", "pcs", 5300, 3199, 2114.41, "SKH", 0.7, 1, 2],
  ["SAP-PHL-BT1233", "Philips BT1233 Beard Trimmer", "SAP", "85102000", "pcs", 1595, 1199, 792.37, "SKH", 2, 2, 4],
  ["SAP-PHL-HP8100", "Philips HP8100 Hair Dryer", "SAP", "85163100", "pcs", 1195, 849, 561.02, "SKH", 1.4, 2, 4],
  ["ELE-PHL-9W", "Philips 9W LED Bulb (B22)", "ELE", "85395200", "pcs", 160, 110, 65.25, "NEL", 29.6, 25, 50],
  ["ELE-SYS-12W", "Syska 12W LED Bulb (B22)", "ELE", "85395200", "pcs", 230, 149, 88.14, "NEL", 18.5, 15, 30],
  ["ELE-PHL-EMG9", "Philips 9W Emergency LED Bulb", "ELE", "85395200", "pcs", 799, 449, 266.1, "NEL", 4.4, 4, 8],
  ["ELE-WIP-BT20", "Wipro Garnet 20W LED Batten", "ELE", "94054200", "pcs", 599, 349, 206.78, "NEL", 7.4, 6, 12],
  ["ELE-HAV-SPK4", "Havells 4+1 Socket Spike Guard", "ELE", "85366990", "pcs", 899, 599, 355.08, "NEL", 4.4, 4, 8],
  ["ELE-ANC-SW10", "Anchor Roma 6A Switch (pack of 10)", "ELE", "85365090", "pack", 520, 379, 224.58, "NEL", 3.7, 4, 8],
  ["ELE-FIN-W10", "Finolex 1.0 sq mm FR Wire (90 m)", "ELE", "85444999", "coil", 2350, 1649, 977.97, "NEL", 2.2, 2, 4],
  ["ELE-POL-W15", "Polycab 1.5 sq mm FR Wire (90 m)", "ELE", "85444999", "coil", 3400, 2399, 1422.88, "NEL", 1.5, 2, 4],
  ["ELE-DUR-AA4", "Duracell Alkaline AA (pack of 4)", "ELE", "85061000", "pack", 280, 230, 136.44, "NEL", 8.9, 8, 16],
  ["ELE-EVR-AA10", "Eveready 1015 AA (pack of 10)", "ELE", "85061000", "pack", 200, 150, 88.98, "NEL", 7.4, 6, 12],
  ["CMP-LOG-B100", "Logitech B100 Wired Mouse", "CMP", "84716060", "pcs", 445, 349, 216.1, "TZC", 3.4, 4, 8],
  ["CMP-LOG-M221", "Logitech M221 Silent Wireless Mouse", "CMP", "84716060", "pcs", 1195, 799, 494.07, "TZC", 2.3, 3, 6],
  ["CMP-LOG-K120", "Logitech K120 Wired Keyboard", "CMP", "84716040", "pcs", 895, 649, 401.69, "TZC", 1.7, 2, 4],
  ["CMP-LOG-MK215", "Logitech MK215 Wireless Combo", "CMP", "84716040", "pcs", 1995, 1299, 803.39, "TZC", 1.1, 2, 4],
  ["CMP-TPL-840N", "TP-Link TL-WR840N Router", "CMP", "85176290", "pcs", 1499, 999, 617.8, "TZC", 1.7, 2, 4],
  ["CMP-TPL-C6", "TP-Link Archer C6 Router", "CMP", "85176290", "pcs", 3999, 2199, 1360.17, "TZC", 0.6, 1, 2],
  ["CMP-SDK-CB32", "SanDisk Cruzer Blade 32GB", "CMP", "85235100", "pcs", 600, 349, 216.1, "TZC", 3.4, 4, 8],
  ["CMP-SDK-DD64", "SanDisk Ultra Dual Drive 64GB", "CMP", "85235100", "pcs", 1250, 649, 401.69, "TZC", 2.3, 3, 6],
  ["CMP-PTR-HD15", "Portronics HDMI Cable 1.5 m", "CMP", "85444290", "pcs", 699, 299, 184.75, "TZC", 1.7, 3, 6],
  ["CMP-ZEB-FAME", "Zebronics Zeb-Fame USB Speakers", "CMP", "85182200", "pcs", 999, 549, 339.83, "TZC", 1.1, 2, 4],
  ["CMP-SGT-1TB", "Seagate Expansion 1TB HDD", "CMP", "84717020", "pcs", 6999, 4799, 2968.64, "TZC", 0.6, 1, 2],
].map((row): SkuSeed => {
  const [sku, name, cat, hsn, unit, mrp, sell, cost, supplier, perMonth, reorder, opening] = row as [
    string, string, string, string, string, number, number, number, string, number, number, number,
  ];
  return { sku, name, cat, hsn, unit, mrp, sell, cost, supplier, perMonth, reorder, opening };
});

export const MONTH_MULTIPLIER: Record<number, number> = {
  1: 0.97,
  2: 0.9,
  3: 0.97,
  4: 1,
  5: 1.05,
  6: 0.93,
  7: 0.9,
  8: 0.97,
  9: 0.97,
  10: 1.1,
  11: 1.12,
  12: 1.02,
};

export const CATEGORY_SHARE: Record<string, number> = {
  MOB: 0.35,
  TV: 0.18,
  ACC: 0.11,
  SAP: 0.09,
  LAP: 0.07,
  AUD: 0.06,
  ELE: 0.05,
  AC: 0.04,
  CMP: 0.03,
  FPH: 0.02,
};

export const BASE_MONTH_RUPEES = 502_000;
