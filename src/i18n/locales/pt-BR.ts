/**
 * Brazilian Portuguese resource bundle.
 *
 * Must stay key-for-key identical to `./en.ts` — the parity test in
 * `src/i18n/__tests__/locales.test.ts` fails the build on drift, in either
 * direction, and also checks that `{{placeholders}}` match per key.
 *
 * Theme axis: base key = `adult` skin, `_kids` suffix = Arcade Royale skin.
 */
const ptBR = {
  app: {
    name: 'Boxing AI',
  },

  language: {
    en: 'Inglês',
    ptBR: 'Português (Brasil)',
    switchTo: 'Mudar idioma para {{language}}',
    label: 'Idioma',
  },

  header: {
    back: 'Voltar',
    settings: 'Configurações',
    switchProfile: 'Trocar de perfil (ativo: {{name}})',
  },

  home: {
    tagline: 'Seu instrutor virtual de boxe',
    tagline_kids: 'Sua arena arcade de boxe',
    greeting: 'E aí, {{name}} — pronto para treinar?',
    greeting_kids: 'Olá, {{name}}! Pronta para a aventura de hoje?',
    roundKicker: 'Próximo round',
    roundPrompt: 'Pronto para o próximo round?',
    roundPrompt_kids: 'A arena está esperando.',
    roundSub: 'Ajuste sua base, fique no enquadramento e comece.',
    prepTitle: 'Antes do sino',
    setupHint: 'Posicione o celular num tripé a ~2m de distância',
    setupFrame: 'Entre no enquadramento da câmera',
    streakDaysOne: 'dia seguido',
    streakDaysOther: 'dias seguidos',
    quests: 'Missões',
    cornerTitle: 'Seu canto',
    modesTitle: 'Modos',
    viewProgress: 'Abrir diário de treino',
    startTraining: 'Começar round',
    modeShadowTitle: 'Shadow',
    modeShadowDescription: 'Treino livre',
    modeTechniqueTitle: 'Técnica',
    modeTechniqueDescription: 'Aula guiada',
    questsAllDone: 'Missões de hoje completas — volte amanhã para 3 novas!',
    questsAllDone_kids:
      'O reino está a salvo por hoje — volte amanhã para 3 novas aventuras!',
  },

  profiles: {
    title: 'Quem vai treinar?',
    subtitle: 'Cada perfil tem seu próprio nível, histórico e tema.',
    activeProfile: 'Perfil ativo',
    chooseCorner: 'Escolha o seu canto',
    readyForNextRound: 'Pronto para o próximo round, {{name}}',
    continueTraining: 'Continuar treinando',
    newProfile: 'Novo perfil',
    createProfile: 'Criar perfil',
    editProfile: 'Editar perfil',
    editProfileNamed: 'Editar perfil {{name}}',
    trainAs: 'Treinar como {{name}}',
    trainAsKid: 'Treinar como {{name}} (modo kids)',
    name: 'Nome',
    namePlaceholder: 'Como te chamamos no ringue?',
    avatar: 'Avatar',
    avatarOption: 'Avatar {{emoji}}',
    kidsMode: 'Modo kids 👑',
    kidsModeHint: 'Tema Arcade Royale + missões em modo aventura',
    save: 'Salvar',
    createAndTrain: 'Criar e treinar',
    cancel: 'Cancelar',
    delete: 'Excluir perfil',
    deleteConfirm: 'Tocar de novo para confirmar exclusão',
    deleteHint:
      'Excluir o perfil não apaga o histórico de treinos salvo neste aparelho — ele apenas deixa de aparecer.',
  },

  progress: {
    title: 'Registro de progresso',
    total: 'Total',
    trainingLog: 'Diário de treino',
    summary: 'Resumo do treino',
    recentRounds: 'Rounds recentes',
    scoreHistory: 'Histórico de score',
    nextQuest: 'Próxima missão',
    questsToday: '{{done}}/{{total}} hoje',
    achievements: 'Conquistas',
    weeklyTitle: 'Últimos 7 dias · score médio',
    xpBarLabel: 'Progresso de XP no nível',
    totalSessions: 'Sessões',
    totalRounds: 'Rounds',
    totalPunches: 'Golpes',
    streak: 'Sequência',
    logged: 'Registrado no ringue',
    roundsRecord: 'Rounds concluídos',
    punchesThrown: 'Golpes aplicados',
    roundRecord: 'Registro do round',
    completed: 'Concluído',
    passed: 'Aprovado',
    belowThreshold: 'Abaixo do limite',
    notAttempted: 'Não tentado',
    emptyTitle: 'Ainda sem histórico',
    emptyBody: 'Treine um round para começar o registro.',
  },

  weekday: {
    sun: 'DOM',
    mon: 'SEG',
    tue: 'TER',
    wed: 'QUA',
    thu: 'QUI',
    fri: 'SEX',
    sat: 'SÁB',
  },

  quest: {
    done: 'concluída',
    xp: '+{{xp}} XP',
  },

  quests: {
    jabs_good_30: {
      description: '30 jabs bons',
      description_kids: 'Flechas certeiras: acerte 30 jabs caprichados',
    },
    crosses_good_20: {
      description: '20 crosses bons',
      description_kids: 'Golpe do dragão: 20 crosses caprichados',
    },
    hooks_20: {
      description: '20 hooks (qualquer mão)',
      description_kids: 'Giro real: 20 hooks (qualquer mão)',
    },
    punches_100: {
      description: '100 golpes no dia',
      description_kids: 'Invasão ao castelo: 100 golpes no dia',
    },
    good_punches_50: {
      description: '50 golpes bons no dia',
      description_kids: 'Tesouro do reino: 50 golpes caprichados no dia',
    },
    rounds_3: {
      description: 'Complete 3 rounds',
      description_kids: 'Jornada da coroa: complete 3 rounds',
    },
    guard_80_round: {
      description: 'Feche um round com guarda média ≥ 80',
      description_kids: 'Defenda o castelo: guarda ≥ 80 no round',
    },
    base_80_round: {
      description: 'Feche um round com base média ≥ 80',
      description_kids: 'Raízes de pedra: base ≥ 80 no round',
    },
  },

  badges: {
    locked: 'Bloqueada — {{description}}',
    first_session: {
      name: 'Primeira Sessão',
      name_kids: 'Primeira Aventura',
      description: 'Complete seu primeiro treino',
    },
    punches_100: {
      name: '100 Golpes',
      description: 'Acumule 100 golpes no total',
    },
    punches_1000: {
      name: '1000 Golpes',
      description: 'Acumule 1000 golpes no total',
    },
    iron_guard: {
      name: 'Guarda de Ferro',
      name_kids: 'Escudo do Castelo',
      description: 'Guarda média ≥ 90 numa sessão',
    },
    perfect_session: {
      name: 'Sessão Perfeita',
      name_kids: 'Round Encantado',
      description: 'Um round com guarda e base ≥ 90',
    },
    streak_7: {
      name: '7 Dias Seguidos',
      name_kids: 'Chama de 7 Dias',
      description: 'Treine 7 dias consecutivos',
    },
    streak_30: {
      name: '30 Dias Seguidos',
      name_kids: 'Chama de 30 Dias',
      description: 'Treine 30 dias consecutivos',
    },
    full_arsenal: {
      name: 'Arsenal Completo',
      name_kids: 'Arsenal Real',
      description: 'Acerte os 6 tipos de golpe numa mesma sessão',
    },
  },

  ranks: {
    bronze: 'Cinturão Bronze',
    bronze_kids: 'Coroa de Bronze',
    silver: 'Cinturão Prata',
    silver_kids: 'Coroa de Prata',
    gold: 'Cinturão Ouro',
    gold_kids: 'Coroa de Ouro',
    champion: 'Campeão',
    champion_kids: 'Rainha do Ringue',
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
    good: 'Bom',
    fair: 'Ok',
    poor: 'Fraco',
  },

  training: {
    round: 'Round {{number}}',
    startTraining: 'Iniciar treino',
    endRound: 'Encerrar round',
    finish: 'Finalizar',
    betweenRounds: 'Intervalo',
    punches: 'golpes',
    guard: 'Guarda',
    base: 'Base',
    voiceOn: 'Coach de voz ativo',
    voiceSpeaking: 'Coach de voz ativo, falando',
    voiceOff: 'Coach de voz desativado',
  },

  stance: {
    orthodox: 'Ortodoxa',
    southpaw: 'Canhota',
  },

  camera: {
    switch: 'Alternar câmera',
    error: {
      generic: 'Não foi possível acessar a câmera.',
      insecureContext:
        'Não foi possível acessar a câmera porque a conexão não é segura. Acesse via HTTPS ou localhost.',
      permissionDenied: 'Permissão de câmera negada. Habilite nas configurações do navegador.',
      notFound: 'Nenhuma câmera foi encontrada neste dispositivo.',
      inUse: 'Câmera em uso por outro aplicativo. Feche e tente novamente.',
      overconstrained: 'Configurações de câmera não suportadas. Recarregue a página.',
    },
  },

  status: {
    cameraBlocked: 'Câmera bloqueada',
    startFailed: 'Não foi possível iniciar',
    retry: 'Tentar de novo',
    loadingModel: 'Carregando modelo...',
    stepIntoFrame: 'Entre no enquadramento da câmera',
    modelLoadError: 'Erro ao carregar modelo de pose: {{detail}}',
    detectionError: 'Erro na detecção de pose: {{detail}}',
  },

  coach: {
    title: 'Coach IA',
    loadingRound: 'Coach analisando o round...',
    loadingSession: 'Coach analisando seu treino...',
    unavailableRound: 'Coach IA indisponível agora — segue o treino!',
    unavailableSession: 'Coach IA indisponível — confira as métricas acima.',
  },

  summary: {
    title: 'Sessão concluída',
    roundsOne: 'round',
    roundsOther: 'rounds',
    duration: '{{minutes}}min {{seconds}}s',
    mode: 'shadow boxing',
    xpPunches: 'golpes',
    xpRoundBonus: 'bônus de round',
    xpQuests: 'missões',
    levelUp: 'Subiu de nível! LVL {{from}} → {{to}}',
    guard: 'Guarda',
    base: 'Base',
    punches: 'Golpes',
    punchDistribution: 'Distribuição de golpes',
    workOn: 'Pontos para trabalhar',
    highlights: 'Destaques',
    newBadgeOne: 'Nova conquista',
    newBadgeOther: 'Novas conquistas',
    todaysQuests: 'Missões de hoje',
    trainAgain: 'Treinar de novo',
    home: 'Início',
  },

  error: {
    title: 'Ops, algo deu errado',
    message:
      'Encontramos um problema inesperado durante o treino. Recarregue a página para continuar — seu progresso de hoje não some, é só recomeçar o round.',
    reload: 'Recarregar',
    gloveAlt: 'Luva de boxe',
  },

  coaching: {
    guard: {
      critical: {
        raiseGuard: 'Levanta a guarda!',
        protectFace: 'Protege o rosto!',
        handsOnChin: 'Mãos no queixo!',
      },
      handHeight: {
        handsHigher: 'Mãos mais altas, protege o rosto!',
        keepHandsUp: 'Mantém as mãos altas',
        guardDropping: 'Guarda tá caindo um pouco',
      },
      elbowTuck: {
        elbowsIn: 'Cotovelos junto ao corpo!',
        tuckElbows: 'Cola os cotovelos!',
      },
      chinTuck: {
        chinDown: 'Abaixa o queixo!',
        protectChin: 'Protege o queixo!',
      },
    },
    base: {
      critical: {
        fixBase: 'Corrige a base!',
        adjustFeet: 'Ajusta a posição dos pés!',
      },
      footWidth: {
        widerStance: 'Abre mais os pés!',
        shoulderWidth: 'Pés na largura dos ombros!',
      },
      kneeFlex: {
        bendKnees: 'Flexiona os joelhos!',
        moreKneeBend: 'Dobra mais os joelhos!',
      },
      weight: {
        distributeWeight: 'Distribui o peso melhor!',
        balanceWeight: 'Equilibra o peso entre os pés!',
      },
    },
    punch: {
      good: {
        goodPunch: 'Bom golpe!',
        niceOne: 'Mandou bem!',
        solidShot: 'Golpe firme!',
      },
      fair: {
        snapItBack: 'Retorna a mão mais rápido',
        handBackFaster: 'Traz a mão de volta!',
      },
      poor: {
        extendMore: 'Estende mais o braço!',
        rotateHips: 'Gira mais o quadril!',
      },
    },
    form: {
      excellent: {
        greatPosture: 'Postura excelente, continua assim!',
        doingGreat: 'Tá mandando bem!',
        goodRhythm: 'Ritmo bom, continua!',
      },
    },
  },

  notes: {
    correction: {
      generic: '{{rule}} ({{count}}x)',
      guardCritical: 'Guarda baixa em momentos críticos ({{count}}x)',
      guardHandHeight: 'Mãos caíram da altura ideal ({{count}}x)',
      guardElbowTuck: 'Cotovelos abertos com frequência ({{count}}x)',
      guardChinTuck: 'Queixo exposto recorrentemente ({{count}}x)',
      baseCritical: 'Base fraca em momentos críticos ({{count}}x)',
      baseFootWidth: 'Pés fechados demais ({{count}}x)',
      baseKneeFlex: 'Joelhos travados ou pouco flexionados ({{count}}x)',
      baseWeight: 'Distribuição de peso desbalanceada ({{count}}x)',
      punchFair: 'Retorno da mão à guarda lento ({{count}}x)',
      punchPoor: 'Extensão de braço ou rotação insuficiente ({{count}}x)',
    },
    highlight: {
      highScoreStreak: 'Round {{round}}: {{seconds}}s seguidos com guarda e base acima de 85',
      goodPunches: 'Round {{round}}: {{count}} golpes de boa qualidade',
    },
  },

  lesson: {
    title: 'Aula 1: guarda, pés e jab',
    intro:
      'Cada movimento começa pelos pés. O boneco mostra, a voz explica e depois você faz.',
    introRepeat: 'Se você ainda não se aqueceu, faça 10 minutos leves antes de começar.',
    duration: 'Cerca de {{minutes}} minutos',
    start: 'Começar a aula',
    pause: 'Pausar',
    resume: 'Continuar',
    next: 'Avançar',
    previous: 'Voltar',
    quit: 'Sair da aula',
    left: 'Falta',
    blockOf: 'Parte {{current}} de {{total}}',
    done: 'Aula concluída',
    doneBody: 'O que ficou mais fácil hoje?',
    again: 'Fazer de novo',
    home: 'Início',
    safety:
      'Pare se doer. Ninguém recebe golpe na cabeça, nem de brincadeira.',
    lead: {
      label: 'Qual pé fica na frente?',
      left: 'Esquerdo (destro)',
      right: 'Direito (canhoto)',
    },
    camera: {
      label: 'Câmera',
      on: 'Conferir pela câmera',
      off: 'Só voz e boneco',
      place: 'Celular em pé, na altura da cintura, a uns 2,5 metros. Mostre o corpo inteiro, com os pés.',
      starting: 'Preparando a câmera',
      problem: 'A câmera não abriu. A aula segue com voz e boneco.',
    },
    view: {
      front: 'De frente, como espelho',
      side: 'De lado',
      top: 'Seus pés, vistos de cima',
      topHint: 'Círculo maior: mais peso. Calcanhar vazado: fora do chão.',
    },
    feet: {
      title: 'Pés',
      start: 'Começo',
      lead: 'Pé da frente',
      rear: 'Pé de trás',
      end: 'Fim',
    },
    hands: 'Mãos',
    step: {
      feet: 'Pés',
      knees: 'Joelhos',
      hands: 'Mãos',
      chin: 'Queixo',
      base: 'Base',
      leave: 'Sai',
      follow: 'Acompanha',
      guard: 'Guarda',
      reach: 'Estica',
      touch: 'Toca',
      back: 'Volta',
      rearSide: 'Peso atrás',
      leadSide: 'Peso na frente',
    },
    move: {
      guard: {
        title: 'Guarda e base',
        hands: 'Mãos no rosto, cotovelos fechados e queixo baixo.',
        feet: {
          start: 'Um pé na frente e o outro atrás, um pouco mais abertos que os ombros.',
          lead: 'Inteiro no chão, apontando um pouco para dentro.',
          rear: 'Na ponta, com o calcanhar levantado.',
          end: 'Peso dividido entre os dois pés.',
          voice:
            'Primeiro os pés. Um na frente, o outro atrás, um pouco mais abertos que os ombros. Calcanhar de trás levantado.',
        },
        steps: {
          feet: 'Pés: um na frente e outro atrás, um pouco mais abertos que os ombros.',
          knees: 'Joelhos dobrados, peso dividido e calcanhar de trás levantado.',
          hands: 'Mãos no rosto e cotovelos fechados. Os pés não mudam.',
          chin: 'Queixo baixo, olhando para a frente. Base firme.',
        },
      },
      stepForward: {
        title: 'Passo para frente e para trás',
        hands: 'As mãos ficam no rosto o tempo todo.',
        feet: {
          start: 'Comece na base.',
          lead: 'Para frente, ele sai primeiro.',
          rear: 'Para trás, ele sai primeiro.',
          end: 'O outro pé anda a mesma distância, e a base fica igual.',
          voice:
            'Nos pés: para frente, sai o pé da frente. Para trás, sai o de trás. O outro acompanha, sem juntar e sem cruzar.',
        },
        steps: {
          base: 'Base pronta, joelhos dobrados e mãos no rosto.',
          leave: 'O pé da frente avança primeiro, um passo curto.',
          follow: 'O pé de trás acompanha a mesma distância.',
          back: 'Para voltar, sai primeiro o pé de trás. O da frente acompanha.',
        },
      },
      stepSide: {
        title: 'Passo para o lado',
        hands: 'As mãos ficam no rosto o tempo todo.',
        feet: {
          start: 'Comece na base.',
          lead: 'Para o lado dele, ele sai primeiro.',
          rear: 'Para o outro lado, ele sai primeiro.',
          end: 'O outro pé anda a mesma distância, e a base fica igual.',
          voice:
            'Nos pés: sai primeiro o pé que está mais perto do lado para onde você vai. O outro acompanha, sem juntar e sem cruzar.',
        },
        steps: {
          base: 'Base pronta, joelhos dobrados e mãos no rosto.',
          leave: 'O pé da frente abre primeiro, um passo curto.',
          follow: 'O pé de trás acompanha a mesma distância.',
          back: 'Para voltar, sai primeiro o pé de trás. O da frente acompanha.',
        },
      },
      jab: {
        title: 'Jab parado',
        hands: 'Estique o braço da frente na altura do queixo, gire o punho no fim e volte para o rosto.',
        feet: {
          start: 'Comece na base.',
          lead: 'Não sai do lugar. Fica inteiro no chão.',
          rear: 'Não sai do lugar. Calcanhar levantado.',
          end: 'A base termina igual à do começo.',
          voice:
            'Nos pés: neste jab, eles não saem do lugar. Pé da frente no chão, calcanhar de trás levantado.',
        },
        steps: {
          guard: 'Base pronta e mãos no rosto. Os pés não vão sair do lugar.',
          reach: 'Estique o braço da frente em linha reta. Pés parados.',
          touch: 'Gire o punho no fim. A outra mão fica no rosto, e os pés ficam no chão.',
          back: 'A mão volta direto para o rosto. A base continua igual.',
        },
      },
      jabStep: {
        title: 'Jab com passo',
        hands: 'O braço estica junto com o passo e volta direto para o rosto.',
        feet: {
          start: 'Comece na base.',
          lead: 'Avança um passo curto junto com o jab.',
          rear: 'Acompanha a mesma distância, sem encostar no da frente.',
          end: 'A base fica igual, um passo à frente.',
          voice:
            'Nos pés: o da frente avança junto com o jab. O de trás acompanha a mesma distância, sem juntar.',
        },
        steps: {
          guard: 'Base pronta e mãos no rosto. Desta vez os pés vão andar.',
          reach: 'O pé da frente avança junto com o braço.',
          touch: 'O pé da frente pisa quando o punho chega. A outra mão fica no rosto.',
          back: 'A mão volta e o pé de trás acompanha. Depois, para recuar, sai primeiro o de trás.',
        },
      },
      cross: {
        title: 'Direto',
        hands: 'O braço de trás estica na altura do queixo. A mão da frente fica no rosto.',
        feet: {
          start: 'Comece na base.',
          lead: 'Não sai do lugar.',
          rear: 'Gira na ponta, com o calcanhar para fora, sem sair do lugar.',
          end: 'O pé de trás gira de volta, e a base fica igual.',
          voice:
            'Nos pés: o da frente fica. O de trás gira na ponta, junto com o quadril, sem sair do lugar.',
        },
        steps: {
          guard: 'Base pronta e mãos no rosto.',
          reach: 'Gire o pé de trás na ponta. O quadril e o braço vão junto.',
          touch: 'Braço reto, peso indo para o pé da frente. A outra mão fica no rosto.',
          back: 'A mão volta ao rosto, e o pé de trás gira de volta.',
        },
      },
      slip: {
        title: 'Esquiva',
        hands: 'As mãos ficam no rosto. A cabeça sai só um pouco da linha.',
        feet: {
          start: 'Comece na base.',
          lead: 'Não sai do lugar. Gira um pouco na ponta.',
          rear: 'Não sai do lugar. Gira um pouco na ponta.',
          end: 'O peso volta a ficar dividido.',
          voice:
            'Nos pés: os dois ficam no lugar e só giram um pouco. Dobre os joelhos e passe o peso para o lado da esquiva.',
        },
        steps: {
          base: 'Base pronta, joelhos dobrados e mãos no rosto.',
          rearSide: 'Dobre os joelhos e passe o peso para o pé de trás. A cabeça vai junto.',
          leadSide: 'Agora o peso passa para o pé da frente. Os pés não andam.',
          back: 'Volte ao centro, com o peso dividido.',
        },
      },
    },
    call: {
      freeze: 'Estátua!',
      jab: 'Jab!',
      jabStep: 'Passo e jab!',
      cross: 'Direto!',
      slip: 'Esquiva!',
      seven: 'Sete!',
      sevenTwo: 'Sete, dois!',
      sevenTwoSlip: 'Sete, dois, esquiva!',
      forward: 'Frente!',
      backward: 'Trás!',
      left: 'Esquerda!',
      right: 'Direita!',
    },
    block: {
      tag: {
        title: 'Aquecimento: pega-pega',
        say: 'Aquecimento. Brinquem de pega-pega leve, sem parar de mexer os pés.',
      },
      copy: {
        title: 'Aquecimento: imite o parceiro',
        say: 'Um faz e o outro imita: joelhos altos, giro de braços, passos para o lado.',
      },
      balance: {
        title: 'Aquecimento: equilíbrio',
        say: 'Fique em um pé só, com o joelho dobrado. Troque de pé a cada dez segundos.',
      },
      landing: {
        title: 'Aquecimento: pouso macio',
        say: 'Saltos pequenos, pousando na ponta dos pés e dobrando os joelhos, sem barulho.',
      },
      freeze: {
        title: 'Agora você: estátua na guarda',
        say: 'Mexa os pés. Quando eu disser estátua, congele na guarda.',
      },
      walk: {
        title: 'Agora você: passos para frente e para trás',
        say: 'Agora você. Eu digo o lado, e você anda sem cruzar os pés.',
      },
      walkSide: {
        title: 'Agora você: passos para o lado',
        say: 'Agora para os lados. O pé mais perto do lado sai primeiro.',
      },
      jab: {
        title: 'Agora você: dez jabs parados',
        say: 'Agora você. Fique de frente para a câmera, na guarda, com os pés aparecendo. Um jab a cada chamada.',
      },
      jabStep: {
        title: 'Agora você: jab com passo',
        say: 'Agora com passo. Pé da frente e jab juntos, e volte para a base.',
      },
      pads: {
        title: 'Aparadores: só jab',
        say: 'Aparadores. Toque leve, três de dez, e volte a mão ao rosto.',
      },
      shadow: {
        title: 'Round no ar',
        say: 'Round no ar. Ouça a chamada e responda.',
      },
      rest: {
        title: 'Descanso',
        say: 'Descanso. Respire fundo.',
      },
      game: {
        title: 'Jogo: toque leve',
        say: 'Jogo. Toque o ombro ou o joelho do outro com a mão aberta e leve. O rosto não vale.',
      },
      calm: {
        title: 'Volta à calma',
        say: 'Respire devagar e solte os braços. O que ficou mais fácil hoje?',
      },
    },
    remind: {
      feet: 'Olhe os pés: base aberta, sem cruzar.',
      soon: 'Dez segundos.',
    },
    verdict: {
      ok: 'Certo!',
      none: 'Não vi o golpe. Estique até o fim.',
      hand: 'Foi a outra mão. Use a da frente.',
      type: 'Saiu outro golpe. Estique em linha reta.',
      guardDrop: 'Deixe a outra mão no rosto.',
      noReturn: 'Volte a mão para o rosto.',
      feetCrossed: 'Descruze os pés.',
      feetNarrow: 'Abra mais os pés.',
      feetSquare: 'Um pé na frente do outro.',
      unseenBody: 'Não consegui ver. Mostre o corpo inteiro.',
      unseenFeet: 'Não consegui ver seus pés.',
      unseenUnsure: 'Não consegui ver bem este.',
      count: '{{ok}} certos, {{fix}} para corrigir, {{unseen}} que não vi',
    },
    accuracy: {
      title: 'Medir a correção',
      open: 'Medir a correção (uns 7 minutos)',
      ungraded: 'A correção ainda não dá nota. Meça primeiro se ela acerta com você.',
      graded: 'A correção passou no teste com você.',
      body: 'A voz chama 20 vezes e você faz sempre o que está escrito. Se o app errar mais de 1 em 20, ele não dá nota.',
      privacy: 'Nenhuma imagem é gravada nem sai deste aparelho.',
      adultOnly: 'Os erros de propósito são só para um adulto gravar.',
      begin: 'Começar',
      stop: 'Parar',
      progress: '{{done}} de {{total}}',
      passed: 'Passou',
      failed: 'Não passou',
      pending: 'Falta medir',
      result: 'Aprovou {{ok}}, corrigiu {{fix}}, não viu {{unseen}}',
      export: 'Salvar os pontos do corpo (sem imagem)',
      run: {
        right: 'Faça 20 jabs certos',
        still: 'Fique parado na guarda',
        guardDrop: 'Jab com a outra mão caída',
        noReturn: 'Jab sem voltar a mão por um segundo',
        feetNarrow: 'Jab com os pés juntos',
      },
    },
  },
} as const;

export default ptBR;
