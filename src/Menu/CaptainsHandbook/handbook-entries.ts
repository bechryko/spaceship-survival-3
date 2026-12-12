import { getEventDescription, printEventDate, SS3Event } from 'spaceship-survival-3/events';
import { ASTEROID_SCORE_VALUE, asteroidGlobalConstants, AsteroidType } from 'spaceship-survival-3/Game/asteroids';
import { normalGameConfig } from 'spaceship-survival-3/Game/game-config';
import {
  AbilityClass,
  abilityProfiles,
  spaceshipGlobalConstants,
  SpecialAbilityId,
  specialAbilityProfiles
} from 'spaceship-survival-3/Game/spaceships';
import { capitalize } from 'spaceship-survival-3/utility';
import { SPACESHIP_CATALOG } from '../SpaceshipSelect/spaceship-catalog';
import { SPECIAL_ABILITY_CATALOG } from '../SpecialAbilitySelect/special-ability-catalog';
import { HANDBOOK_TIPS } from './handbook-tips';

export type HandbookGroupId = 'general' | 'events' | 'spaceships' | 'special-abilities' | 'asteroids';

export interface HandbookGroup {
  id: HandbookGroupId;
  title: string;
  icons: boolean;
  borderlessIcons?: boolean;
}

export interface HandbookSection {
  heading: string;
  paragraphs: string[];
  isList?: boolean;
  isSpecialAbilityArray?: boolean;
}

export interface HandbookEntry {
  id: string;
  group: HandbookGroupId;
  name: string;
  iconId?: string;
  summary: string;
  stats?: readonly { label: string; value: string }[];
  sections: readonly HandbookSection[];
  event?: SS3Event;
}

export const HANDBOOK_GROUPS: readonly HandbookGroup[] = [
  { id: 'general', title: 'General', icons: false },
  { id: 'events', title: 'Events', icons: false },
  { id: 'spaceships', title: 'Spaceships', icons: true },
  { id: 'special-abilities', title: 'Special abilities', icons: true },
  { id: 'asteroids', title: 'Asteroids', icons: true, borderlessIcons: true }
];

export const HANDBOOK_ENTRIES: readonly HandbookEntry[] = [
  ...getGeneralEntries(),
  ...getEventEntries(),
  ...getSpaceshipEntries(),
  ...getSpecialAbilityEntries(),
  ...getAsteroidEntries()
];

function getGeneralEntries(): HandbookEntry[] {
  return [
    {
      id: 'general_difficulties',
      group: 'general',
      name: 'Difficulty Milestones',
      summary:
        'As the game goes on, space becomes more and more harsh, and asteroids more powerful. After a certain number of asteroids, new challenges emerge - these are called Difficulty Milestones.',
      stats: [
        { label: 'From the start', value: 'Level 1 asteroid growth' },
        { label: 'After 25 asteroids', value: 'Level 2 asteroids' },
        { label: 'From 50 to 75 asteroids', value: 'More frequent asteroids' },
        { label: 'After 100 asteroids', value: 'More Level 2 asteroids' },
        { label: 'After 125 asteroids', value: 'Double asteroid waves' },
        { label: 'After 150 asteroids', value: 'Bigger asteroids' },
        { label: 'After 250 asteroids', value: 'Triple asteroid waves' }
      ],
      sections: [
        {
          heading: 'Level 1 asteroid growth',
          paragraphs: [
            "Starting from the beginning of a round, the potential size of the Level 1 asteroids will continuously grow, to make dodging them harder, and forcing you to use the potential of your spaceship's abilities. This growth will stop after reaching a certain size."
          ]
        },
        {
          heading: 'Level 2 asteroids',
          paragraphs: [
            `Level 2 asteroids shape the way you have to play the game. These asteroids have special properties and behavior you have to play around. There are more Level 2 asteroids in the game, but you will encounter only one of them each game. They will spawn with a ${normalGameConfig.asteroidSpawnChances[0].level2Chance * 100}% chance.`,
            'Similar to Level 1 asteroids, Level 2 asteroids will grow in size as time goes on, but will eventually stop growing.'
          ]
        },
        {
          heading: 'More frequent asteroids',
          paragraphs: [
            `At the start of the game asteroids will appear in a 1s interval, but this will gradually decrease until it reaches a 0.75s interval. This will make surviving significantly harder, so prepare for this challenge!`
          ]
        },
        {
          heading: 'More Level 2 asteroids',
          paragraphs: [
            `Level 2 asteroids will spawn with a ${normalGameConfig.asteroidSpawnChances[1].level2Chance * 100}% chance.`
          ]
        },
        {
          heading: 'Double asteroid waves',
          paragraphs: [
            `Sometimes asteroid waves will spawn, which means 2 asteroids appear at once at the top instead of 1. There are at least ${normalGameConfig.asteroidWaveLevels[0].minSpawnTimer} and at most ${normalGameConfig.asteroidWaveLevels[0].maxSpawnTimer} asteroids between two waves.`
          ]
        },
        {
          heading: 'Bigger asteroids',
          paragraphs: [
            'Asteroid sizes will continue to slowly grow over time, that will cause much more size increase than the one at the start of the game. This applies to all levels of asteroids.'
          ]
        },
        {
          heading: 'Triple asteroid waves',
          paragraphs: [
            `Asteroid waves will have a ${normalGameConfig.asteroidWaveLevels[1].biggerWaveChances[3] * 100}% chance to have 3 asteroids at the same time instead of 2. Additionally, there are now at most ${normalGameConfig.asteroidWaveLevels[1].maxSpawnTimer} asteroids between two waves.`
          ]
        }
      ]
    },
    {
      id: 'general_knowledge',
      group: 'general',
      name: 'Asteroid knowledge',
      summary:
        'Getting to know the universe can be a good strategy to play the game. There are some ways to acquire knowledge about asteroids, and if you do, different benefits are waiting to help your journeys.',
      sections: [
        {
          heading: 'How to get it',
          paragraphs: [
            `Knowledge is hard to acquire, only the Scientist Ship is able to get it. Analyzing an asteroid with its ${abilityProfiles[AbilityClass.SCIENTIST].q.name} gives a knowledge point.`,
            "Since ice shards are only fragments of asteroids, they are too small to carry any useful information, and they don't give knowledge when analyzed."
          ]
        },
        {
          heading: 'Benefits',
          paragraphs: [
            `Each knowledge point acquired gives ${spaceshipGlobalConstants.surviveChancePerKnowledge * 100}% chance of surviving an asteroid impact. However, this can't save you certainly, because the maximum survive chance is ${spaceshipGlobalConstants.maxSurviveChance * 100}%.`,
            `Ice shard collisions are easier to survive, so this chance is doubled against them. (${spaceshipGlobalConstants.surviveChancePerKnowledge * 200}% chance per knowledge, ${spaceshipGlobalConstants.maxSurviveChance * 200}% maximum chance.)`
          ]
        },
        {
          heading: 'Knowledge sharing',
          paragraphs: [
            "In multiplayer, the spaceships' crews share knowledge between each other. They can't do that in the middle of the action, but when one spaceship is destroyed, the escaping crew can help on the other player's ship survive. When there are more crews in the same spaceship, every time asteroid knowledge matters, the crew with the higher knowledge counts."
          ]
        }
      ]
    },
    {
      id: 'general_multiplayer',
      group: 'general',
      name: 'Multiplayer',
      summary:
        'You feel like the game is too much for you? Or just want to share the fun / suffering with your friend or partner? The game has multiplayer mode, so you can absolutely do that, while discovering the opportunities this mode can offer.',
      sections: [
        {
          heading: 'How to play',
          paragraphs: [
            'To play in multiplayer, start the game and press the "Add player" button on the spaceship selection screen. And voilà, you can play together!',
            "The game plays very similarly in multiplayer. It's over if both players are destroyed, and the highscore counts separately from the singleplayer mode's highscore."
          ]
        },
        {
          heading: 'Destroyed players',
          paragraphs: [
            "However, there are some differences. If one of the player's ship gets destroyed, they are unable to control it anymore, but their crew survives! They escape to the other player's ship, that becomes their host, where they can still cast abilities that are not bound to their spaceship.",
            'The escaped crew can also share their knowledge with the other crew, you can read more about it in the Asteroid knowledge entry\'s "Knowledge sharing" section.'
          ]
        },
        {
          heading: 'Spaceship ability types',
          paragraphs: [
            'There are two types of spaceship abilities: equipments and devices. They have a huge role in a multiplayer game, and can affect loadout selection when trying to figure out what spaceship and special ability to choose.',
            'Equipment abilities are bound to the spaceship. They are some kind of upgrades that are part of the spaceship (like a rocket launcher), that cannot be removed, so when the spaceship is destroyed, these abilities become unavailable.',
            "Device abilities however are things that can be moved, so before an asteroid would hit the ship, the evacuating crew can take these abilities with them. Device abilities can be cast from another player's spaceship, and in some cases there are special interactions between an ability and another spaceship. You can find these interactions under their corresponding handbook entry."
          ]
        }
      ]
    }
  ];
}

function getEventEntries(): HandbookEntry[] {
  const christmasEventDescription = getEventDescription(SS3Event.CHRISTMAS);

  return [
    {
      id: `event_${SS3Event.CHRISTMAS}}`,
      group: 'events',
      name: christmasEventDescription.name,
      summary:
        "Ho-ho-ho, it's that time of the year! Celebrate Christmas while dodging asteroids and taking delight in the magnificent decorations of the asteroids. But who put them there?!",
      stats: [{ label: 'Date', value: printEventDate(christmasEventDescription) }],
      sections: [
        {
          heading: 'Christmas Lights',
          paragraphs: [
            'During the event Christmas lights appear on asteroids, that has only a cosmetic purpose. But they give off Christmas vibes, yay!'
          ]
        },
        {
          heading: "Santa's Cosmic Gifts mode",
          paragraphs: [
            'A new game mode is available during the event from the Play menu. In this mode, players have to fight off the harsh environment of Christmas (that means cold ice and snow). But Santa is coming to their help, as he is dropping gifts for the ships, and picking up a gift grants a one-time use special ability! Or maybe a surprise.',
            'Special Snowball asteroids are falling too in this mode. Be careful with them, and destroy them only if you really have to!',
            'There are 3 new gift abilities that are exclusive to this game mode. Discover them!'
          ]
        }
      ],
      event: SS3Event.CHRISTMAS
    }
  ];
}

function getSpaceshipEntries(): HandbookEntry[] {
  return SPACESHIP_CATALOG.map(spaceshipDefinition => {
    const id = 'spaceship_' + spaceshipDefinition.id;

    return {
      id,
      group: 'spaceships',
      name: spaceshipDefinition.name,
      iconId: spaceshipDefinition.id,
      summary: spaceshipDefinition.description,
      sections: [
        ...(spaceshipDefinition.passiveAbility
          ? [
              {
                heading: `${spaceshipDefinition.passiveAbility.name} (Passive)`,
                paragraphs: spaceshipDefinition.passiveAbility.longDescription
              }
            ]
          : []),
        {
          heading: `${spaceshipDefinition.abilities[0].name} (${capitalize(spaceshipDefinition.abilities[0].type)})`,
          paragraphs: spaceshipDefinition.abilities[0].longDescription
        },
        {
          heading: `${spaceshipDefinition.abilities[1].name} (${capitalize(spaceshipDefinition.abilities[1].type)})`,
          paragraphs: spaceshipDefinition.abilities[1].longDescription
        },
        {
          heading: `${spaceshipDefinition.abilities[2].name} (${capitalize(spaceshipDefinition.abilities[2].type)})`,
          paragraphs: spaceshipDefinition.abilities[2].longDescription
        },
        {
          heading: 'Suggested Special Abilities',
          paragraphs: spaceshipDefinition.suggestedSpecialAbilities,
          isSpecialAbilityArray: true
        },
        {
          heading: 'Tips',
          paragraphs: HANDBOOK_TIPS[id],
          isList: true
        }
      ]
    };
  });
}

function getSpecialAbilityEntries(): HandbookEntry[] {
  return SPECIAL_ABILITY_CATALOG.map(specialAbilityDefinition => {
    const id = 'special-ability_' + specialAbilityDefinition.id;

    return {
      id,
      group: 'special-abilities',
      name: specialAbilityProfiles[specialAbilityDefinition.id].name,
      iconId: specialAbilityDefinition.id,
      summary: specialAbilityDefinition.summary,
      sections: [
        {
          heading: 'How it works',
          paragraphs: specialAbilityDefinition.longDescription
        },
        {
          heading: 'Using it well',
          paragraphs: HANDBOOK_TIPS[id],
          isList: true
        }
      ]
    };
  });
}

function getAsteroidEntries(): HandbookEntry[] {
  const group = 'asteroids';

  return [
    {
      id: group + '_' + AsteroidType.REGULAR,
      group,
      name: 'Regular asteroid',
      iconId: 'regular',
      summary: 'The most common rock: brown and steady. But in a group, very deadly.',
      stats: [
        { label: 'Level', value: '1' },
        { label: 'Size', value: 'Normal' },
        { label: 'Speed', value: 'Normal' },
        { label: 'Destruction score', value: String(ASTEROID_SCORE_VALUE[AsteroidType.REGULAR]) },
        { label: 'Special behavior', value: 'None' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            'Regular asteroids are rough brown rocks with craters, and they fall straight down the screen at a steady speed. They have no tricks, and any of your weapons will destroy them. Each one has its own shape and size, so no two look quite the same.'
          ]
        }
      ]
    },
    {
      id: group + '_' + AsteroidType.ICE,
      group,
      name: 'Ice asteroid',
      iconId: 'ice',
      summary: 'A pale blue rock that sheds pieces as it falls and shatters when destroyed.',
      stats: [
        { label: 'Level', value: '2' },
        { label: 'Size', value: 'Normal - Larger' },
        { label: 'Speed', value: 'Normal' },
        { label: 'Destruction score', value: String(ASTEROID_SCORE_VALUE[AsteroidType.ICE]) },
        { label: 'Special behavior', value: 'Sheds ice, splits when destroyed' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            'Ice asteroids are easy to recognize: they are blue, have an irregular shape, often spikes, and they are covered in many small craters. They look delicate, but they are far from harmless.',
            'Every now and then a small ice shard breaks off one and falls away, drifting a little to the side. It is a small asteroid, but it is a real one, and it can end a run as easily as a large one.',
            'Ice asteroids can be destroyed by any weapon.'
          ]
        },
        {
          heading: 'When destroyed',
          paragraphs: [
            `Destroying an Ice asteroid releases between ${asteroidGlobalConstants.iceAsteroid.minDestructionShardRelease} and ${asteroidGlobalConstants.iceAsteroid.maxDestructionShardRelease} small ice shards that fly out sideways in different directions, so the screen can be busier after you destroy one than before. The small pieces do not shed or split any further.`
          ]
        }
      ]
    },
    {
      id: group + '_' + AsteroidType.IRON,
      group,
      name: 'Iron asteroid',
      iconId: 'iron',
      summary: 'A rock consisting overwhelmingly of an iron-nickel alloy that cannot be destroyed by any weapon.',
      stats: [
        { label: 'Level', value: '2' },
        { label: 'Size', value: 'Smaller' },
        { label: 'Speed', value: 'Slower' },
        { label: 'Destruction score', value: `(${ASTEROID_SCORE_VALUE[AsteroidType.IRON]})` },
        { label: 'Special behavior', value: 'Indestructible' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            'Iron asteroids cannot be destroyed by anything in the game. Rockets and bombs explode on contact and leave them untouched, probes can analyze them but never break them, and a laser stops dead against them.',
            'The laser is blocked at the lowest point of the Iron asteroid. Anything behind it is shielded from the beam, so a regular rock hiding behind an iron one cannot be reached from below. But the laser is able to push an Iron asteroid back, if the beam is directed at it for enough time.'
          ]
        },
        {
          heading: 'How to deal with them',
          paragraphs: [
            'The only thing that is good against an Iron asteroid is a push. Blasts from a bomb, a long laser treatment or the stream of the plasma jet can shove them aside, and the shockwave can slow them down. Otherwise, the answer is simply to steer around them.',
            'Because of their slower speed it is wise to destroy asteroids around them if you can, because letting an Iron asteroid team up with a regular one from behind it can be devastating.'
          ],
          isList: true
        }
      ]
    },
    {
      id: group + '_' + AsteroidType.STARGRAZING,
      group,
      name: 'Stargrazing asteroid',
      iconId: 'stargrazing',
      summary: 'An asteroid that flew so close to a star, that it built up speed. A lot of speed.',
      stats: [
        { label: 'Level', value: '2' },
        { label: 'Size', value: 'Small' },
        { label: 'Speed', value: 'Extremely high' },
        { label: 'Destruction score', value: String(ASTEROID_SCORE_VALUE[AsteroidType.STARGRAZING]) },
        { label: 'Special behavior', value: 'Very fast, has a warning glow' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            `Stargrazing asteroids are so fast that they are impossible to dodge. They can be shot with a perfectly timed projectile, but the only real opportunity to survive such an asteroid is its warning glow. ${asteroidGlobalConstants.stargrazingAsteroid.delay} seconds before its arrival you can see a bright glow at the top, which signals its approach, to move out of the way or prepare your reflexes.`
          ]
        },
        {
          heading: 'How to deal with them',
          paragraphs: [
            "Stargrazing asteroids are very hard to hit with projectiles, but a laser or a shield can be very efficient against them. If you don't have any of them, prepare to move sideways any moment you see a glow above you!"
          ],
          isList: true
        }
      ]
    },
    {
      id: group + '_' + AsteroidType.ACTIVE,
      group,
      name: 'Active asteroid',
      iconId: 'active',
      summary: 'An asteroid full of gas ready to blow out at any moment.',
      stats: [
        { label: 'Level', value: '2' },
        { label: 'Size', value: 'Normal' },
        { label: 'Speed', value: 'Normal' },
        { label: 'Destruction score', value: String(ASTEROID_SCORE_VALUE[AsteroidType.ACTIVE]) },
        { label: 'Special behavior', value: 'Blows gas' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            'Active asteroids look very similar to regular asteroids, only their color is slightly more greenish. Their main danger however becomes apparent the moment gas bursts out of its surface.',
            'The gas blows away nearby asteroids, projectiles and spaceships sideways, making it very dangerous when flying in thin corridors between asteroids. It also blows itself back, creating actual clusters of moving asteroids around your ship.'
          ]
        },
        {
          heading: 'How to deal with them',
          paragraphs: [
            "The best solution is of course to stay away from Active asteroids, but most of the time it's not feasible. But the farther your ship is from the asteroid the weaker the blow is, so if you have to stay in its range, stay as far away from it as possible. And if it blows you away, you can still fly backwards to mitigate the blow's speed.",
            `The ${specialAbilityProfiles[SpecialAbilityId.SHIELD_GENERATOR].name} protects you from the blow, however ${specialAbilityProfiles[SpecialAbilityId.SHIELD_TUNNEL].name}s have no such protection.`,
            'Sometimes even Active asteroids can create paths for you to navigate, as they blow away other asteroids in the way as well.'
          ],
          isList: true
        }
      ]
    },
    {
      id: group + '_' + AsteroidType.MAGNETIC,
      group,
      name: 'Magnetic asteroid',
      iconId: 'magnetic',
      summary: 'A huge magnet that can redirect asteroids or even your weapons.',
      stats: [
        { label: 'Level', value: '2' },
        { label: 'Size', value: 'Normal - Smaller' },
        { label: 'Speed', value: 'Normal' },
        { label: 'Destruction score', value: String(ASTEROID_SCORE_VALUE[AsteroidType.MAGNETIC]) },
        { label: 'Special behavior', value: 'Attracts metals and magnets, disrupts probes' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            'Magnetic asteroids are close to normal sized asteroids with a bit of orange color. They are strong magnets, which mean they attract each other, Iron asteroids or projectiles made with metal, like rockets or probes. They can even mess up the work and signal of the latter.',
            "Fortunately, your spaceship is protected from magnetic fields, so a Magnetic asteroids can't mess with that.",
            'After being gone at the bottom of the screen they still attract metals for a short time as their magnetic properties are very strong.'
          ]
        },
        {
          heading: 'How to deal with them',
          paragraphs: [
            'Be mindful of their trajectory! They are moving towards each other, so get out of their way if you see more of them appear!',
            'With multiple Magnetic asteroids they are moving towards a common cluster which usually happen to be in the center, so staying on the sides while having Magnetic asteroids can be a good strategy.'
          ],
          isList: true
        }
      ]
    },
    {
      id: group + '_' + AsteroidType.OPAL,
      group,
      name: 'Opal asteroid',
      iconId: 'opal',
      summary: "A huge rock with twinkling rainbow veins - that's opal crystal.",
      stats: [
        { label: 'Level', value: '2' },
        { label: 'Size', value: 'Larger' },
        { label: 'Speed', value: 'Normal' },
        { label: 'Destruction score', value: String(ASTEROID_SCORE_VALUE[AsteroidType.OPAL]) },
        { label: 'Special behavior', value: 'Reflects light on the screen' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            'Opal asteroids are large and black rocks with little opal veins that twinkle with the colors of a rainbow. But the veins have to good reflective abilities that it shines light directly on the screen, blinding certain parts of it as the asteroids moves.'
          ]
        },
        {
          heading: 'How to deal with them',
          paragraphs: [
            "Destroying or pushing an Opal asteroid out of the screen is a top priority if you feel the reflected light is blinding you and you can't see what's coming for you. Pushing a bit sideways can help too, as it can move the reflection out of the way too.",
            'The light reflection can cover the ability HUD with your cooldowns too, so keep them roughly in your mind!'
          ],
          isList: true
        }
      ]
    },
    {
      id: group + '_' + AsteroidType.PLATINUM,
      group,
      name: 'Platinum asteroid',
      iconId: 'platinum',
      summary: "A huge rock with twinkling rainbow veins - that's opal crystal.",
      stats: [
        { label: 'Level', value: '2' },
        { label: 'Size', value: 'Normal' },
        { label: 'Speed', value: 'Normal' },
        { label: 'Destruction score', value: String(ASTEROID_SCORE_VALUE[AsteroidType.PLATINUM]) },
        { label: 'Special behavior', value: 'Breaks into pieces when destroyed' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            `Platinum asteroids are just normal asteroids with a lighter, slightly blueish color. However, when destroyed, it shatters into small platinum pieces that can be collected and stored in your spaceship's cargo storage. A piece weighs between ${asteroidGlobalConstants.platinum.pieceMinWeight} and ${asteroidGlobalConstants.platinum.pieceMaxWeight} kgs.`,
            `Having platinum pieces in your cargo gives bonus score from time to time, but the weight is slowing down the spaceship's movement - 1% for each ${1 / spaceshipGlobalConstants.cargoScoring.platinumKgBonusScore} kgs.`
          ]
        },
        {
          heading: 'How to deal with them',
          paragraphs: [
            'Avoiding platinum pieces can be tricky in crowded situations, but it is not always necessary: collecting a few hundred kgs of platinum is not slowing much, and gives you score. It is not the end of the world to collect a few pieces.',
            'As the platinum is giving bonus score, it can be a strategy to try to achieve high scores with collecting many platinum pieces and trying to deal with asteroids with the reduced movement speed. But prepare with a loadout that can handle the slower movement!'
          ],
          isList: true
        }
      ]
    },
    {
      id: group + '_' + AsteroidType.CHRISTMAS_SNOWBALL,
      group,
      name: 'Snowball asteroid',
      iconId: 'christmas:snowball',
      summary: 'A giant ball of snow just waiting to ruin your Christmas.',
      stats: [
        { label: 'Level', value: '3' },
        { label: 'Size', value: 'very large' },
        { label: 'Speed', value: 'Normal' },
        { label: 'Destruction score', value: String(ASTEROID_SCORE_VALUE[AsteroidType.CHRISTMAS_SNOWBALL]) },
        { label: 'Special behavior', value: 'Has a cheeky ice chunk in its core' }
      ],
      sections: [
        {
          heading: 'Description',
          paragraphs: [
            'Snowball asteroids are very huge, white spheres. They are coming in a regular pace, but it takes a long time to fly from its one end to another!',
            `Snowball asteroids are very similar to Ice asteroids. Except, on destruction they release ${asteroidGlobalConstants.christmasSnowball.minDestructionIceRelease}-${asteroidGlobalConstants.christmasSnowball.maxDestructionIceRelease} Ice asteroids.`
          ]
        },
        {
          heading: 'How to deal with them',
          paragraphs: [
            'The best way to destroy a Snowball asteroid is a Laser, as it can instantly destroy all ejected Ice asteroids and ice shards. A push can also be efficient, to move the asteroids out of your way.',
            "The easiest solution is to avoid the Snowball asteroid, and try to destroy other ones around it to clear your way. However, this is not always feasible, so it's worth keeping a few gifts on hand!"
          ],
          isList: true
        }
      ],
      event: SS3Event.CHRISTMAS
    }
  ];
}
