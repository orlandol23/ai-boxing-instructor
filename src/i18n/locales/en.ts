/**
 * English resource bundle (default language).
 *
 * Two axes live in this file:
 *  - **language** — one bundle per locale (`en`, `pt-BR`), bundled at build
 *    time so the PWA renders text with no network round-trip.
 *  - **theme** — the `adult` skin is the base key; the `kids` skin is the
 *    same key with the i18next context suffix `_kids`. A missing `_kids`
 *    entry silently falls back to the base (adult) copy, which is exactly
 *    the behaviour the kids skin has always had.
 *
 * `src/theme/copy.ts` is the only place that decides which theme suffix to
 * ask for; components never build the suffix by hand.
 */
const en = {
  app: {
    name: 'Boxing AI',
  },

  language: {
    en: 'English',
    ptBR: 'Portuguese (Brazil)',
    switchTo: 'Switch language to {{language}}',
    label: 'Language',
  },

  header: {
    back: 'Back',
    settings: 'Settings',
    switchProfile: 'Switch profile (active: {{name}})',
  },

  home: {
    tagline: 'Your virtual boxing instructor',
    tagline_kids: 'Your arcade boxing arena',
    greeting: 'Hey {{name}} — ready to train?',
    greeting_kids: 'Hi {{name}}! Ready for today’s adventure?',
    roundKicker: 'Next round',
    roundPrompt: 'Ready for the next round?',
    roundPrompt_kids: 'The arena is waiting.',
    roundSub: 'Set your stance, clear the frame and begin.',
    prepTitle: 'Before the bell',
    setupHint: 'Prop your phone on a tripod about 2 m away',
    setupFrame: 'Step into the camera frame',
    streakDaysOne: 'day streak',
    streakDaysOther: 'day streak',
    quests: 'Quests',
    cornerTitle: 'Your corner',
    modesTitle: 'Modes',
    viewProgress: 'Open training log',
    startTraining: 'Start round',
    modeShadowTitle: 'Shadow',
    modeShadowDescription: 'Free training',
    modeTechniqueTitle: 'Technique',
    modeTechniqueDescription: 'Guided lesson',
    questsAllDone: 'Today’s quests are done — come back tomorrow for 3 new ones!',
    questsAllDone_kids:
      'The kingdom is safe for today — come back tomorrow for 3 new adventures!',
  },

  profiles: {
    title: 'Who is training?',
    subtitle: 'Every profile has its own level, history and theme.',
    activeProfile: 'Active profile',
    chooseCorner: 'Choose your corner',
    readyForNextRound: 'Ready for the next round, {{name}}',
    continueTraining: 'Continue to training',
    newProfile: 'New profile',
    createProfile: 'Create profile',
    editProfile: 'Edit profile',
    editProfileNamed: 'Edit profile {{name}}',
    trainAs: 'Train as {{name}}',
    trainAsKid: 'Train as {{name}} (kids mode)',
    name: 'Name',
    namePlaceholder: 'What should we call you in the ring?',
    avatar: 'Avatar',
    avatarOption: 'Avatar {{emoji}}',
    kidsMode: 'Kids mode 👑',
    kidsModeHint: 'Arcade Royale theme + quests in adventure mode',
    save: 'Save',
    createAndTrain: 'Create and train',
    cancel: 'Cancel',
    delete: 'Delete profile',
    deleteConfirm: 'Tap again to confirm deletion',
    deleteHint:
      'Deleting a profile does not erase the training history stored on this device — it only stops showing up.',
  },

  progress: {
    title: 'Progress record',
    total: 'Total',
    trainingLog: 'Training log',
    summary: 'Training summary',
    recentRounds: 'Recent rounds',
    scoreHistory: 'Score history',
    nextQuest: 'Next quest',
    questsToday: '{{done}}/{{total}} today',
    achievements: 'Achievements',
    weeklyTitle: 'Last 7 days · average score',
    xpBarLabel: 'XP progress within the current level',
    totalSessions: 'Sessions',
    totalRounds: 'Rounds',
    totalPunches: 'Punches',
    streak: 'Streak',
    logged: 'Logged in the ring',
    roundsRecord: 'Completed rounds',
    punchesThrown: 'Punches landed',
    roundRecord: 'Round record',
    completed: 'Completed',
    passed: 'Passed',
    belowThreshold: 'Below threshold',
    notAttempted: 'Not attempted',
    emptyTitle: 'No history yet',
    emptyBody: 'Train a round to start your record.',
  },

  weekday: {
    sun: 'SUN',
    mon: 'MON',
    tue: 'TUE',
    wed: 'WED',
    thu: 'THU',
    fri: 'FRI',
    sat: 'SAT',
  },

  quest: {
    done: 'completed',
    xp: '+{{xp}} XP',
  },

  quests: {
    jabs_good_30: {
      description: '30 good jabs',
      description_kids: 'True arrows: land 30 crisp jabs',
    },
    crosses_good_20: {
      description: '20 good crosses',
      description_kids: 'Dragon strike: 20 crisp crosses',
    },
    hooks_20: {
      description: '20 hooks (either hand)',
      description_kids: 'Royal spin: 20 hooks (either hand)',
    },
    punches_100: {
      description: '100 punches today',
      description_kids: 'Castle raid: 100 punches today',
    },
    good_punches_50: {
      description: '50 good punches today',
      description_kids: 'Kingdom treasure: 50 crisp punches today',
    },
    rounds_3: {
      description: 'Complete 3 rounds',
      description_kids: 'Quest for the crown: complete 3 rounds',
    },
    guard_80_round: {
      description: 'Finish a round with average guard ≥ 80',
      description_kids: 'Defend the castle: guard ≥ 80 in a round',
    },
    base_80_round: {
      description: 'Finish a round with average base ≥ 80',
      description_kids: 'Roots of stone: base ≥ 80 in a round',
    },
  },

  badges: {
    locked: 'Locked — {{description}}',
    first_session: {
      name: 'First Session',
      name_kids: 'First Adventure',
      description: 'Complete your first workout',
    },
    punches_100: {
      name: '100 Punches',
      description: 'Land 100 punches in total',
    },
    punches_1000: {
      name: '1000 Punches',
      description: 'Land 1000 punches in total',
    },
    iron_guard: {
      name: 'Iron Guard',
      name_kids: 'Castle Shield',
      description: 'Average guard ≥ 90 in a session',
    },
    perfect_session: {
      name: 'Perfect Session',
      name_kids: 'Enchanted Round',
      description: 'A round with guard and base ≥ 90',
    },
    streak_7: {
      name: '7 Days in a Row',
      name_kids: '7-Day Flame',
      description: 'Train 7 days in a row',
    },
    streak_30: {
      name: '30 Days in a Row',
      name_kids: '30-Day Flame',
      description: 'Train 30 days in a row',
    },
    full_arsenal: {
      name: 'Full Arsenal',
      name_kids: 'Royal Arsenal',
      description: 'Land all 6 punch types in one session',
    },
  },

  ranks: {
    bronze: 'Bronze Belt',
    bronze_kids: 'Bronze Crown',
    silver: 'Silver Belt',
    silver_kids: 'Silver Crown',
    gold: 'Gold Belt',
    gold_kids: 'Gold Crown',
    champion: 'Champion',
    champion_kids: 'Ring Royalty',
  },

  punchType: {
    jab: 'Jab',
    cross: 'Cross',
    lead_hook: 'Lead Hook',
    rear_hook: 'Rear Hook',
    lead_uppercut: 'Lead Upper',
    rear_uppercut: 'Rear Upper',
  },

  quality: {
    good: 'Good',
    fair: 'Ok',
    poor: 'Weak',
  },

  training: {
    round: 'Round {{number}}',
    startTraining: 'Start training',
    endRound: 'End round',
    finish: 'Finish',
    betweenRounds: 'Between rounds',
    punches: 'punches',
    guard: 'Guard',
    base: 'Base',
    voiceOn: 'Voice coach on',
    voiceSpeaking: 'Voice coach on, speaking',
    voiceOff: 'Voice coach off',
  },

  stance: {
    orthodox: 'Orthodox',
    southpaw: 'Southpaw',
  },

  camera: {
    switch: 'Switch camera',
    error: {
      generic: 'Could not access the camera.',
      insecureContext:
        'Could not access the camera because the connection is not secure. Open the app over HTTPS or on localhost.',
      permissionDenied: 'Camera permission denied. Enable it in your browser settings.',
      notFound: 'No camera was found on this device.',
      inUse: 'The camera is in use by another app. Close it and try again.',
      overconstrained: 'These camera settings are not supported. Reload the page.',
    },
  },

  status: {
    cameraBlocked: 'Camera blocked',
    startFailed: 'Could not start',
    retry: 'Try again',
    loadingModel: 'Loading model...',
    stepIntoFrame: 'Step into the camera frame',
    modelLoadError: 'Failed to load the pose model: {{detail}}',
    detectionError: 'Pose detection failed: {{detail}}',
  },

  coach: {
    title: 'AI Coach',
    loadingRound: 'Coach is reviewing the round...',
    loadingSession: 'Coach is reviewing your workout...',
    unavailableRound: 'AI coach is unavailable right now — keep training!',
    unavailableSession: 'AI coach is unavailable — check the metrics above.',
  },

  summary: {
    title: 'Session complete',
    roundsOne: 'round',
    roundsOther: 'rounds',
    duration: '{{minutes}}min {{seconds}}s',
    mode: 'shadow boxing',
    xpPunches: 'punches',
    xpRoundBonus: 'round bonus',
    xpQuests: 'quests',
    levelUp: 'Level up! LVL {{from}} → {{to}}',
    guard: 'Guard',
    base: 'Base',
    punches: 'Punches',
    punchDistribution: 'Punch breakdown',
    workOn: 'Points to work on',
    highlights: 'Highlights',
    newBadgeOne: 'New achievement',
    newBadgeOther: 'New achievements',
    todaysQuests: 'Today’s quests',
    trainAgain: 'Train again',
    home: 'Home',
  },

  error: {
    title: 'Oops, something went wrong',
    message:
      'We hit an unexpected problem during training. Reload the page to keep going — today’s progress is safe, you just restart the round.',
    reload: 'Reload',
    gloveAlt: 'Boxing glove',
  },

  /**
   * Voice-coach phrases. `src/engine/CoachingRules.ts` picks one of these
   * keys per rule; the engine never sees the text itself.
   */
  coaching: {
    guard: {
      critical: {
        raiseGuard: 'Hands up!',
        protectFace: 'Protect your face!',
        handsOnChin: 'Hands on your chin!',
      },
      handHeight: {
        handsHigher: 'Hands higher, protect your face!',
        keepHandsUp: 'Keep those hands up',
        guardDropping: 'Your guard is slipping',
      },
      elbowTuck: {
        elbowsIn: 'Elbows in tight!',
        tuckElbows: 'Tuck those elbows!',
      },
      chinTuck: {
        chinDown: 'Chin down!',
        protectChin: 'Protect your chin!',
      },
    },
    base: {
      critical: {
        fixBase: 'Fix your base!',
        adjustFeet: 'Adjust your footwork!',
      },
      footWidth: {
        widerStance: 'Widen your stance!',
        shoulderWidth: 'Feet shoulder-width apart!',
      },
      kneeFlex: {
        bendKnees: 'Bend your knees!',
        moreKneeBend: 'More bend in the knees!',
      },
      weight: {
        distributeWeight: 'Spread your weight better!',
        balanceWeight: 'Balance the weight between your feet!',
      },
    },
    punch: {
      good: {
        goodPunch: 'Good punch!',
        niceOne: 'Nice one!',
        solidShot: 'Solid shot!',
      },
      fair: {
        snapItBack: 'Snap that hand back faster',
        handBackFaster: 'Bring the hand back!',
      },
      poor: {
        extendMore: 'Extend the arm more!',
        rotateHips: 'Rotate those hips!',
      },
    },
    form: {
      excellent: {
        greatPosture: 'Great posture, keep it up!',
        doingGreat: 'You are doing great!',
        goodRhythm: 'Good rhythm, keep going!',
      },
    },
  },

  /**
   * Structured session notes. `SessionTracker` returns `{ key, params }`
   * pairs; the UI (and the AI-coach payload) renders them here.
   */
  notes: {
    correction: {
      generic: '{{rule}} ({{count}}x)',
      guardCritical: 'Guard dropped at critical moments ({{count}}x)',
      guardHandHeight: 'Hands fell below the ideal height ({{count}}x)',
      guardElbowTuck: 'Elbows flaring out often ({{count}}x)',
      guardChinTuck: 'Chin left exposed repeatedly ({{count}}x)',
      baseCritical: 'Weak base at critical moments ({{count}}x)',
      baseFootWidth: 'Feet too close together ({{count}}x)',
      baseKneeFlex: 'Knees locked or barely bent ({{count}}x)',
      baseWeight: 'Unbalanced weight distribution ({{count}}x)',
      punchFair: 'Slow hand return to the guard ({{count}}x)',
      punchPoor: 'Not enough arm extension or rotation ({{count}}x)',
    },
    highlight: {
      highScoreStreak: 'Round {{round}}: {{seconds}}s straight with guard and base above 85',
      goodPunches: 'Round {{round}}: {{count}} good-quality punches',
    },
  },

  lesson: {
    title: 'Lesson 1: guard, feet and jab',
    intro:
      'Every movement starts with the feet. The figure shows it, the voice explains it, then you do it.',
    introRepeat: 'If you have not warmed up yet, take 10 easy minutes before you start.',
    duration: 'About {{minutes}} minutes',
    start: 'Start lesson',
    pause: 'Pause',
    resume: 'Resume',
    next: 'Skip ahead',
    previous: 'Go back',
    quit: 'Leave lesson',
    left: 'Left',
    blockOf: 'Part {{current}} of {{total}}',
    done: 'Lesson complete',
    doneBody: 'What felt easier today?',
    again: 'Do it again',
    home: 'Home',
    safety:
      'Stop if it hurts. Nobody gets hit in the head, not even as a joke.',
    lead: {
      label: 'Which foot goes in front?',
      left: 'Left (right-handed)',
      right: 'Right (left-handed)',
    },
    camera: {
      label: 'Camera',
      on: 'Check with the camera',
      off: 'Voice and figure only',
      place: 'Phone upright at waist height, about 2.5 metres away. Show your whole body, feet included.',
      starting: 'Getting the camera ready',
      problem: 'The camera did not open. The lesson goes on with voice and figure.',
    },
    view: {
      front: 'Front, as in a mirror',
      side: 'Side',
      top: 'Your feet from above',
      topHint: 'Bigger dot: more weight. Hollow heel: off the floor.',
    },
    feet: {
      title: 'Feet',
      start: 'Start',
      lead: 'Lead foot',
      rear: 'Rear foot',
      end: 'End',
    },
    hands: 'Hands',
    step: {
      feet: 'Feet',
      knees: 'Knees',
      hands: 'Hands',
      chin: 'Chin',
      base: 'Base',
      leave: 'Leave',
      follow: 'Follow',
      guard: 'Guard',
      reach: 'Reach',
      touch: 'Touch',
      back: 'Return',
      rearSide: 'Weight back',
      leadSide: 'Weight forward',
    },
    move: {
      guard: {
        title: 'Guard and base',
        hands: 'Hands at your face, elbows in and chin down.',
        feet: {
          start: 'One foot ahead and one behind, a little wider than your shoulders.',
          lead: 'Flat on the floor, pointing slightly inwards.',
          rear: 'On the ball of the foot, heel up.',
          end: 'Weight shared between both feet.',
          voice:
            'Feet first. One ahead, one behind, a little wider than your shoulders. Rear heel up.',
        },
        steps: {
          feet: 'Feet: one ahead and one behind, a little wider than your shoulders.',
          knees: 'Knees bent, weight shared and rear heel up.',
          hands: 'Hands at your face and elbows in. The feet do not change.',
          chin: 'Chin down, eyes forward. Steady base.',
        },
      },
      stepForward: {
        title: 'Step forward and back',
        hands: 'Your hands stay at your face the whole time.',
        feet: {
          start: 'Start in your base.',
          lead: 'Going forward, it moves first.',
          rear: 'Going back, it moves first.',
          end: 'The other foot travels the same distance, and the base stays the same.',
          voice:
            'Feet: going forward, the lead foot moves first. Going back, the rear foot does. The other one follows, never touching, never crossing.',
        },
        steps: {
          base: 'Base set, knees bent and hands at your face.',
          leave: 'The lead foot goes first, one short step.',
          follow: 'The rear foot follows the same distance.',
          back: 'To return, the rear foot goes first. The lead foot follows.',
        },
      },
      stepSide: {
        title: 'Step to the side',
        hands: 'Your hands stay at your face the whole time.',
        feet: {
          start: 'Start in your base.',
          lead: 'Towards its own side, it moves first.',
          rear: 'Towards the other side, it moves first.',
          end: 'The other foot travels the same distance, and the base stays the same.',
          voice:
            'Feet: the foot closest to where you are going moves first. The other one follows, never touching, never crossing.',
        },
        steps: {
          base: 'Base set, knees bent and hands at your face.',
          leave: 'The lead foot opens first, one short step.',
          follow: 'The rear foot follows the same distance.',
          back: 'To return, the rear foot goes first. The lead foot follows.',
        },
      },
      jab: {
        title: 'Jab on the spot',
        hands: 'Extend your lead arm at chin height, turn the fist at the end and bring it back to your face.',
        feet: {
          start: 'Start in your base.',
          lead: 'It stays put, flat on the floor.',
          rear: 'It stays put, heel up.',
          end: 'The base ends exactly as it started.',
          voice:
            'Feet: in this jab they stay put. Lead foot on the floor, rear heel up.',
        },
        steps: {
          guard: 'Base set and hands at your face. The feet will not move.',
          reach: 'Extend your lead arm in a straight line. Feet still.',
          touch: 'Turn the fist at the end. The other hand stays at your face, and the feet stay down.',
          back: 'The hand goes straight back to your face. The base does not change.',
        },
      },
      jabStep: {
        title: 'Jab with a step',
        hands: 'The arm extends with the step and goes straight back to your face.',
        feet: {
          start: 'Start in your base.',
          lead: 'Takes a short step forward together with the jab.',
          rear: 'Follows the same distance without touching the lead foot.',
          end: 'The base is the same, one step ahead.',
          voice:
            'Feet: the lead foot steps forward with the jab. The rear foot follows the same distance and never touches it.',
        },
        steps: {
          guard: 'Base set and hands at your face. This time the feet will move.',
          reach: 'The lead foot goes forward together with the arm.',
          touch: 'The lead foot lands as the fist arrives. The other hand stays at your face.',
          back: 'The hand returns and the rear foot follows. Then, to go back, the rear foot moves first.',
        },
      },
      cross: {
        title: 'Cross',
        hands: 'The rear arm extends at chin height. The lead hand stays at your face.',
        feet: {
          start: 'Start in your base.',
          lead: 'It stays put.',
          rear: 'Turns on the ball, heel going out, without leaving its place.',
          end: 'The rear foot turns back, and the base stays the same.',
          voice:
            'Feet: the lead foot stays. The rear foot turns on its ball together with the hip, without leaving its place.',
        },
        steps: {
          guard: 'Base set and hands at your face.',
          reach: 'Turn the rear foot on its ball. Hip and arm go with it.',
          touch: 'Arm straight, weight moving to the lead foot. The other hand stays at your face.',
          back: 'The hand returns to your face, and the rear foot turns back.',
        },
      },
      slip: {
        title: 'Slip',
        hands: 'Hands stay at your face. The head only just leaves the line.',
        feet: {
          start: 'Start in your base.',
          lead: 'It stays put and turns a little on its ball.',
          rear: 'It stays put and turns a little on its ball.',
          end: 'The weight is shared again.',
          voice:
            'Feet: both stay put and only turn a little. Bend your knees and move your weight to the side you slip to.',
        },
        steps: {
          base: 'Base set, knees bent and hands at your face.',
          rearSide: 'Bend your knees and move your weight to the rear foot. The head goes with it.',
          leadSide: 'Now the weight moves to the lead foot. The feet do not walk.',
          back: 'Come back to the centre with the weight shared.',
        },
      },
    },
    call: {
      freeze: 'Freeze!',
      jab: 'Jab!',
      jabStep: 'Step and jab!',
      cross: 'Cross!',
      slip: 'Slip!',
      seven: 'Seven!',
      sevenTwo: 'Seven, two!',
      sevenTwoSlip: 'Seven, two, slip!',
      forward: 'Forward!',
      backward: 'Back!',
      left: 'Left!',
      right: 'Right!',
    },
    block: {
      tag: {
        title: 'Warm-up: tag',
        say: 'Warm-up. Play an easy game of tag and keep your feet moving.',
      },
      copy: {
        title: 'Warm-up: copy your partner',
        say: 'One leads, the other copies: high knees, arm circles, side steps.',
      },
      balance: {
        title: 'Warm-up: balance',
        say: 'Stand on one foot with the knee bent. Change feet every ten seconds.',
      },
      landing: {
        title: 'Warm-up: soft landing',
        say: 'Small jumps, landing on the balls of your feet with bent knees, no noise.',
      },
      freeze: {
        title: 'Your turn: freeze in guard',
        say: 'Move your feet. When I say freeze, hold your guard.',
      },
      walk: {
        title: 'Your turn: steps forward and back',
        say: 'Your turn. I say where, and you step without crossing your feet.',
      },
      walkSide: {
        title: 'Your turn: steps to the side',
        say: 'Now to the sides. The foot closest to that side moves first.',
      },
      jab: {
        title: 'Your turn: ten jabs on the spot',
        say: 'Your turn. Face the camera in your guard, with your feet in the picture. One jab per call.',
      },
      jabStep: {
        title: 'Your turn: jab with a step',
        say: 'Now with a step. Lead foot and jab together, then back to your base.',
      },
      pads: {
        title: 'Pads: jab only',
        say: 'Pads. Touch lightly, three out of ten, and bring the hand back to your face.',
      },
      shadow: {
        title: 'Shadow round',
        say: 'Shadow round. Listen for the call and answer it.',
      },
      rest: {
        title: 'Rest',
        say: 'Rest. Breathe deeply.',
      },
      game: {
        title: 'Game: light touch',
        say: 'Game. Touch the other one’s shoulder or knee, open hand, lightly. The face does not count.',
      },
      calm: {
        title: 'Cool-down',
        say: 'Breathe slowly and shake your arms loose. What felt easier today?',
      },
    },
    remind: {
      feet: 'Check your feet: wide base, never crossed.',
      soon: 'Ten seconds.',
    },
    verdict: {
      ok: 'Good!',
      none: 'I did not see the punch. Reach all the way.',
      hand: 'That was the other hand. Use the lead one.',
      type: 'That was another punch. Go in a straight line.',
      guardDrop: 'Keep the other hand at your face.',
      noReturn: 'Bring the hand back to your face.',
      feetCrossed: 'Uncross your feet.',
      feetNarrow: 'Feet further apart.',
      feetSquare: 'One foot ahead of the other.',
      unseenBody: 'I could not see it. Show your whole body.',
      unseenFeet: 'I could not see your feet.',
      unseenUnsure: 'I could not see that one well.',
      count: '{{ok}} good, {{fix}} to fix, {{unseen}} not seen',
    },
    accuracy: {
      title: 'Measure the feedback',
      open: 'Measure the feedback (about 7 minutes)',
      ungraded: 'Feedback is not graded yet. First measure whether it gets you right.',
      graded: 'The feedback passed the test with you.',
      body: 'The voice calls 20 times and you always do what is written. If the app is wrong more than once in 20, it gives no grade.',
      privacy: 'No image is recorded or leaves this device.',
      adultOnly: 'Mistakes on purpose are for an adult to record.',
      begin: 'Start',
      stop: 'Stop',
      progress: '{{done}} of {{total}}',
      passed: 'Passed',
      failed: 'Did not pass',
      pending: 'Not measured yet',
      result: 'Approved {{ok}}, corrected {{fix}}, did not see {{unseen}}',
      export: 'Save the body points (no image)',
      run: {
        right: 'Throw 20 good jabs',
        still: 'Stand still in your guard',
        guardDrop: 'Jab with the other hand down',
        noReturn: 'Jab and leave the hand out for a second',
        feetNarrow: 'Jab with your feet together',
      },
    },
  },
} as const;

export default en;
