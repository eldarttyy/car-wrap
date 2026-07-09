/**
 * One stock photo + body-panel mask per vehicle body style, mirroring the
 * baseImage assignments in data/seed-products.json. Multiple makes/models
 * share a photo when they're the same body style (e.g. Tesla Model 3 and BMW
 * 3 Series are both sedans, so both use car.jpg/car-mask.svg) — switching
 * between them swaps the mask target instantly with no new photography.
 */
export interface VehiclePhoto {
  photo: string;
  mask: string;
}

const BODY_STYLE_PHOTOS = {
  car: { photo: "/images/vehicles/car.jpg", mask: "/images/vehicles/car-mask.svg" },
  suv: { photo: "/images/vehicles/suv.jpg", mask: "/images/vehicles/suv-mask.svg" },
  truck: { photo: "/images/vehicles/truck.jpg", mask: "/images/vehicles/truck-mask.svg" },
  van: { photo: "/images/vehicles/van.jpg", mask: "/images/vehicles/van-mask.svg" },
  motorcycle: { photo: "/images/vehicles/motorcycle.jpg", mask: "/images/vehicles/motorcycle-mask.svg" },
  boat: { photo: "/images/vehicles/boat.jpg", mask: "/images/vehicles/boat-mask.svg" },
} as const satisfies Record<string, VehiclePhoto>;

type BodyStyle = keyof typeof BODY_STYLE_PHOTOS;

const MODEL_BODY_STYLE: Record<string, BodyStyle> = {
  "Tesla|Model 3": "car",
  "Tesla|Model Y": "suv",
  "Ford|F-150": "truck",
  "Ford|Mustang": "car",
  "Ford|Bronco": "suv",
  "Chevrolet|Silverado": "truck",
  "Chevrolet|Camaro": "car",
  "Jeep|Wrangler": "suv",
  "Toyota|Tacoma": "truck",
  "Toyota|4Runner": "suv",
  "Honda|Civic": "car",
  "Honda|Ridgeline": "truck",
  "BMW|3 Series": "car",
  "Mercedes-Benz|Sprinter": "van",
  "Dodge|Challenger": "car",
  "RAM|1500": "truck",
  "Subaru|WRX": "car",
  "Harley-Davidson|Street Glide": "motorcycle",
  "Yamaha|YZF-R1": "motorcycle",
  "Boston Whaler|Outrage 230": "boat",
};

export function getVehiclePhoto(make: string, model: string): VehiclePhoto {
  const bodyStyle = MODEL_BODY_STYLE[`${make}|${model}`] ?? "car";
  return BODY_STYLE_PHOTOS[bodyStyle];
}

export interface StudioColor {
  name: string;
  hex: string;
}

/** Deliberately spans the hardest cases: near-black, near-white, and two saturated hues. */
export const STUDIO_COLOR_PALETTE: StudioColor[] = [
  { name: "Jet Black", hex: "#0a0a0a" },
  { name: "Arctic White", hex: "#f2f2f0" },
  { name: "Gunmetal Gray", hex: "#6b7280" },
  { name: "Racing Red", hex: "#dc2626" },
  { name: "Cobalt Blue", hex: "#1d4ed8" },
  { name: "British Racing Green", hex: "#0f5132" },
  { name: "Sunset Orange", hex: "#ea580c" },
  { name: "Champagne Silver", hex: "#c9c4ba" },
];
