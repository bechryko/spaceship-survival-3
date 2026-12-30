export const entityGlobalConstants = {
  rocket: {
    biomass: {
      destroyChance: 0.5
    }
  },
  bomb: {
    speed: 65
  },
  scienceProbe: {
    radius: 6,
    flySpeed: 150,
    transferSpeed: 450,
    chainRange: 100,
    lostFadeTime: 0.35,
    minAnalysisTime: 0.5,
    maxAnalysisTime: 1.5,
    minAnalysisTimeAsteroidSize: 50,
    maxAnalysisTimeAsteroidSize: 200
  },
  shieldTunnel: {
    yMargin: 15,
    height: 100,
    shatterDuration: 1,
    cornerRadius: 10
  },
  platinumPiece: {
    weightSizeMultiplier: 0.04
  },
  asteroidScanner: {
    range: 300,
    angle: Math.PI / 2.5,
    scanSpeed: 1.33
  },
  minerDrone: {
    drillStopTime: 0.1
  },
  particleBeam: {
    speed: 3000
  },
  celluloseShield: {
    initialDistance: 30,
    thickness: 6,
    growTime: 0.35,
    hitDelay: 1.5,
    burstTime: 0.5
  },
  bioJelly: {
    startingRadius: 90,
    startingYInset: 20,
    fadeInTime: 0.4,
    dissolveTime: 0.6
  },
  overcharge: {
    maxCharge: 1200
  },
  chemicalCloud: {
    fadeTime: 0.6,
    puffStartRadius: 6,
    puffEndRadius: 50,
    spaceshipNoseOffset: 28
  },
  plasmaProjectile: {
    speed: 420,
    radius: 7,
    trailLength: 110,
    startAngle: Math.PI / 2
  },
  captureNet: {
    duration: 5,
    y: 70,
    bandHeight: 30,
    sag: 8,
    releaseTime: 0.4,
    impactDuration: 0.45
  },
  ejectedWing: {
    speed: 340,
    radius: 8,
    spinSpeed: 5,
    explosionRadiusMultiplier: 0.9,
    bounceExplosionRadius: 40
  }
} as const;
