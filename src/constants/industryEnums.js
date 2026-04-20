// Industry Types
export const Industry = {
  COLD_WAREHOUSING: "COLD_WAREHOUSING",
  PALLET_SERVICES: "PALLET_SERVICES",
  PORTABLE_COLD_CONTAINER: "PORTABLE_COLD_CONTAINER",
  COMMERCIAL_GENERATORS: "COMMERCIAL_GENERATORS",
  COLD_TRUCK_RENTALS: "COLD_TRUCK_RENTALS",
};

export const IndustryLabels = {
  [Industry.COLD_WAREHOUSING]: "Cold Warehousing",
  [Industry.PALLET_SERVICES]: "Pallet Services",
  [Industry.PORTABLE_COLD_CONTAINER]: "Portable Cold Containers",
  [Industry.COMMERCIAL_GENERATORS]: "Commercial Generators",
  [Industry.COLD_TRUCK_RENTALS]: "Cold Truck Rentals",
};

// Cold Warehousing - BACKEND ENUM NAMES
export const ColdWarehouseTemperatureZone = {
  BLAST_FREEZER: "BLAST_FREEZER",
  FREEZER: "FREEZER",
  COOLER: "COOLER",
  AMBIENT: "AMBIENT",
};

export const ColdWarehouseTemperatureZoneLabels = {
  BLAST_FREEZER: "Blast Freezer",
  FREEZER: "Freezer",
  COOLER: "Cooler",
  AMBIENT: "Ambient",
};

export const StoredProduct = {
  FROZEN_JUICES: "FROZEN_JUICES",
  FROZEN_MEAT: "FROZEN_MEAT",
  PERISHABLES: "PERISHABLES",
  ICE_CREAM: "ICE_CREAM",
  ICE_WATER: "ICE_WATER",
  CHEMICALS: "CHEMICALS",
  BOTANICALS: "BOTANICALS",
  TEXTILES_COSMETICS: "TEXTILES_COSMETICS",
  MEDICINE_BIOTECH_BLOOD: "MEDICINE_BIOTECH_BLOOD",
  INDUSTRIALS: "INDUSTRIALS",
  CANNABIS: "CANNABIS",
  CRAFTS: "CRAFTS",
  PHARMA: "PHARMA",
  ANIMAL_PRODUCTS: "ANIMAL_PRODUCTS",
  OTHER: "OTHER",
};

export const StoredProductLabels = {
  FROZEN_JUICES: "Frozen Juices",
  FROZEN_MEAT: "Frozen Meat",
  PERISHABLES: "Perishables",
  ICE_CREAM: "Ice Cream",
  ICE_WATER: "Ice/Water",
  CHEMICALS: "Chemicals",
  BOTANICALS: "Botanicals",
  TEXTILES_COSMETICS: "Textiles/Cosmetics",
  MEDICINE_BIOTECH_BLOOD: "Medicine/Biotech/Blood",
  INDUSTRIALS: "Industrials",
  CANNABIS: "Cannabis",
  CRAFTS: "Crafts",
  PHARMA: "Pharma",
  ANIMAL_PRODUCTS: "Animal Products",
  OTHER: "Other",
};

export const RegulatoryOrg = {
  FDA: "FDA",
  GSA: "GSA",
  USDA: "USDA",
  OSHA: "OSHA",
  PCQI: "PCQI",
  SQF: "SQF",
  OTHER: "OTHER",
};

export const RegulatoryOrgLabels = {
  FDA: "FDA",
  GSA: "GSA",
  USDA: "USDA",
  OSHA: "OSHA",
  PCQI: "PCQI",
  SQF: "SQF",
  OTHER: "Other",
};

export const MaxPalletHeight = {
  NO: "No",
  YES: "Yes",
  DEPENDS: "Depends",
};

export const Frequency = {
  ONE_TO_FIVE: "1-5",
  SIX_TO_TEN: "6-10",
  TEN_PLUS: "10+",
};

// Pallet Services - BACKEND ENUM NAMES
export const PalletService = {
  LPN_TRACKING: "LPN_TRACKING",
  PALLET_SELECTION: "PALLET_SELECTION",
  CROSS_DOCKING: "CROSS_DOCKING",
  TRANSLOADING: "TRANSLOADING",
  SHORT_TERM_STORAGE: "SHORT_TERM_STORAGE",
  REPACKING: "REPACKING",
  LABELING: "LABELING",
  PALLET_ASSEMBLY: "PALLET_ASSEMBLY",
  OVERNIGHT_EMERGENCY_SHIPPING: "OVERNIGHT_EMERGENCY_SHIPPING",
  CASE_PICKING: "CASE_PICKING",
  EMERGENCY_PALLET_SERVICES: "EMERGENCY_PALLET_SERVICES",
  OTHER: "OTHER",
};

export const PalletServiceLabels = {
  LPN_TRACKING: "LPN Tracking",
  PALLET_SELECTION: "Pallet Selection",
  CROSS_DOCKING: "Cross Docking",
  TRANSLOADING: "Transloading",
  SHORT_TERM_STORAGE: "Short-Term Storage",
  REPACKING: "Repacking",
  LABELING: "Labeling",
  PALLET_ASSEMBLY: "Pallet Assembly",
  OVERNIGHT_EMERGENCY_SHIPPING: "Overnight Emergency Shipping",
  CASE_PICKING: "Case Picking",
  EMERGENCY_PALLET_SERVICES: "Emergency Pallet Services (<24hrs)",
  OTHER: "Other",
};

// Portable Cold Containers - BACKEND ENUM NAMES
export const ContainerType = {
  SEMI_PORTABLE: "SEMI_PORTABLE",
  TRAILERS: "TRAILERS",
  PALLET_DOOR: "PALLET_DOOR",
  OTHER: "OTHER",
};

export const ContainerTypeLabels = {
  SEMI_PORTABLE: "Semi-Portable",
  TRAILERS: "Trailers",
  PALLET_DOOR: "Pallet Door",
  OTHER: "Other",
};

export const ColdContainerTemperatureZone = {
  FREEZER: "FREEZER",
  REFRIGERATED: "REFRIGERATED",
  FREEZER_REFRIGERATED: "FREEZER_REFRIGERATED",
  OTHER: "OTHER",
};

export const ColdContainerTemperatureZoneLabels = {
  FREEZER: "Freezer",
  REFRIGERATED: "Refrigerated",
  FREEZER_REFRIGERATED: "Freezer/Refrigerated",
  OTHER: "Other",
};

export const ColdContainerServicesOffered = {
  DROP_OFF: "DROP_OFF",
  PICK_UP: "PICK_UP",
  REPAIR: "REPAIR",
  ELECTRICAL_HOOKUP: "ELECTRICAL_HOOKUP",
  ELECTRICAL_UNINSTALL: "ELECTRICAL_UNINSTALL",
  OTHER: "OTHER",
};

export const ColdContainerServicesOfferedLabels = {
  DROP_OFF: "Drop-off",
  PICK_UP: "Pick-up",
  REPAIR: "Repair",
  ELECTRICAL_HOOKUP: "Electrical Hookup",
  ELECTRICAL_UNINSTALL: "Electrical Uninstall",
  OTHER: "Other",
};

// Commercial Generators - BACKEND ENUM NAMES
export const GeneratorType = {
  COMMERCIAL: "COMMERCIAL",
  INDUSTRIAL: "INDUSTRIAL",
  PERSONAL: "PERSONAL",
};

export const GeneratorTypeLabels = {
  COMMERCIAL: "Commercial",
  INDUSTRIAL: "Industrial",
  PERSONAL: "Personal",
};

export const GeneratorFuel = {
  DIESEL: "DIESEL",
  GAS: "GAS",
  ELECTRIC: "ELECTRIC",
};

export const GeneratorFuelLabels = {
  DIESEL: "Diesel",
  GAS: "Gas",
  ELECTRIC: "Electric",
};

// Cold Truck Rentals - BACKEND ENUM NAMES
export const TruckType = {
  BOX_TRUCK: "BOX_TRUCK",
  TRAILERS: "TRAILERS",
  NON_CDL: "NON_CDL",
  CDL: "CDL",
};

export const TruckTypeLabels = {
  BOX_TRUCK: "Box Truck",
  TRAILERS: "Trailers",
  NON_CDL: "Non-CDL",
  CDL: "CDL",
};

export const ColdTruckTemperatureZone = {
  FREEZER: "FREEZER",
  REFRIGERATED: "REFRIGERATED",
  OTHER: "OTHER",
};

export const ColdTruckTemperatureZoneLabels = {
  FREEZER: "Freezer",
  REFRIGERATED: "Refrigerated",
  OTHER: "Other",
};

export const ColdTruckServicesOffered = {
  DROP_OFF: "DROP_OFF",
  PICK_UP: "PICK_UP",
  REPAIR: "REPAIR",
  ROAD_SIDE_ASSISTANCE: "ROAD_SIDE_ASSISTANCE",
  OTHER: "OTHER",
};

export const ColdTruckServicesOfferedLabels = {
  DROP_OFF: "Drop-off",
  PICK_UP: "Pick-up",
  REPAIR: "Repair",
  ROAD_SIDE_ASSISTANCE: "Roadside Assistance",
  OTHER: "Other",
};

// Common
export const YesNo = { YES: "Yes", NO: "No" };
export const CompanySize = { SMALL: "1-50", MEDIUM: "51-100", LARGE: "101+" };

