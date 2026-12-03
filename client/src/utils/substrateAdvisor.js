export const SUBSTRATE_OPTIONS = [
  'E-Coated Steel',
  'Anodized Aluminum',
  'ABS / Polypropylene',
  'EPDM Rubber',
  'Automotive Glass',
];

export const THERMAL_ENVIRONMENTS = [
  'Standard Cabin (<80°C)',
  'Exterior Weather / UV',
  'Under-Hood / EV Battery (>120°C)',
];

const SURFACE_PREP_NOTES = {
  'EPDM Rubber':
    'Solvent-wipe with heptane/IPA to remove extrusion oils and wax bloom; apply Motobond LSE Adhesion Promoter and roll down at 68 kPa.',
  'ABS / Polypropylene':
    'Degrease with 50:50 IPA/water; apply Motobond Polyolefin Adhesion Promoter on low-surface-energy polypropylene prior to bonding.',
  'Automotive Glass':
    'Clean with residue-free IPA wipe and apply Silane Glass Primer along the ceramic frit perimeter for moisture-sealed wet-out.',
  'Anodized Aluminum':
    'Wipe with cleanroom IPA to remove machining oils; ensure full 60-second solvent flash-off and apply at 20°C–35°C.',
  'E-Coated Steel':
    'Degrease with IPA; verify e-coat cure state and maintain ≥15°C substrate temperature during pressure-sensitive lamination.',
};

const PREP_PRIORITY = [
  'EPDM Rubber',
  'ABS / Polypropylene',
  'Automotive Glass',
  'Anodized Aluminum',
  'E-Coated Steel',
];

/**
 * Determine recommended Motobond adhesive chemistry, target tape category,
 * surface preparation guidance, and thickness guidance for an automotive bond pair.
 */
export function getBondRecommendation(primary, secondary, thermalEnv) {
  const pair = [primary, secondary];
  const hasPolymer =
    pair.includes('ABS / Polypropylene') || pair.includes('EPDM Rubber');
  const hasEpdm = pair.includes('EPDM Rubber');
  const hasGlass = pair.includes('Automotive Glass');

  // Choose the most critical surface prep note based on lowest surface energy substrate
  const criticalSubstrate =
    PREP_PRIORITY.find((sub) => pair.includes(sub)) || primary;
  const surfacePrep = SURFACE_PREP_NOTES[criticalSubstrate];

  if (thermalEnv === 'Under-Hood / EV Battery (>120°C)') {
    if (hasEpdm) {
      return {
        category: 'Harness Cloth',
        chemistry: 'High-Temp Heat-Resistant Acrylic / PET Loom Matrix',
        minThicknessMm: 0.16,
        reason:
          'Sustained >120°C thermal exposure with elastomeric EPDM requires abrasion-resistant, non-migrating high-temp adhesive backing.',
        surfacePrep,
      };
    }
    if (pair.includes('ABS / Polypropylene') && !hasGlass) {
      return {
        category: 'Thermal Foil',
        chemistry: 'Silicone-Free Reflective Aluminum / High-Shear Acrylic',
        minThicknessMm: 0.08,
        reason:
          'Protects under-hood polymers and EV battery busbars from radiant heat >120°C while maintaining dielectric & peel stability.',
        surfacePrep,
      };
    }
    return {
      category: 'VHB Structural',
      chemistry: 'High-Temperature Structural Acrylic Foam (150°C Peak)',
      minThicknessMm: 1.0,
      reason:
        'Compensates for differential thermal expansion between rigid metallic/glass substrates in EV battery enclosures and powertrain mounts.',
      surfacePrep,
    };
  }

  if (thermalEnv === 'Exterior Weather / UV') {
    if (!hasPolymer || hasGlass) {
      return {
        category: 'VHB Structural',
        chemistry: 'UV-Stabilized Closed-Cell Structural VHB Acrylic',
        minThicknessMm: 1.0,
        reason:
          'Provides permanent weatherproof sealing and high dynamic shear strength against road vibration, car-wash chemicals, and UV cycling.',
        surfacePrep,
      };
    }
    return {
      category: 'Acrylic Foam',
      chemistry: 'LSE-Modified Viscoelastic Exterior Acrylic Foam',
      minThicknessMm: 0.8,
      reason:
        'Viscoelastic acrylic foam core conforms to contoured ABS/PP cladding and EPDM weatherstripping under freeze-thaw exterior exposure.',
      surfacePrep,
    };
  }

  // Standard Cabin (<80°C)
  if (hasEpdm) {
    return {
      category: 'NVH Damping',
      chemistry: 'Acoustic Felt / Butyl-Modified Vibration Damping Adhesive',
      minThicknessMm: 0.5,
      reason:
        'Eliminates buzz, squeak, and rattle (BSR) where EPDM seals contact cabin trim panels and cockpit structures.',
      surfacePrep,
    };
  }

  return {
    category: 'Acrylic Foam',
    chemistry: 'Multi-Surface Automotive Trim Acrylic Foam Adhesive',
    minThicknessMm: 0.4,
    reason:
      'Delivers rapid initial tack and clean stress distribution across interior trim, bezels, and anodized metallic accents.',
    surfacePrep,
  };
}
