/**
 * Generates data/vehicles.json — the locally cached vehicle database that
 * powers the header vehicle search, the home configurator's make/model/year
 * chain, and the quote-form prefill.
 *
 * This seed is a curated US-market catalog (make, model, production years,
 * wrap-size type, popularity). It exists so the app never hits an external
 * API at request time; scripts/refresh-vehicle-data.mjs can extend the
 * model list from the live NHTSA vPIC API while preserving these curated
 * type/year/popularity annotations.
 *
 * Run: node scripts/generate-seed-vehicles.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_FILE = path.join(ROOT, "data", "vehicles.json");
const PRICING_FILE = path.join(ROOT, "data", "wrap-size-pricing.json");

/** Latest model year to treat as "still in production". */
const CURRENT = 2026;

/**
 * [model, yearStart, yearEnd, type, popularity?, aliases?]
 * - type must be a `vehicleType` from data/wrap-size-pricing.json (size class
 *   drives the price estimate shown in search results and on the quote page).
 * - popularity 0–3 (3 = perennial best-seller) breaks ranking ties so
 *   "Camry" outranks obscure fuzzy matches.
 * - aliases are extra names buyers search by ("G-Wagon", "Miata").
 */
const SEED = {
  Acura: [
    ["ILX", 2013, 2022, "Sedan"],
    ["TLX", 2015, CURRENT, "Sedan", 1],
    ["Integra", 2023, CURRENT, "Hatchback", 1],
    ["RDX", 2007, CURRENT, "Crossover", 1],
    ["MDX", 2001, CURRENT, "SUV", 1],
    ["NSX", 2017, 2022, "Sport", 1],
  ],
  "Alfa Romeo": [
    ["Giulia", 2017, CURRENT, "Sedan"],
    ["Stelvio", 2018, CURRENT, "Crossover"],
    ["4C", 2015, 2020, "Sport"],
  ],
  "Aston Martin": [
    ["Vantage", 2006, CURRENT, "Sport", 1],
    ["DB11", 2017, 2023, "Sport"],
    ["DB12", 2024, CURRENT, "Sport"],
    ["DBX", 2021, CURRENT, "SUV"],
  ],
  Audi: [
    ["A3", 2006, CURRENT, "Sedan"],
    ["A4", 1996, CURRENT, "Sedan", 1],
    ["A5", 2008, CURRENT, "Coupe", 1],
    ["A6", 1995, CURRENT, "Sedan"],
    ["A7", 2012, CURRENT, "Sedan"],
    ["A8", 1997, CURRENT, "Sedan"],
    ["S4", 2000, CURRENT, "Sedan"],
    ["RS 7", 2014, CURRENT, "Sedan", 1, ["RS7"]],
    ["RS 6 Avant", 2021, CURRENT, "Wagon/Estate", 1, ["RS6"]],
    ["TT", 2000, 2023, "Sport"],
    ["R8", 2008, 2023, "Sport", 2],
    ["Q3", 2015, CURRENT, "Crossover"],
    ["Q5", 2009, CURRENT, "Crossover", 1],
    ["Q7", 2007, CURRENT, "SUV", 1],
    ["Q8", 2019, CURRENT, "Coupe SUV"],
    ["e-tron GT", 2022, CURRENT, "Sedan", 1],
  ],
  Bentley: [
    ["Continental GT", 2004, CURRENT, "Coupe", 1],
    ["Flying Spur", 2006, CURRENT, "Sedan"],
    ["Bentayga", 2016, CURRENT, "SUV", 1],
  ],
  BMW: [
    ["2 Series", 2014, CURRENT, "Coupe", 1],
    ["3 Series", 1990, CURRENT, "Sedan", 2],
    ["4 Series", 2014, CURRENT, "Coupe", 1],
    ["5 Series", 1990, CURRENT, "Sedan", 1],
    ["7 Series", 1990, CURRENT, "Sedan", 1],
    ["8 Series", 2019, CURRENT, "Coupe"],
    ["M2", 2016, CURRENT, "Coupe", 2],
    ["M3", 1995, CURRENT, "Sedan", 2],
    ["M4", 2015, CURRENT, "Coupe", 2],
    ["M5", 2000, CURRENT, "Sedan", 2],
    ["Z4", 2003, CURRENT, "Roadster", 1],
    ["i4", 2022, CURRENT, "Sedan", 1],
    ["i8", 2014, 2020, "Sport"],
    ["iX", 2022, CURRENT, "SUV"],
    ["X1", 2013, CURRENT, "Crossover"],
    ["X3", 2004, CURRENT, "Crossover", 1],
    ["X4", 2015, CURRENT, "Coupe SUV"],
    ["X5", 2000, CURRENT, "SUV", 2],
    ["X6", 2008, CURRENT, "Coupe SUV", 1],
    ["X7", 2019, CURRENT, "SUV", 1],
  ],
  Bugatti: [
    ["Veyron", 2006, 2015, "Hyper"],
    ["Chiron", 2017, 2024, "Hyper", 1],
  ],
  Buick: [
    ["Encore", 2013, 2022, "Crossover"],
    ["Envision", 2016, CURRENT, "Crossover"],
    ["Enclave", 2008, CURRENT, "SUV"],
  ],
  Cadillac: [
    ["ATS", 2013, 2019, "Sedan"],
    ["CTS", 2003, 2019, "Sedan"],
    ["CT4", 2020, CURRENT, "Sedan"],
    ["CT5", 2020, CURRENT, "Sedan", 1],
    ["XT4", 2019, CURRENT, "Crossover"],
    ["XT5", 2017, CURRENT, "Crossover"],
    ["XT6", 2020, CURRENT, "SUV"],
    ["Lyriq", 2023, CURRENT, "Crossover"],
    ["Escalade", 1999, CURRENT, "SUV", 2],
  ],
  Chevrolet: [
    ["Spark", 2013, 2022, "Micro"],
    ["Bolt EV", 2017, 2023, "Hatchback"],
    ["Cruze", 2011, 2019, "Sedan"],
    ["Malibu", 1997, 2025, "Sedan", 1],
    ["Impala", 1994, 2020, "Sedan", 1],
    ["Camaro", 1990, 2024, "Muscle", 2],
    ["Corvette", 1990, CURRENT, "Sport", 2, ["Vette"]],
    ["Trax", 2015, CURRENT, "Crossover"],
    ["Trailblazer", 2021, CURRENT, "Crossover"],
    ["Equinox", 2005, CURRENT, "Crossover", 2],
    ["Blazer", 2019, CURRENT, "Crossover"],
    ["Traverse", 2009, CURRENT, "SUV", 1],
    ["Tahoe", 1995, CURRENT, "SUV", 2],
    ["Suburban", 1990, CURRENT, "SUV", 1],
    ["Colorado", 2004, CURRENT, "Pick-Up", 1],
    ["Silverado 1500", 1999, CURRENT, "Pick-Up", 3, ["Silverado"]],
    ["Silverado 2500HD", 2001, CURRENT, "Pick-Up", 1],
    ["Express", 1996, CURRENT, "Van"],
  ],
  Chrysler: [
    ["300", 2005, 2023, "Sedan", 1],
    ["Pacifica", 2017, CURRENT, "MPV", 2],
    ["Town & Country", 1990, 2016, "MPV"],
    ["Voyager", 2020, 2023, "MPV"],
  ],
  Dodge: [
    ["Challenger", 2008, 2023, "Muscle", 2],
    ["Charger", 2006, CURRENT, "Muscle", 2],
    ["Durango", 1998, CURRENT, "SUV", 1],
    ["Grand Caravan", 1990, 2020, "MPV", 1],
    ["Hornet", 2023, CURRENT, "Crossover"],
    ["Viper", 1992, 2017, "Sport", 1],
  ],
  Ferrari: [
    ["488 GTB", 2016, 2019, "Sport", 1],
    ["F8 Tributo", 2020, 2023, "Sport", 1],
    ["Roma", 2021, CURRENT, "Sport"],
    ["296 GTB", 2022, CURRENT, "Sport", 1],
    ["SF90 Stradale", 2021, CURRENT, "Hyper"],
    ["Purosangue", 2023, CURRENT, "SUV"],
  ],
  Fiat: [
    ["500", 2012, 2019, "Micro"],
    ["500X", 2016, 2023, "Crossover"],
  ],
  Ford: [
    ["Fiesta", 2011, 2019, "Hatchback"],
    ["Focus", 2000, 2018, "Hatchback", 1],
    ["Fusion", 2006, 2020, "Sedan", 1],
    ["Taurus", 1990, 2019, "Sedan"],
    ["Mustang", 1990, CURRENT, "Coupe", 3],
    ["Mustang Mach-E", 2021, CURRENT, "Crossover", 2],
    ["GT", 2017, 2022, "Sport"],
    ["EcoSport", 2018, 2022, "Crossover"],
    ["Escape", 2001, CURRENT, "Crossover", 2],
    ["Bronco Sport", 2021, CURRENT, "Crossover", 1],
    ["Bronco", 2021, CURRENT, "Off-Roader", 2],
    ["Edge", 2007, 2024, "Crossover", 1],
    ["Explorer", 1991, CURRENT, "SUV", 2],
    ["Expedition", 1997, CURRENT, "SUV", 1],
    ["Maverick", 2022, CURRENT, "Pick-Up", 2],
    ["Ranger", 2019, CURRENT, "Pick-Up", 1],
    ["F-150", 1990, CURRENT, "Pick-Up", 3],
    ["F-150 Lightning", 2022, CURRENT, "Pick-Up", 2],
    ["F-250 Super Duty", 1999, CURRENT, "Pick-Up", 1, ["F-250"]],
    ["F-350 Super Duty", 1999, CURRENT, "Pick-Up", 1, ["F-350"]],
    ["Transit", 2015, CURRENT, "Van", 2],
    ["Transit Connect", 2010, 2023, "Van"],
    ["E-Series", 1990, 2014, "Van", 0, ["Econoline"]],
  ],
  Genesis: [
    ["G70", 2019, CURRENT, "Sedan", 1],
    ["G80", 2017, CURRENT, "Sedan"],
    ["G90", 2017, CURRENT, "Sedan"],
    ["GV70", 2022, CURRENT, "Crossover", 1],
    ["GV80", 2021, CURRENT, "SUV", 1],
  ],
  GMC: [
    ["Terrain", 2010, CURRENT, "Crossover"],
    ["Acadia", 2007, CURRENT, "SUV"],
    ["Yukon", 1992, CURRENT, "SUV", 2],
    ["Canyon", 2004, CURRENT, "Pick-Up"],
    ["Sierra 1500", 1999, CURRENT, "Pick-Up", 2, ["Sierra"]],
    ["Sierra 2500HD", 2001, CURRENT, "Pick-Up", 1],
    ["Hummer EV", 2022, CURRENT, "Pick-Up", 1],
    ["Savana", 1996, CURRENT, "Van"],
  ],
  Honda: [
    ["Fit", 2007, 2020, "Hatchback"],
    ["Civic", 1990, CURRENT, "Sedan", 3],
    ["Civic Hatchback", 2017, CURRENT, "Hatchback", 2],
    ["Civic Type R", 2017, CURRENT, "Hatchback", 2],
    ["Accord", 1990, CURRENT, "Sedan", 3],
    ["Insight", 2010, 2022, "Sedan"],
    ["HR-V", 2016, CURRENT, "Crossover", 1],
    ["CR-V", 1997, CURRENT, "Crossover", 3],
    ["Passport", 2019, CURRENT, "SUV"],
    ["Pilot", 2003, CURRENT, "SUV", 2],
    ["Ridgeline", 2006, CURRENT, "Pick-Up", 1],
    ["Odyssey", 1995, CURRENT, "MPV", 2],
    ["S2000", 2000, 2009, "Roadster", 1],
    ["Prologue", 2024, CURRENT, "Crossover"],
  ],
  Hyundai: [
    ["Accent", 1995, 2022, "Sedan"],
    ["Elantra", 1992, CURRENT, "Sedan", 2],
    ["Sonata", 1990, CURRENT, "Sedan", 2],
    ["Veloster", 2012, 2022, "Hatchback", 1],
    ["Venue", 2020, CURRENT, "Crossover"],
    ["Kona", 2018, CURRENT, "Crossover", 1],
    ["Tucson", 2005, CURRENT, "Crossover", 2],
    ["Santa Fe", 2001, CURRENT, "SUV", 1],
    ["Palisade", 2020, CURRENT, "SUV", 2],
    ["Santa Cruz", 2022, CURRENT, "Pick-Up"],
    ["Ioniq 5", 2022, CURRENT, "Crossover", 2],
    ["Ioniq 6", 2023, CURRENT, "Sedan", 1],
  ],
  Infiniti: [
    ["G35", 2003, 2008, "Sedan", 1],
    ["G37", 2008, 2013, "Coupe", 1],
    ["Q50", 2014, CURRENT, "Sedan", 1],
    ["Q60", 2017, 2022, "Coupe", 1],
    ["QX50", 2019, CURRENT, "Crossover"],
    ["QX60", 2013, CURRENT, "SUV"],
    ["QX80", 2011, CURRENT, "SUV"],
  ],
  Jaguar: [
    ["XE", 2017, 2020, "Sedan"],
    ["XF", 2009, 2024, "Sedan"],
    ["F-Type", 2014, 2024, "Sport", 1],
    ["E-Pace", 2018, 2024, "Crossover"],
    ["F-Pace", 2017, CURRENT, "Crossover"],
    ["I-Pace", 2019, 2024, "Crossover"],
  ],
  Jeep: [
    ["Wrangler", 1990, CURRENT, "Off-Roader", 3],
    ["Gladiator", 2020, CURRENT, "Pick-Up", 1],
    ["Cherokee", 1990, 2023, "Crossover", 1],
    ["Grand Cherokee", 1993, CURRENT, "SUV", 3],
    ["Compass", 2007, CURRENT, "Crossover", 1],
    ["Renegade", 2015, 2023, "Crossover"],
    ["Patriot", 2007, 2017, "Crossover"],
    ["Wagoneer", 2022, CURRENT, "SUV"],
    ["Grand Wagoneer", 2022, CURRENT, "SUV"],
  ],
  Kia: [
    ["Rio", 2001, 2023, "Sedan"],
    ["Forte", 2010, 2024, "Sedan", 1],
    ["K4", 2025, CURRENT, "Sedan"],
    ["K5", 2021, CURRENT, "Sedan", 1],
    ["Optima", 2001, 2020, "Sedan", 1],
    ["Stinger", 2018, 2023, "Sedan", 1],
    ["Soul", 2010, CURRENT, "Hatchback", 1],
    ["Seltos", 2021, CURRENT, "Crossover"],
    ["Niro", 2017, CURRENT, "Crossover"],
    ["Sportage", 1995, CURRENT, "Crossover", 2],
    ["Sorento", 2003, CURRENT, "SUV", 1],
    ["Telluride", 2020, CURRENT, "SUV", 2],
    ["Carnival", 2022, CURRENT, "MPV", 1],
    ["Sedona", 2002, 2021, "MPV"],
    ["EV6", 2022, CURRENT, "Crossover", 1],
    ["EV9", 2024, CURRENT, "SUV"],
  ],
  Lamborghini: [
    ["Gallardo", 2004, 2014, "Sport", 1],
    ["Huracán", 2015, CURRENT, "Sport", 2, ["Huracan"]],
    ["Aventador", 2012, 2022, "Sport", 2],
    ["Revuelto", 2024, CURRENT, "Sport"],
    ["Urus", 2019, CURRENT, "Coupe SUV", 2],
  ],
  "Land Rover": [
    ["Defender", 2020, CURRENT, "Off-Roader", 2],
    ["Discovery", 1994, CURRENT, "SUV"],
    ["Discovery Sport", 2015, CURRENT, "Crossover"],
    ["Range Rover", 1990, CURRENT, "SUV", 2],
    ["Range Rover Sport", 2006, CURRENT, "SUV", 2],
    ["Range Rover Velar", 2018, CURRENT, "Crossover"],
    ["Range Rover Evoque", 2012, CURRENT, "Crossover"],
  ],
  Lexus: [
    ["IS", 2001, CURRENT, "Sedan", 1],
    ["ES", 1990, CURRENT, "Sedan", 2],
    ["GS", 1993, 2020, "Sedan"],
    ["LS", 1990, CURRENT, "Sedan", 1],
    ["RC", 2015, CURRENT, "Coupe", 1],
    ["LC", 2018, CURRENT, "Coupe", 1],
    ["UX", 2019, CURRENT, "Crossover"],
    ["NX", 2015, CURRENT, "Crossover", 1],
    ["RX", 1999, CURRENT, "SUV", 2],
    ["GX", 2003, CURRENT, "SUV", 1],
    ["LX", 1996, CURRENT, "SUV"],
    ["TX", 2024, CURRENT, "SUV"],
  ],
  Lincoln: [
    ["Town Car", 1990, 2011, "Limousine"],
    ["MKZ", 2007, 2020, "Sedan"],
    ["Continental", 2017, 2020, "Sedan"],
    ["Corsair", 2020, CURRENT, "Crossover"],
    ["Nautilus", 2019, CURRENT, "Crossover"],
    ["Aviator", 2020, CURRENT, "SUV"],
    ["Navigator", 1998, CURRENT, "SUV", 1],
  ],
  Lucid: [
    ["Air", 2022, CURRENT, "Sedan", 1],
    ["Gravity", 2025, CURRENT, "SUV"],
  ],
  Maserati: [
    ["Ghibli", 2014, 2024, "Sedan"],
    ["Quattroporte", 2005, 2024, "Sedan"],
    ["GranTurismo", 2008, CURRENT, "Coupe"],
    ["MC20", 2022, CURRENT, "Sport"],
    ["Levante", 2017, 2024, "SUV"],
    ["Grecale", 2023, CURRENT, "Crossover"],
  ],
  Mazda: [
    ["Mazda3", 2004, CURRENT, "Sedan", 2],
    ["Mazda6", 2003, 2021, "Sedan", 1],
    ["MX-5 Miata", 1990, CURRENT, "Cabriolet", 2, ["Miata", "MX5"]],
    ["RX-7", 1990, 1995, "Sport", 1],
    ["RX-8", 2004, 2011, "Sport", 1],
    ["CX-30", 2020, CURRENT, "Crossover", 1],
    ["CX-5", 2013, CURRENT, "Crossover", 2],
    ["CX-50", 2023, CURRENT, "Crossover", 1],
    ["CX-9", 2007, 2023, "SUV"],
    ["CX-90", 2024, CURRENT, "SUV"],
  ],
  McLaren: [
    ["570S", 2016, 2021, "Sport", 1],
    ["720S", 2018, 2023, "Sport", 1],
    ["765LT", 2021, 2023, "Sport"],
    ["Artura", 2023, CURRENT, "Sport"],
  ],
  "Mercedes-Benz": [
    ["A-Class", 2019, 2022, "Sedan"],
    ["C-Class", 1994, CURRENT, "Sedan", 2],
    ["CLA", 2014, CURRENT, "Sedan", 1],
    ["E-Class", 1994, CURRENT, "Sedan", 2],
    ["S-Class", 1992, CURRENT, "Sedan", 2],
    ["CLS", 2006, 2023, "Sedan"],
    ["SL", 1990, CURRENT, "Roadster"],
    ["AMG GT", 2016, CURRENT, "Sport", 1],
    ["EQS", 2022, CURRENT, "Sedan"],
    ["EQE", 2023, CURRENT, "Sedan"],
    ["GLA", 2015, CURRENT, "Crossover"],
    ["GLB", 2020, CURRENT, "Crossover"],
    ["GLC", 2016, CURRENT, "Crossover", 2],
    ["GLE", 2016, CURRENT, "SUV", 2, ["ML"]],
    ["GLS", 2017, CURRENT, "SUV", 1],
    ["G-Class", 2002, CURRENT, "Off-Roader", 2, ["G-Wagon", "G Wagen"]],
    ["Sprinter", 2002, CURRENT, "Van", 2],
    ["Metris", 2016, 2023, "Van"],
  ],
  Mini: [
    ["Cooper", 2002, CURRENT, "Hatchback", 2],
    ["Cooper Convertible", 2005, CURRENT, "Cabriolet"],
    ["Clubman", 2008, 2024, "Hatchback"],
    ["Countryman", 2011, CURRENT, "Crossover"],
  ],
  Mitsubishi: [
    ["Mirage", 2014, 2025, "Hatchback"],
    ["Lancer", 2002, 2017, "Sedan", 1],
    ["Lancer Evolution", 2003, 2015, "Sedan", 2, ["Evo"]],
    ["Eclipse", 1990, 2012, "Coupe", 1],
    ["Eclipse Cross", 2018, CURRENT, "Crossover"],
    ["Outlander", 2003, CURRENT, "SUV", 1],
  ],
  Nissan: [
    ["Versa", 2007, CURRENT, "Sedan"],
    ["Sentra", 1990, CURRENT, "Sedan", 2],
    ["Altima", 1993, CURRENT, "Sedan", 2],
    ["Maxima", 1990, 2023, "Sedan", 1],
    ["240SX", 1990, 1998, "Coupe", 1],
    ["350Z", 2003, 2009, "Sport", 1],
    ["370Z", 2009, 2020, "Sport", 1],
    ["Z", 2023, CURRENT, "Sport", 1],
    ["GT-R", 2009, 2024, "Sport", 2, ["GTR"]],
    ["Leaf", 2011, CURRENT, "Hatchback", 1],
    ["Kicks", 2018, CURRENT, "Crossover"],
    ["Rogue", 2008, CURRENT, "Crossover", 2],
    ["Murano", 2003, CURRENT, "Crossover", 1],
    ["Ariya", 2023, CURRENT, "Crossover"],
    ["Pathfinder", 1990, CURRENT, "SUV", 1],
    ["Armada", 2004, CURRENT, "SUV"],
    ["Frontier", 1998, CURRENT, "Pick-Up", 1],
    ["Titan", 2004, 2024, "Pick-Up"],
    ["NV200", 2013, 2021, "Van"],
  ],
  Polestar: [
    ["Polestar 2", 2021, CURRENT, "Sedan", 1],
    ["Polestar 3", 2024, CURRENT, "SUV"],
  ],
  Pontiac: [
    ["Firebird", 1990, 2002, "Muscle", 1],
    ["GTO", 2004, 2006, "Muscle"],
    ["G8", 2008, 2009, "Sedan"],
  ],
  Porsche: [
    ["911", 1990, CURRENT, "Sport", 3],
    ["Cayman", 2006, 2016, "Sport", 1],
    ["718 Cayman", 2017, CURRENT, "Sport", 1],
    ["Boxster", 1997, 2016, "Roadster", 1],
    ["718 Boxster", 2017, CURRENT, "Roadster", 1],
    ["Panamera", 2010, CURRENT, "Sedan", 1],
    ["Panamera Sport Turismo", 2018, 2024, "Shooting Brake"],
    ["Taycan", 2020, CURRENT, "Sedan", 2],
    ["Macan", 2015, CURRENT, "Crossover", 2],
    ["Cayenne", 2003, CURRENT, "SUV", 2],
    ["918 Spyder", 2014, 2015, "Hyper"],
    ["Carrera GT", 2004, 2007, "Hyper"],
  ],
  Ram: [
    ["1500", 1994, CURRENT, "Pick-Up", 3, ["Ram 1500", "Dodge Ram"]],
    ["2500", 1994, CURRENT, "Pick-Up", 1],
    ["3500", 1994, CURRENT, "Pick-Up", 1],
    ["ProMaster", 2014, CURRENT, "Van", 1],
    ["ProMaster City", 2015, 2022, "Van"],
  ],
  Rivian: [
    ["R1T", 2022, CURRENT, "Pick-Up", 2],
    ["R1S", 2022, CURRENT, "SUV", 2],
  ],
  "Rolls-Royce": [
    ["Phantom", 2004, CURRENT, "Limousine", 1],
    ["Ghost", 2010, CURRENT, "Sedan", 1],
    ["Wraith", 2014, 2021, "Coupe"],
    ["Spectre", 2024, CURRENT, "Coupe"],
    ["Cullinan", 2019, CURRENT, "SUV", 1],
  ],
  Scion: [
    ["tC", 2005, 2016, "Coupe"],
    ["FR-S", 2013, 2016, "Coupe", 1],
    ["xB", 2004, 2015, "Hatchback"],
  ],
  Smart: [["Fortwo", 2008, 2019, "Micro"]],
  Subaru: [
    ["Impreza", 1993, CURRENT, "Hatchback", 1],
    ["WRX", 2002, CURRENT, "Sedan", 2],
    ["WRX STI", 2004, 2021, "Sedan", 2, ["STI"]],
    ["BRZ", 2013, CURRENT, "Coupe", 2],
    ["Legacy", 1990, 2025, "Sedan"],
    ["Outback", 1995, CURRENT, "Wagon/Estate", 2],
    ["Forester", 1998, CURRENT, "Crossover", 2],
    ["Crosstrek", 2013, CURRENT, "Crossover", 2],
    ["Ascent", 2019, CURRENT, "SUV"],
    ["Solterra", 2023, CURRENT, "Crossover"],
  ],
  Tesla: [
    ["Model S", 2012, CURRENT, "Sedan", 2],
    ["Model 3", 2017, CURRENT, "Sedan", 3],
    ["Model X", 2016, CURRENT, "SUV", 2],
    ["Model Y", 2020, CURRENT, "Crossover", 3],
    ["Cybertruck", 2024, CURRENT, "Pick-Up", 3],
    ["Roadster", 2008, 2012, "Roadster", 1],
  ],
  Toyota: [
    ["Corolla", 1990, CURRENT, "Sedan", 3],
    ["Corolla Hatchback", 2019, CURRENT, "Hatchback", 1],
    ["Camry", 1990, CURRENT, "Sedan", 3],
    ["Avalon", 1995, 2022, "Sedan"],
    ["Prius", 2001, CURRENT, "Hatchback", 2],
    ["Crown", 2023, CURRENT, "Sedan"],
    ["Celica", 1990, 2005, "Coupe", 1],
    ["MR2", 1991, 2005, "Sport", 1],
    ["Supra", 1993, 1998, "Sport", 2, ["Mk4 Supra"]],
    ["GR Supra", 2020, CURRENT, "Sport", 2],
    ["86", 2017, 2021, "Coupe", 1, ["GT86"]],
    ["GR86", 2022, CURRENT, "Coupe", 2],
    ["GR Corolla", 2023, CURRENT, "Hatchback", 2],
    ["C-HR", 2018, 2022, "Crossover"],
    ["Corolla Cross", 2022, CURRENT, "Crossover", 1],
    ["RAV4", 1996, CURRENT, "Crossover", 3],
    ["Venza", 2009, 2024, "Crossover"],
    ["Highlander", 2001, CURRENT, "SUV", 2],
    ["Grand Highlander", 2024, CURRENT, "SUV", 1],
    ["4Runner", 1990, CURRENT, "SUV", 2],
    ["Sequoia", 2001, CURRENT, "SUV"],
    ["Land Cruiser", 1990, CURRENT, "Off-Roader", 1],
    ["FJ Cruiser", 2007, 2014, "Off-Roader", 1],
    ["Tacoma", 1995, CURRENT, "Pick-Up", 3],
    ["Tundra", 2000, CURRENT, "Pick-Up", 2],
    ["Sienna", 1998, CURRENT, "MPV", 2],
    ["bZ4X", 2023, CURRENT, "Crossover"],
  ],
  Volkswagen: [
    ["Golf", 1990, 2021, "Hatchback", 1],
    ["Golf GTI", 1990, CURRENT, "Hatchback", 2, ["GTI"]],
    ["Golf R", 2012, CURRENT, "Hatchback", 1],
    ["Jetta", 1990, CURRENT, "Sedan", 2],
    ["Passat", 1990, 2022, "Sedan", 1],
    ["Beetle", 1998, 2019, "Hatchback", 1],
    ["Arteon", 2019, 2024, "Sedan"],
    ["Taos", 2022, CURRENT, "Crossover"],
    ["Tiguan", 2009, CURRENT, "Crossover", 2],
    ["Atlas", 2018, CURRENT, "SUV", 1],
    ["ID.4", 2021, CURRENT, "Crossover", 1],
    ["ID. Buzz", 2024, CURRENT, "Van", 1],
  ],
  Volvo: [
    ["S60", 2001, CURRENT, "Sedan"],
    ["S90", 2017, CURRENT, "Sedan"],
    ["V60", 2015, CURRENT, "Wagon/Estate"],
    ["V90", 2017, 2021, "Wagon/Estate"],
    ["C40", 2022, 2024, "Crossover"],
    ["XC40", 2019, CURRENT, "Crossover", 1],
    ["XC60", 2010, CURRENT, "Crossover", 1],
    ["XC90", 2003, CURRENT, "SUV", 1],
  ],
};

const pricingRows = JSON.parse(readFileSync(PRICING_FILE, "utf8"));
const validTypes = new Set(pricingRows.map((row) => row.vehicleType));

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const vehicles = [];
const seenIds = new Set();

for (const [make, models] of Object.entries(SEED)) {
  for (const [model, yearStart, yearEnd, type, popularity = 0, aliases] of models) {
    if (!validTypes.has(type)) {
      throw new Error(`${make} ${model}: unknown vehicle type "${type}"`);
    }
    if (yearStart > yearEnd) {
      throw new Error(`${make} ${model}: yearStart ${yearStart} > yearEnd ${yearEnd}`);
    }
    const id = slugify(`${make} ${model}`);
    if (seenIds.has(id)) throw new Error(`Duplicate vehicle id: ${id}`);
    seenIds.add(id);
    vehicles.push({
      id,
      make,
      model,
      yearStart,
      yearEnd,
      type,
      popularity,
      ...(aliases ? { aliases } : {}),
    });
  }
}

vehicles.sort((a, b) => a.make.localeCompare(b.make) || a.model.localeCompare(b.model));

const payload = {
  source: "seed",
  generatedAt: new Date().toISOString().slice(0, 10),
  count: vehicles.length,
  vehicles,
};

writeFileSync(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`);
console.log(`Wrote ${vehicles.length} vehicles across ${Object.keys(SEED).length} makes to ${OUT_FILE}`);
