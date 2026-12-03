import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from './src/config/db.js';
import { COMPANY_NAME, TAPE_CATEGORIES } from './src/constants/inventory.js';
import Enquiry from './src/models/Enquiry.js';
import Product from './src/models/Product.js';
import Roll from './src/models/Roll.js';
import Transaction from './src/models/Transaction.js';
import Vendor from './src/models/Vendor.js';

function randomPastTimestamp(daysBack = 30) {
  const dayOffset = Math.floor(Math.random() * daysBack);
  const hour = Math.floor(Math.random() * 24);
  const minute = Math.floor(Math.random() * 60);
  let second = Math.floor(Math.random() * 60);
  if (minute === 50 && second === 8) second = 9;
  const ms =
    dayOffset * 24 * 60 * 60 * 1000 +
    hour * 60 * 60 * 1000 +
    minute * 60 * 1000 +
    second * 1000 +
    Math.floor(Math.random() * 1000);
  return new Date(Date.now() - Math.max(60_000, ms));
}

if (!process.argv.includes('--confirm')) {
  console.error(
    `[${COMPANY_NAME}] Refusing to clear & reseed without --confirm flag.`
  );
  console.error(
    `Usage: node seed.js --confirm`
  );
  process.exit(1);
}

const VENDOR_DATA = [
  {
    name: '3M Automotive Industrial Supply India',
    contactPerson: 'Rajesh Kulkarni',
    email: 'rajesh.kulkarni@3mautosupply.example.com',
    phone: '+91-20-6612-4101',
    gstOrTaxId: '27AAAC3M1011A1Z5',
    address: 'Plot 14, Chakan MIDC Phase II, Pune, Maharashtra 410501',
    suppliedCategories: ['Acrylic Foam', 'VHB Structural', 'NVH Damping'],
  },
  {
    name: 'Tesa Automotive Tapes Pvt Ltd',
    contactPerson: 'Ananya Deshmukh',
    email: 'ananya.d@tesaauto.example.com',
    phone: '+91-44-4801-2202',
    gstOrTaxId: '33AAACT4521B1Z2',
    address: 'SIPCOT Industrial Park, Sriperumbudur, Chennai, Tamil Nadu 602105',
    suppliedCategories: ['Harness Cloth', 'Acrylic Foam', 'Masking'],
  },
  {
    name: 'Nitto Denko Mobility Materials',
    contactPerson: 'Kenji Takahashi',
    email: 'k.takahashi@nittomobility.example.com',
    phone: '+91-124-455-7803',
    gstOrTaxId: '06AAACN8832C1Z9',
    address: 'Sector 8, IMT Manesar, Gurugram, Haryana 122051',
    suppliedCategories: ['NVH Damping', 'Thermal Foil', 'Harness Cloth'],
  },
  {
    name: 'Avery Dennison Performance Tapes',
    contactPerson: 'Vikram Nair',
    email: 'vikram.nair@adperformance.example.com',
    phone: '+91-80-4119-3304',
    gstOrTaxId: '29AAACA9941D1Z8',
    address: 'Bommasandra Industrial Area, Hosur Road, Bengaluru 560099',
    suppliedCategories: ['VHB Structural', 'Acrylic Foam', 'Thermal Foil'],
  },
  {
    name: 'Scapa Automotive Bonding Systems',
    contactPerson: 'Meera Krishnan',
    email: 'meera.k@scapabonding.example.com',
    phone: '+91-44-2745-9905',
    gstOrTaxId: '33AAACS2210E1Z4',
    address: 'Maraimalai Nagar Industrial Estate, Chengalpattu 603209',
    suppliedCategories: ['Harness Cloth', 'Masking', 'NVH Damping'],
  },
  {
    name: 'Lohmann Adhesive Tape Solutions',
    contactPerson: 'Stefan Weber',
    email: 's.weber@lohmannsolutions.example.com',
    phone: '+91-22-6742-1106',
    gstOrTaxId: '27AAACL3345F1Z1',
    address: 'TTC Industrial Area, Mahape, Navi Mumbai 400710',
    suppliedCategories: ['VHB Structural', 'Acrylic Foam'],
  },
  {
    name: 'Berry Global Engineered Tapes',
    contactPerson: 'Siddharth Joshi',
    email: 'siddharth.j@berrytapes.example.com',
    phone: '+91-265-283-4407',
    gstOrTaxId: '24AAACB7721G1Z7',
    address: 'GIDC Savli Industrial Estate, Vadodara, Gujarat 391775',
    suppliedCategories: ['Thermal Foil', 'Masking'],
  },
  {
    name: 'Saint-Gobain Tape Solutions Auto',
    contactPerson: 'Priya Menon',
    email: 'priya.menon@sgauto.example.com',
    phone: '+91-80-6781-5508',
    gstOrTaxId: '29AAACS6620H1Z3',
    address: 'Grindwell Industrial Campus, Devanahalli, Bengaluru 562110',
    suppliedCategories: ['Thermal Foil', 'NVH Damping', 'VHB Structural'],
  },
  {
    name: 'Coroplast Harness & Tape GmbH',
    contactPerson: 'Lukas Schneider',
    email: 'l.schneider@coroplastauto.example.com',
    phone: '+91-20-6790-8809',
    gstOrTaxId: '27AAACC5190J1Z6',
    address: 'Ranjangaon MIDC, Shirur, Pune, Maharashtra 412220',
    suppliedCategories: ['Harness Cloth', 'Thermal Foil'],
  },
  {
    name: 'Shurtape Automotive Surface Care',
    contactPerson: 'Deepak Malhotra',
    email: 'd.malhotra@shurtapeauto.example.com',
    phone: '+91-11-4090-6610',
    gstOrTaxId: '07AAACS9012K1Z0',
    address: 'Okhla Industrial Estate Phase III, New Delhi 110020',
    suppliedCategories: ['Masking', 'Acrylic Foam'],
  },
  {
    name: 'Intertape Polymer Auto Group',
    contactPerson: 'Kavita Rao',
    email: 'kavita.rao@intertapeauto.example.com',
    phone: '+91-40-2311-7711',
    gstOrTaxId: '36AAACI4488L1Z5',
    address: 'IDA Jeedimetla Phase IV, Hyderabad, Telangana 500055',
    suppliedCategories: ['Masking', 'VHB Structural', 'Harness Cloth'],
  },
  {
    name: 'Bostik Mobility NVH & Adhesives',
    contactPerson: 'Arjun Chatterjee',
    email: 'arjun.c@bostikmobility.example.com',
    phone: '+91-20-6634-1212',
    gstOrTaxId: '27AAACB1928M1Z2',
    address: 'Kurkumbh MIDC, Daund, Pune, Maharashtra 413802',
    suppliedCategories: ['NVH Damping', 'Acrylic Foam', 'Thermal Foil'],
  },
];

const CATEGORY_CATALOG = {
  'Acrylic Foam': {
    code: 'AF',
    brands: ['3M', 'Tesa', 'Lohmann', 'Avery Dennison'],
    applications: [
      'Body Side Molding',
      'Emblem & Badge Mount',
      'Door Cladding Trim',
      'Wheel Arch Flare',
      'Roof Rail Seal',
      'Spoiler Perimeter Bond',
    ],
    widths: [6, 9, 12, 15, 19, 25],
    thicknesses: [0.4, 0.8, 1.1, 1.2],
    lengths: [33, 50, 66],
    basePrice: 18,
  },
  'VHB Structural': {
    code: 'VHB',
    brands: ['3M', 'Lohmann', 'Avery Dennison', 'Saint-Gobain'],
    applications: [
      'EV Battery Pack Lid',
      'Roof Bow Structural',
      'Bumper Reinforcement',
      'Side Mirror Bracket',
      'Sunroof Frame Bond',
      'Tailgate Applique',
    ],
    widths: [12, 19, 25, 38, 50],
    thicknesses: [0.6, 1.0, 1.6, 2.0],
    lengths: [33, 50],
    basePrice: 32,
  },
  'Harness Cloth': {
    code: 'HC',
    brands: ['Tesa', 'Coroplast', 'Scapa', 'Nitto'],
    applications: [
      'Engine Bay Loom Wrap',
      'Cabin PET Fleece Loom',
      'Door Harness Abrasion',
      'EV High-Voltage Bundling',
      'Dashboard Sub-Harness',
      'Chassis Conduit Wrap',
    ],
    widths: [9, 15, 19, 25, 32],
    thicknesses: [0.16, 0.25, 0.3],
    lengths: [25, 50],
    basePrice: 9,
  },
  'Thermal Foil': {
    code: 'TF',
    brands: ['Nitto', 'Saint-Gobain', 'Berry Global', 'Coroplast'],
    applications: [
      'Exhaust Tunnel Shield',
      'Turbocharger Heat Wrap',
      'EV Inverter Thermal Barrier',
      'Firewall Reflective Guard',
      'Battery Cell Busbar Shield',
      'HVAC Duct Foil Seal',
    ],
    widths: [19, 25, 38, 50, 75],
    thicknesses: [0.08, 0.12, 0.18],
    lengths: [25, 45, 50],
    basePrice: 24,
  },
  Masking: {
    code: 'MK',
    brands: ['3M', 'Shurtape', 'Tesa', 'Intertape'],
    applications: [
      'Paint Booth 140C Crepe',
      'Two-Tone Clearcoat Fine Line',
      'E-Coat Oven High-Temp',
      'Bumper Fascia Masking',
      'Wheel Rim Powder Mask',
      'Windshield Flange Mask',
    ],
    widths: [12, 18, 24, 36, 48],
    thicknesses: [0.13, 0.15, 0.18],
    lengths: [50, 55, 60],
    basePrice: 6,
  },
  'NVH Damping': {
    code: 'NVH',
    brands: ['Nitto', 'Bostik', '3M', 'Saint-Gobain'],
    applications: [
      'Door Panel Anti-Rattle',
      'Instrument Panel Felt',
      'B-Pillar Acoustic Foam',
      'Floorpan Butyl Damping',
      'Headliner Buzz-Squeak',
      'Trunk Lid Vibration Pad',
    ],
    widths: [12, 19, 25, 38, 50],
    thicknesses: [0.5, 1.0, 2.0, 3.0],
    lengths: [20, 30, 50],
    basePrice: 21,
  },
};

const CATEGORY_ATTRIBUTES = {
  'Acrylic Foam': {
    chemistries: ['Modified Acrylic LSE', 'Pure Viscoelastic Acrylic', 'High-Tack Acrylic Core', 'Solventless Acrylic'],
    liners: ['Red PE Film', 'Blue Poly Film', 'White Kraft Paper', 'Clear PET Liner'],
    tempRatings: ['-40°C to +120°C', '-40°C to +140°C', '-30°C to +110°C'],
    oemGrades: ['OEM Exterior Grade A', 'IATF Trim Spec', 'Tier-1 Weatherseal', 'EV Exterior Grade'],
  },
  'VHB Structural': {
    chemistries: ['Closed-Cell Structural Acrylic', 'High-Shear Multi-Polymer', 'Dielectric VHB Acrylic', 'Low-Temp Structural Acrylic'],
    liners: ['Red Siliconized PE', 'Clear 5S PET Film', 'White Double-Coat Kraft', 'Amber Poly Liner'],
    tempRatings: ['-40°C to +150°C', '-40°C to +175°C', '-35°C to +135°C'],
    oemGrades: ['Structural OEM Tier-1', 'EV Pack UL94-V0', 'Crash-Resistant Spec', 'BIW Structural Grade'],
  },
  'Harness Cloth': {
    chemistries: ['Low-VOC Rubber Acrylic', 'Flame-Retardant Acrylic', 'High-Temp Acrylic Matrix', 'Abrasion-Shield Rubber'],
    liners: ['Self-Wound (No Liner)', 'Silicone Kraft Interleaf', 'Clear Release Band', 'Matte Black Core'],
    tempRatings: ['-40°C to +150°C', '-40°C to +125°C', '-40°C to +105°C'],
    oemGrades: ['LV312 Class C', 'LV312 Class D', 'EV HV Orange/Black', 'Cabin BSR Grade'],
  },
  'Thermal Foil': {
    chemistries: ['Silicone High-Temp PSA', 'Reflective Acrylic PSA', 'Fluorosilicone Adhesive', 'Thermally Conductive Acrylic'],
    liners: ['Blue Fluorosilicone Film', 'White Glassine Liner', 'Amber Polyimide Carrier', 'Clear Release PET'],
    tempRatings: ['-55°C to +260°C', '-50°C to +220°C', '-40°C to +180°C'],
    oemGrades: ['Firewall Radiant Spec', 'EV Busbar Dielectric', 'Exhaust Heat Shield', 'Powertrain Thermal A'],
  },
  Masking: {
    chemistries: ['Crosslinked Natural Rubber', 'High-Bake Acrylic PSA', 'Silicone-Free Crepe PSA', 'Fine-Line Vinyl Acrylic'],
    liners: ['Self-Wound Crepe', 'Green High-Temp Back', 'Blue Fine-Line Carrier', 'Amber E-Coat Film'],
    tempRatings: ['Up to +140°C (60 min)', 'Up to +160°C (45 min)', 'Up to +180°C (30 min)'],
    oemGrades: ['Paint Booth OEM', 'Two-Tone Clearcoat', 'E-Coat Oven Grade', 'Powder-Coat Spec'],
  },
  'NVH Damping': {
    chemistries: ['Acoustic Butyl-Acrylic', 'BSR Fleece Acrylic', 'Viscoelastic PU Foam PSA', 'High-Tack Felt Acrylic'],
    liners: ['Yellow Glassine Paper', 'White Siliconized Kraft', 'Blue Poly Film', 'Clear PET Carrier'],
    tempRatings: ['-30°C to +105°C', '-40°C to +120°C', '-30°C to +95°C'],
    oemGrades: ['Cabin BSR Tier-1', 'Cockpit Acoustic A', 'Door Anti-Rattle Spec', 'Floorpan NVH Grade'],
  },
};

function buildProducts(targetCount = 205) {
  const products = [];
  const variantCountByBase = new Map();
  let index = 0;

  while (products.length < targetCount) {
    const category = TAPE_CATEGORIES[index % TAPE_CATEGORIES.length];
    const spec = CATEGORY_CATALOG[category];
    const attrs = CATEGORY_ATTRIBUTES[category];
    const catSeq = Math.floor(index / TAPE_CATEGORIES.length) + 1;

    const appName = spec.applications[catSeq % spec.applications.length];
    const widthMm = spec.widths[(catSeq + index) % spec.widths.length];
    const thicknessMm = spec.thicknesses[catSeq % spec.thicknesses.length];
    const brand = spec.brands[catSeq % spec.brands.length];
    const standardRollLengthM = spec.lengths[catSeq % spec.lengths.length];

    const baseKey = `${brand}|${appName}|${widthMm}|${thicknessMm}`;
    const variantIdx = variantCountByBase.get(baseKey) || 0;
    variantCountByBase.set(baseKey, variantIdx + 1);

    const adhesiveChemistry =
      attrs.chemistries[(catSeq + variantIdx) % attrs.chemistries.length];
    const linerColour =
      attrs.liners[(catSeq + variantIdx * 2) % attrs.liners.length];
    const temperatureRating =
      attrs.tempRatings[(catSeq + variantIdx) % attrs.tempRatings.length];
    const oemGrade =
      attrs.oemGrades[(catSeq + variantIdx * 3) % attrs.oemGrades.length];

    const purchasePrice = Math.round(
      spec.basePrice *
        (widthMm / 19) *
        (standardRollLengthM / 33) *
        (1 + (catSeq % 5) * 0.08) *
        80
    );
    const sellingPrice = Math.round(purchasePrice * 1.32);
    const sku = `MB-${spec.code}-${String(catSeq).padStart(3, '0')}`;

    products.push({
      name: `${brand} ${appName} ${widthMm}mm x ${thicknessMm}mm`,
      sku,
      category,
      widthMm,
      thicknessMm,
      brand,
      standardRollLengthM,
      purchasePrice,
      sellingPrice,
      minStockMetres: standardRollLengthM * 2,
      adhesiveChemistry,
      linerColour,
      temperatureRating,
      oemGrade,
      isActive: index % 29 !== 0,
    });

    index += 1;
  }

  return products;
}

async function seedDatabase() {
  await connectDatabase();
  console.log(`[${COMPANY_NAME}] Clearing existing collections...`);

  await Promise.all([
    Transaction.deleteMany({}),
    Roll.deleteMany({}),
    Product.deleteMany({}),
    Vendor.deleteMany({}),
    Enquiry.deleteMany({}),
  ]);

  const vendors = await Vendor.insertMany(VENDOR_DATA);
  console.log(`[${COMPANY_NAME}] Inserted ${vendors.length} automotive vendors.`);

  const vendorsByCategory = new Map();
  for (const category of TAPE_CATEGORIES) {
    const matching = vendors.filter((v) =>
      v.suppliedCategories.includes(category)
    );
    vendorsByCategory.set(category, matching.length ? matching : vendors);
  }

  const productDocs = buildProducts(205);
  const products = await Product.insertMany(productDocs);
  console.log(
    `[${COMPANY_NAME}] Inserted ${products.length} automotive adhesive tape products.`
  );

  // Create 3 individual rolls per product = 615 rolls total (600+ rolls)
  const now = Date.now();
  const rollDocs = [];
  const damagedIndices = new Set();
  for (let d = 0; d < 15; d += 1) {
    damagedIndices.add(d * 37 + 5);
  }

  let rollCounter = 1;
  for (let pIdx = 0; pIdx < products.length; pIdx += 1) {
    const product = products[pIdx];
    const eligibleVendors = vendorsByCategory.get(product.category);

    for (let r = 1; r <= 3; r += 1) {
      const globalIdx = rollCounter - 1;
      const vendor = eligibleVendors[(pIdx + r) % eligibleVendors.length];
      const originalLengthM = product.standardRollLengthM;
      const lotNumber = 1001 + pIdx;
      const rollId = `MB-${lotNumber}-R${String(r).padStart(2, '0')}`;
      const batchNumber = `BATCH-${product.sku.replace('MB-', '')}-${String(
        (pIdx % 12) + 1
      ).padStart(2, '0')}`;
      const receivedAt = new Date(
        now - ((globalIdx % 45) + 1) * 24 * 60 * 60 * 1000
      );

      let status = 'Available';
      let remainingLengthM = originalLengthM;

      if (damagedIndices.has(globalIdx)) {
        status = 'Damaged';
        // Some damaged rolls were partially used before damage occurred
        remainingLengthM =
          globalIdx % 2 === 0
            ? originalLengthM
            : Number((originalLengthM * 0.65).toFixed(2));
      } else if (globalIdx % 19 === 0) {
        status = 'Depleted';
        remainingLengthM = 0;
      } else if (globalIdx % 3 === 1) {
        // Partially cut rolls
        const usedRatio = 0.2 + ((globalIdx % 6) * 0.1);
        remainingLengthM = Number(
          (originalLengthM * (1 - usedRatio)).toFixed(2)
        );
      }

      rollDocs.push({
        rollId,
        productId: product._id,
        vendorId: vendor._id,
        originalLengthM,
        remainingLengthM,
        status,
        batchNumber,
        receivedAt,
      });

      rollCounter += 1;
    }
  }

  const rolls = await Roll.insertMany(rollDocs);
  const damagedCount = rolls.filter((r) => r.status === 'Damaged').length;
  const partialCount = rolls.filter(
    (r) => r.status === 'Available' && r.remainingLengthM < r.originalLengthM
  ).length;

  console.log(
    `[${COMPANY_NAME}] Inserted ${rolls.length} rolls (${partialCount} partially cut, ${damagedCount} Damaged).`
  );

  // Build 80 historical transactions covering RECEIPT, CUT, and DAMAGE_ADJUSTMENT
  const transactionDocs = [];
  const damagedRolls = rolls.filter((r) => r.status === 'Damaged');
  const partialRolls = rolls.filter(
    (r) => r.status === 'Available' && r.remainingLengthM < r.originalLengthM
  );
  const fullRolls = rolls.filter(
    (r) => r.status === 'Available' && r.remainingLengthM === r.originalLengthM
  );

  // 15 DAMAGE_ADJUSTMENT transactions (one for each damaged roll)
  for (let i = 0; i < damagedRolls.length; i += 1) {
    const roll = damagedRolls[i];
    transactionDocs.push({
      type: 'DAMAGE_ADJUSTMENT',
      productId: roll.productId,
      rollId: roll.rollId,
      vendorId: roll.vendorId,
      lengthDeltaM: 0,
      previousLengthM: roll.remainingLengthM,
      newLengthM: roll.remainingLengthM,
      operatorName: 'Plant Admin',
      operatorNote: `QC flagged edge/adhesive defect on ${roll.rollId}`,
      createdAt: new Date(now - (i + 1) * 18 * 60 * 60 * 1000),
    });
  }

  // 40 CUT transactions on partially cut rolls
  for (let i = 0; i < 40; i += 1) {
    const roll = partialRolls[i % partialRolls.length];
    const cutDelta = Number(
      (roll.originalLengthM - roll.remainingLengthM).toFixed(2)
    );
    transactionDocs.push({
      type: 'CUT',
      productId: roll.productId,
      rollId: roll.rollId,
      vendorId: roll.vendorId,
      lengthDeltaM: -cutDelta,
      previousLengthM: roll.originalLengthM,
      newLengthM: roll.remainingLengthM,
      operatorName: 'Floor Operator',
      operatorNote: `Assembly Line ${(i % 6) + 1} production cut`,
      createdAt: new Date(now - (i + 2) * 10 * 60 * 60 * 1000),
    });
  }

  // 25 RECEIPT transactions to total exactly 80 historical transactions
  for (let i = 0; i < 25; i += 1) {
    const roll = fullRolls[i % fullRolls.length];
    transactionDocs.push({
      type: 'RECEIPT',
      productId: roll.productId,
      rollId: roll.rollId,
      vendorId: roll.vendorId,
      lengthDeltaM: roll.originalLengthM,
      previousLengthM: 0,
      newLengthM: roll.originalLengthM,
      operatorName: 'Floor Operator',
      operatorNote: `Goods inward receipt for batch ${roll.batchNumber}`,
      createdAt: randomPastTimestamp(30),
    });
  }

  await Transaction.insertMany(transactionDocs);
  console.log(
    `[${COMPANY_NAME}] Target DB: ${mongoose.connection.name}`
  );
  console.log(
    `[${COMPANY_NAME}] Inserted ${transactionDocs.length} historical transactions.`
  );
  console.log(`[${COMPANY_NAME}] Seed completed successfully.`);
}

seedDatabase()
  .catch((error) => {
    console.error(`[${COMPANY_NAME}] Seed failed:`, error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
