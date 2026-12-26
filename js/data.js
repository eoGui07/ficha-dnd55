window.DND55 = (() => {
  const ABILITIES = [
    { id: 'str', name: 'Força', short: 'FOR' },
    { id: 'dex', name: 'Destreza', short: 'DES' },
    { id: 'con', name: 'Constituição', short: 'CON' },
    { id: 'int', name: 'Inteligência', short: 'INT' },
    { id: 'wis', name: 'Sabedoria', short: 'SAB' },
    { id: 'cha', name: 'Carisma', short: 'CAR' }
  ];

  const SKILLS = [
    { id: 'acrobacia', name: 'Acrobacia', ability: 'dex' },
    { id: 'adestrar_animais', name: 'Adestrar Animais', ability: 'wis' },
    { id: 'arcanismo', name: 'Arcanismo', ability: 'int' },
    { id: 'atletismo', name: 'Atletismo', ability: 'str' },
    { id: 'atuacao', name: 'Atuação', ability: 'cha' },
    { id: 'enganacao', name: 'Enganação', ability: 'cha' },
    { id: 'furtividade', name: 'Furtividade', ability: 'dex' },
    { id: 'historia', name: 'História', ability: 'int' },
    { id: 'intimidacao', name: 'Intimidação', ability: 'cha' },
    { id: 'intuicao', name: 'Intuição', ability: 'wis' },
    { id: 'investigacao', name: 'Investigação', ability: 'int' },
    { id: 'medicina', name: 'Medicina', ability: 'wis' },
    { id: 'natureza', name: 'Natureza', ability: 'int' },
    { id: 'percepcao', name: 'Percepção', ability: 'wis' },
    { id: 'persuasao', name: 'Persuasão', ability: 'cha' },
    { id: 'prestidigitacao', name: 'Prestidigitação', ability: 'dex' },
    { id: 'religiao', name: 'Religião', ability: 'int' },
    { id: 'sobrevivencia', name: 'Sobrevivência', ability: 'wis' }
  ];

  const ALL_SKILL_IDS = SKILLS.map(s => s.id);

  const XP_TABLE = [
    0, 300, 900, 2700, 6500,
    14000, 23000, 34000, 48000, 64000,
    85000, 100000, 120000, 140000, 165000,
    195000, 225000, 265000, 305000, 355000
  ];

  const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

  const WEAPON_MASTERIES = [
    { id: 'nenhuma', name: 'Nenhuma', desc: 'Sem maestria ativa.' },
    { id: 'atrasar', name: 'Atrasar (Slow)', desc: 'Ao acertar, reduz o deslocamento do alvo em 3m até o início do seu próximo turno.' },
    { id: 'derrubar', name: 'Derrubar (Topple)', desc: 'Ao acertar, alvo faz TR de CON (CD 8 + Bônus Prof + Mod Ataque) ou cai Caído.' },
    { id: 'empurrar', name: 'Empurrar (Push)', desc: 'Ao acertar, empurra criatura Grande ou menor até 3m para longe.' },
    { id: 'fenda', name: 'Fenda (Cleave)', desc: '1x/turno ao acertar, faz um ataque extra em outra criatura a 1,5m (sem somar mod no dano).' },
    { id: 'irritar', name: 'Irritar (Vex)', desc: 'Ao acertar e causar dano, você tem Vantagem no próximo ataque contra o alvo até o fim do seu próximo turno.' },
    { id: 'passar_de_raspao', name: 'De Raspão (Graze)', desc: 'Ao errar o ataque, ainda causa dano igual ao modificador do atributo usado.' },
    { id: 'rapidez', name: 'Rapidez / Corte (Nick)', desc: 'O ataque extra da propriedade Leve pode ser feito como parte da Ação de Ataque (1x/turno), liberando sua Ação Bônus.' },
    { id: 'seiva', name: 'Minar (Sap)', desc: 'Ao acertar, o alvo tem Desvantagem na próxima jogada de ataque antes do início do seu próximo turno.' }
  ];

  const ORIGIN_FEATS = [
    { id: 'alerta', name: 'Alerta', desc: 'Soma Bônus de Proficiência na Iniciativa e pode trocar de iniciativa com um aliado voluntário.' },
    { id: 'artifice', name: 'Artífice (Crafter)', desc: 'Proficiência com 3 ferramentas de artesão, 20% de desconto em itens não mágicos e criação rápida.' },
    { id: 'atacante_selvagem', name: 'Atacante Selvagem', desc: '1x/turno ao acertar com arma, rola os dados de dano duas vezes e escolhe o maior resultado.' },
    { id: 'brigao_taverna', name: 'Brigão de Taverna', desc: 'Ataque desarmado causa 1d4 + FOR, rerrola 1 no dano, proficiência com armas improvisadas e empurrão de 1,5m.' },
    { id: 'curandeiro', name: 'Curandeiro', desc: 'Usa kit de curandeiro para curar 1 Dado de Vida + Proficiência do alvo; rerrola 1 em dados de cura.' },
    { id: 'habilidoso', name: 'Habilidoso', desc: 'Ganha proficiência em 3 perícias ou ferramentas à sua escolha.' },
    { id: 'iniciado_clerigo', name: 'Iniciado em Magia (Clérigo)', desc: 'Aprende 2 truques e 1 magia de 1º círculo de Clérigo (1x grátis por Descanso Longo).' },
    { id: 'iniciado_druida', name: 'Iniciado em Magia (Druida)', desc: 'Aprende 2 truques e 1 magia de 1º círculo de Druida (1x grátis por Descanso Longo).' },
    { id: 'iniciado_mago', name: 'Iniciado em Magia (Mago)', desc: 'Aprende 2 truques e 1 magia de 1º círculo de Mago (1x grátis por Descanso Longo).' },
    { id: 'musico', name: 'Músico', desc: 'Proficiência com 3 instrumentos musicais; concede Inspiração Heroica a aliados após descanso.' },
    { id: 'sortudo', name: 'Sortudo', desc: 'Pontos de Sorte iguais ao Bônus de Proficiência para ganhar Vantagem ou impor Desvantagem.' },
    { id: 'vigoroso', name: 'Vigoroso (Tough)', desc: 'PV Máximo aumenta em +2 por nível (já aplicado automaticamente se selecionado).' }
  ];

  // Descrições automáticas para habilidades de classe e traços de espécie
  const FEATURE_DESCRIPTIONS = [
    { key: 'ataque furtivo', dynamic: 'sneak' },
    { key: 'especialista', dynamic: 'expertise' },
    { key: 'gíria de ladrão', desc: 'Você domina a Gíria dos Ladrões (códigos, sinais e mensagens secretas) e aprende 1 idioma extra.' },
    { key: 'maestria de arma', desc: 'Você pode usar a propriedade de Maestria das armas escolhidas. Pode trocar suas escolhas sempre que terminar um Descanso Longo.' },
    { key: 'ação ardilosa', desc: 'No seu turno, pode usar uma Ação Bônus para realizar Disparada (Correr), Desengajar ou Esconder.' },
    { key: 'mira firme', desc: 'Como Ação Bônus, ganha Vantagem na sua próxima jogada de ataque neste turno (só pode usar se não tiver se movido; seu deslocamento vira 0 até o fim do turno).' },
    { key: 'golpe ardiloso', desc: 'Ao causar Ataque Furtivo, pode sacrificar 1d6 de dano para aplicar um efeito: Envenenar (TR CON ou Envenenado por 1 min, requer Kit de Veneno), Tropeço (TR DES ou cai Caído) ou Retirada (move metade do deslocamento sem provocar ataques de oportunidade).' },
    { key: 'esquiva sobrenatural', desc: 'Quando um atacante que você possa ver acertar um ataque em você, use sua Reação para reduzir o dano sofrido pela metade.' },
    { key: 'fúria', desc: 'Ação Bônus: ganha resistência a dano Contundente, Perfurante e Cortante, bônus no dano corpo a corpo com FOR e Vantagem em testes/TR de Força.' },
    { key: 'defesa sem armadura', desc: 'Sem usar armadura, sua CA base inclui o modificador extra da sua classe (calculado automaticamente na ficha).' },
    { key: 'sentido de perigo', desc: 'Vantagem em Testes de Resistência de Destreza contra efeitos que você possa ver (armadilhas, magias de área, etc.).' },
    { key: 'ataque descuidado', desc: 'No seu primeiro ataque do turno, ganha Vantagem em ataques corpo a corpo com FOR até o fim do turno, mas ataques contra você também têm Vantagem até seu próximo turno.' },
    { key: 'ataque extra', desc: 'Sempre que realizar a ação de Ataque no seu turno, você pode fazer dois ataques em vez de um.' },
    { key: 'movimento rápido', desc: 'Seu deslocamento aumenta em +3m enquanto você não estiver usando armadura pesada.' },
    { key: 'inspiração de bardo', desc: 'Ação Bônus: concede um dado de Inspiração a um aliado a até 18m para somar em um teste de d20 falho.' },
    { key: 'versatilidade', desc: 'Soma metade do Bônus de Proficiência (arredondado para baixo) em perícias nas quais não é proficiente (já aplicado automaticamente).' },
    { key: 'conjuração', desc: 'Permite lançar truques e magias usando seu atributo de conjuração (CD e bônus de ataque exibidos na aba Combate).' },
    { key: 'invocações místicas', desc: 'Poderes arcanos concedidos pelo seu patrono que fortalecem truques, sentidos ou dão habilidades extras.' },
    { key: 'magia de pacto', desc: 'Seus espaços de magia de Bruxo são sempre do maior círculo disponível e recuperam totalmente em Descanso Curto ou Longo.' },
    { key: 'canalizar divindade', desc: 'Canaliza poder divino para efeitos especiais da classe e subclasse; recupera usos em Descanso Curto ou Longo.' },
    { key: 'forma selvagem', desc: 'Ação Bônus: transforma-se magicamente em uma besta conhecida, mantendo sua mente e ganhando PV Temporários.' },
    { key: 'feitiçaria inata', desc: 'Ação Bônus (1 min): +1 na CD das suas magias de Feiticeiro e Vantagem em jogadas de ataque mágico.' },
    { key: 'metamagia', desc: 'Gasta Pontos de Feitiçaria para alterar suas magias (acelerar, estender alcance, lançar discretamente, etc.).' },
    { key: 'estilo de luta', desc: 'Especialização de combate (ex: Combate com Duas Armas, Arquearia, Defesa, Duelismo).' },
    { key: 'retomar o fôlego', desc: 'Ação Bônus: recupera 1d10 + seu nível de Guerreiro em Pontos de Vida.' },
    { key: 'surto de ação', desc: 'Ganha uma Ação adicional imediatamente neste turno (recupera em Descanso Curto ou Longo).' },
    { key: 'recuperação arcana', desc: '1x por dia após Descanso Curto, recupera espaços de magia gastos cuja soma dos círculos seja até metade do seu nível de Mago (arredondado para cima).' },
    { key: 'artes marciais', desc: 'Usa DES no lugar de FOR em ataques desarmados e armas de monge, usa o dado de Artes Marciais no dano e pode fazer 1 ataque desarmado como Ação Bônus.' },
    { key: 'foco de monge', desc: 'Pontos de Foco iguais ao nível de Monge (recuperam em Descanso Curto) para Rajada de Golpes, Defesa Paciente e Passo do Vento.' },
    { key: 'defletir ataques', desc: 'Reação: reduz o dano de um ataque sofrido em 1d10 + mod. DES + nível de Monge (pode redirecionar se zerar o dano).' },
    { key: 'golpe atordoante', desc: '1x/turno ao acertar ataque corpo a corpo, gasta 1 Ponto de Foco: alvo faz TR de CON ou fica Atordoado até o início do seu próximo turno.' },
    { key: 'cura pelas mãos', desc: 'Ação Bônus: reserva de cura igual a 5 × nível de Paladino para restaurar PV ou remover a condição Envenenado (5 pontos).' },
    { key: 'destruição divina', desc: 'Ação Bônus ao acertar um ataque corpo a corpo: gasta 1 espaço de magia para causar +2d8 de dano Radiante (+1d8 por círculo acima do 1º).' },
    { key: 'inimigo favorito', desc: 'Você sempre tem Marca do Caçador preparada e pode lançá-la sem gastar espaço de magia (usos recuperam em Descanso Longo).' },
    { key: 'aumento de atributo', desc: 'Aumenta um atributo em +2 (ou dois em +1, até o máximo de 20) ou escolhe um Talento Geral.' },
    { key: 'subclasse', desc: 'Escolha sua subclasse no nível 3 para receber habilidades especializadas (edite o nome da subclasse na aba Perfil).' },
    // Traços de Espécie
    { key: 'engenhoso', desc: 'Sempre que concluir um Descanso Longo, você ganha Inspiração Heroica automaticamente (se já não tiver).' },
    { key: 'habilidoso', desc: 'Você ganha proficiência em uma perícia adicional à sua escolha.' },
    { key: 'versátil', desc: 'Você ganha um Talento de Origem adicional à sua escolha na criação do personagem.' },
    { key: 'visão no escuro', desc: 'Enxerga na penumbra como luz plena e na escuridão como penumbra (em tons de cinza) dentro do alcance indicado.' },
    { key: 'ancestralidade feérica', desc: 'Vantagem em Testes de Resistência para evitar ou encerrar a condição Enfeitiçado.' },
    { key: 'transe', desc: 'Não precisa dormir; 4 horas de meditação profunda concedem o benefício completo de um Descanso Longo.' },
    { key: 'resiliência anã', desc: 'Resistência a dano de Veneno e Vantagem em TR para evitar ou encerrar a condição Envenenado.' },
    { key: 'tenacidade anã', desc: 'Seu PV Máximo aumenta em +1 e sobe +1 adicional a cada nível ganho.' },
    { key: 'sortudo', desc: 'Ao rolar 1 natural em um teste de d20 (ataque, perícia ou TR), pode rerrolar o dado e usar o novo resultado.' },
    { key: 'impulso de adrenalina', desc: 'Ação Bônus: realiza Disparada e ganha PV Temporários iguais ao seu Bônus de Proficiência.' },
    { key: 'resistência implacável', desc: '1x por Descanso Longo, ao cair a 0 PV sem morrer instantaneamente, você fica com 1 PV.' },
    { key: 'porte poderoso', desc: 'Vantagem em testes para escapar de agarrões e sua capacidade de carga (peso) é dobrada.' }
  ];

  const CLASSES = [
    {
      id: 'barbaro',
      name: 'Bárbaro',
      hitDie: 12,
      primaryAbility: 'FOR',
      saves: ['str', 'con'],
      armorProfs: 'Armaduras Leves, Médias e Escudos',
      weaponProfs: 'Armas Simples e Marciais',
      skillCount: 2,
      skillOptions: ['adestrar_animais', 'atletismo', 'intimidacao', 'natureza', 'percepcao', 'sobrevivencia'],
      expertiseCount: 0,
      weaponMastery: 2,
      spellAbility: null,
      unarmoredType: 'barbarian',
      featuresByLevel: {
        1: ['Fúria', 'Defesa sem Armadura (10 + DES + CON)', 'Maestria de Arma (2)'],
        2: ['Sentido de Perigo', 'Ataque Descuidado'],
        3: ['Subclasse de Bárbaro', 'Conhecimento Primitivo'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Ataque Extra', 'Movimento Rápido (+3m)']
      }
    },
    {
      id: 'bardo',
      name: 'Bardo',
      hitDie: 8,
      primaryAbility: 'CAR',
      saves: ['dex', 'cha'],
      armorProfs: 'Armaduras Leves',
      weaponProfs: 'Armas Simples',
      skillCount: 3,
      skillOptions: ALL_SKILL_IDS,
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'cha',
      featuresByLevel: {
        1: ['Inspiração de Bardo (d6)', 'Conjuração (CAR)'],
        2: ['Especialista (2 perícias)', 'Versatilidade (Meia Proficiência)'],
        3: ['Subclasse de Bardo'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Fonte de Inspiração (d8)']
      }
    },
    {
      id: 'bruxo',
      name: 'Bruxo',
      hitDie: 8,
      primaryAbility: 'CAR',
      saves: ['wis', 'cha'],
      armorProfs: 'Armaduras Leves',
      weaponProfs: 'Armas Simples',
      skillCount: 2,
      skillOptions: ['arcanismo', 'enganacao', 'historia', 'intimidacao', 'investigacao', 'natureza', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'cha',
      featuresByLevel: {
        1: ['Invocações Místicas (1)', 'Magia de Pacto (CAR)'],
        2: ['Astúcia Mágica', 'Invocações Místicas (3)'],
        3: ['Subclasse de Bruxo (Patrono)'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Invocações Místicas (5)']
      }
    },
    {
      id: 'clerigo',
      name: 'Clérigo',
      hitDie: 8,
      primaryAbility: 'SAB',
      saves: ['wis', 'cha'],
      armorProfs: 'Armaduras Leves, Médias e Escudos',
      weaponProfs: 'Armas Simples',
      skillCount: 2,
      skillOptions: ['historia', 'intuicao', 'medicina', 'persuasao', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'wis',
      featuresByLevel: {
        1: ['Conjuração (SAB)', 'Ordem Divina (Protetor ou Taumaturgo)'],
        2: ['Canalizar Divindade (2 usos)'],
        3: ['Subclasse de Clérigo (Domínio)'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Expulsar Mortos-Vivos Aprimorado']
      }
    },
    {
      id: 'druida',
      name: 'Druida',
      hitDie: 8,
      primaryAbility: 'SAB',
      saves: ['int', 'wis'],
      armorProfs: 'Armaduras Leves e Escudos',
      weaponProfs: 'Armas Simples',
      skillCount: 2,
      skillOptions: ['adestrar_animais', 'arcanismo', 'intuicao', 'medicina', 'natureza', 'percepcao', 'religiao', 'sobrevivencia'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'wis',
      featuresByLevel: {
        1: ['Conjuração (SAB)', 'Druídico', 'Ordem Primordial (Mágico ou Guardião)'],
        2: ['Forma Selvagem', 'Companheiro Selvagem'],
        3: ['Subclasse de Druida (Círculo)'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Ressurgimento Selvagem']
      }
    },
    {
      id: 'feiticeiro',
      name: 'Feiticeiro',
      hitDie: 6,
      primaryAbility: 'CAR',
      saves: ['con', 'cha'],
      armorProfs: 'Nenhuma',
      weaponProfs: 'Armas Simples',
      skillCount: 2,
      skillOptions: ['arcanismo', 'enganacao', 'intimidacao', 'intuicao', 'persuasao', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'cha',
      featuresByLevel: {
        1: ['Conjuração (CAR)', 'Feitiçaria Inata (+1 CD e Vantagem em ataques mágicos)'],
        2: ['Fonte de Magia (Pontos de Feitiçaria)', 'Metamagia (2 opções)'],
        3: ['Subclasse de Feiticeiro'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Restauração Feiticeira']
      }
    },
    {
      id: 'guerreiro',
      name: 'Guerreiro',
      hitDie: 10,
      primaryAbility: 'FOR ou DES',
      saves: ['str', 'con'],
      armorProfs: 'Todas as Armaduras e Escudos',
      weaponProfs: 'Armas Simples e Marciais',
      skillCount: 2,
      skillOptions: ['acrobacia', 'adestrar_animais', 'atletismo', 'historia', 'intuicao', 'intimidacao', 'percepcao', 'persuasao', 'sobrevivencia'],
      expertiseCount: 0,
      weaponMastery: 3,
      spellAbility: null,
      featuresByLevel: {
        1: ['Estilo de Luta', 'Retomar o Fôlego (2 usos)', 'Maestria de Arma (3)'],
        2: ['Surto de Ação', 'Mente Tática'],
        3: ['Subclasse de Guerreiro'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Ataque Extra', 'Mudança Tática']
      }
    },
    {
      id: 'ladino',
      name: 'Ladino',
      hitDie: 8,
      primaryAbility: 'DES',
      saves: ['dex', 'int'],
      armorProfs: 'Armaduras Leves',
      weaponProfs: 'Armas Simples e Marciais (Acuidade ou Leves)',
      skillCount: 4,
      skillOptions: ['acrobacia', 'atletismo', 'atuacao', 'enganacao', 'furtividade', 'intimidacao', 'intuicao', 'investigacao', 'percepcao', 'persuasao', 'prestidigitacao'],
      expertiseCount: 2,
      weaponMastery: 2,
      spellAbility: null,
      featuresByLevel: {
        1: ['Especialista (2 perícias)', 'Ataque Furtivo (1d6)', 'Gíria de Ladrão', 'Maestria de Arma (2)'],
        2: ['Ação Ardilosa'],
        3: ['Subclasse de Ladino', 'Mira Firme', 'Ataque Furtivo (2d6)'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Golpe Ardiloso', 'Esquiva Sobrenatural', 'Ataque Furtivo (3d6)']
      }
    },
    {
      id: 'mago',
      name: 'Mago',
      hitDie: 6,
      primaryAbility: 'INT',
      saves: ['int', 'wis'],
      armorProfs: 'Nenhuma',
      weaponProfs: 'Armas Simples',
      skillCount: 2,
      skillOptions: ['arcanismo', 'historia', 'intuicao', 'investigacao', 'medicina', 'natureza', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'int',
      featuresByLevel: {
        1: ['Conjuração (INT)', 'Ritualista', 'Recuperação Arcana'],
        2: ['Erudito (Especialista em 1 perícia)'],
        3: ['Subclasse de Mago (Tradição)'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Memorizar Magia']
      }
    },
    {
      id: 'monge',
      name: 'Monge',
      hitDie: 8,
      primaryAbility: 'DES e SAB',
      saves: ['str', 'dex'],
      armorProfs: 'Nenhuma',
      weaponProfs: 'Armas Simples e Marciais Leves',
      skillCount: 2,
      skillOptions: ['acrobacia', 'atletismo', 'furtividade', 'historia', 'intuicao', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: null,
      unarmoredType: 'monk',
      featuresByLevel: {
        1: ['Artes Marciais (d6)', 'Defesa sem Armadura (10 + DES + SAB)'],
        2: ['Foco de Monge (Pontos de Foco)', 'Movimento sem Armadura (+3m)', 'Metabolismo Estranho'],
        3: ['Defletir Ataques', 'Subclasse de Monge'],
        4: ['Aumento de Atributo ou Talento', 'Queda Lenta'],
        5: ['Ataque Extra', 'Golpe Atordoante', 'Artes Marciais (d8)']
      }
    },
    {
      id: 'paladino',
      name: 'Paladino',
      hitDie: 10,
      primaryAbility: 'FOR e CAR',
      saves: ['wis', 'cha'],
      armorProfs: 'Todas as Armaduras e Escudos',
      weaponProfs: 'Armas Simples e Marciais',
      skillCount: 2,
      skillOptions: ['atletismo', 'intimidacao', 'intuicao', 'medicina', 'persuasao', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 2,
      spellAbility: 'cha',
      featuresByLevel: {
        1: ['Cura pelas Mãos (5 × Nível)', 'Conjuração (CAR)', 'Maestria de Arma (2)'],
        2: ['Estilo de Luta', 'Destruição Divina (Paladin Smite)'],
        3: ['Canalizar Divindade', 'Subclasse de Paladino (Juramento)'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Ataque Extra', 'Montaria Fiel']
      }
    },
    {
      id: 'patrulheiro',
      name: 'Patrulheiro',
      hitDie: 10,
      primaryAbility: 'DES e SAB',
      saves: ['str', 'dex'],
      armorProfs: 'Armaduras Leves, Médias e Escudos',
      weaponProfs: 'Armas Simples e Marciais',
      skillCount: 3,
      skillOptions: ['adestrar_animais', 'atletismo', 'furtividade', 'intuicao', 'investigacao', 'natureza', 'percepcao', 'sobrevivencia'],
      expertiseCount: 0,
      weaponMastery: 2,
      spellAbility: 'wis',
      featuresByLevel: {
        1: ['Conjuração (SAB)', 'Inimigo Favorito (Marca do Caçador)', 'Maestria de Arma (2)'],
        2: ['Hábil (Especialista em 1 perícia)', 'Estilo de Luta'],
        3: ['Subclasse de Patrulheiro'],
        4: ['Aumento de Atributo ou Talento'],
        5: ['Ataque Extra']
      }
    }
  ];

  const SPECIES = [
    {
      id: 'humano',
      name: 'Humano',
      size: 'Médio ou Pequeno',
      speed: 9,
      darkvision: 0,
      traits: ['Engenhoso (ganha Inspiração Heroica após Descanso Longo)', 'Habilidoso (+1 perícia à escolha)', 'Versátil (+1 Talento de Origem extra)']
    },
    {
      id: 'elfo',
      name: 'Elfo',
      size: 'Médio',
      speed: 9,
      darkvision: 18,
      traits: ['Visão no Escuro (18m)', 'Linhagem Élfica (Alto, Floresta ou Drow)', 'Ancestralidade Feérica', 'Sentidos Aguçados', 'Transe (4h)']
    },
    {
      id: 'anao',
      name: 'Anão',
      size: 'Médio',
      speed: 9,
      darkvision: 36,
      traits: ['Visão no Escuro (36m)', 'Resiliência Anã (Resistência a Veneno)', 'Tenacidade Anã (+1 PV Máx por nível)', 'Sentido Sísmico (18m)']
    },
    {
      id: 'halfling',
      name: 'Halfling',
      size: 'Pequeno',
      speed: 9,
      darkvision: 0,
      traits: ['Corajoso (Vantagem contra Amedrontado)', 'Agilidade Halfling', 'Sortudo (rerrola 1 natural no d20)', 'Furtividade Natural']
    },
    {
      id: 'draconato',
      name: 'Draconato',
      size: 'Médio',
      speed: 9,
      darkvision: 18,
      traits: ['Visão no Escuro (18m)', 'Ancestralidade Dracônica', 'Arma de Sopro', 'Resistência a Dano', 'Voo Dracônico (nível 5)']
    },
    {
      id: 'gnomo',
      name: 'Gnomo',
      size: 'Pequeno',
      speed: 9,
      darkvision: 18,
      traits: ['Visão no Escuro (18m)', 'Astúcia Gnômica (Vantagem em TR de INT, SAB e CAR)', 'Linhagem Gnômica (Floresta ou Pedras)']
    },
    {
      id: 'golias',
      name: 'Golias',
      size: 'Médio',
      speed: 10.5,
      darkvision: 0,
      traits: ['Deslocamento 10,5m', 'Ancestralidade Gigante', 'Forma Grande (nível 5)', 'Porte Poderoso']
    },
    {
      id: 'orc',
      name: 'Orc',
      size: 'Médio',
      speed: 9,
      darkvision: 36,
      traits: ['Visão no Escuro (36m)', 'Impulso de Adrenalina (Disparada como Ação Bônus + PV Temp)', 'Resistência Implacável (fica com 1 PV 1x/DL)']
    },
    {
      id: 'tiefling',
      name: 'Tiefling',
      size: 'Médio ou Pequeno',
      speed: 9,
      darkvision: 18,
      traits: ['Visão no Escuro (18m)', 'Legado Infernal (Abissal, Ctônico ou Infernal)', 'Presença Sobrenatural (Taumaturgia)']
    },
    {
      id: 'aasimar',
      name: 'Aasimar',
      size: 'Médio ou Pequeno',
      speed: 9,
      darkvision: 18,
      traits: ['Visão no Escuro (18m)', 'Resistência Celestial (Necrótico e Radiante)', 'Mãos Curativas', 'Portador da Luz', 'Revelação Celestial (nível 3)']
    }
  ];

  const BACKGROUNDS = [
    { id: 'acolito', name: 'Acólito', abilities: ['int', 'wis', 'cha'], feat: 'iniciado_clerigo', skills: ['intuicao', 'religiao'], tool: 'Suprimentos de Caligrafia' },
    { id: 'artesao', name: 'Artesão', abilities: ['str', 'dex', 'int'], feat: 'artifice', skills: ['investigacao', 'persuasao'], tool: 'Ferramentas de Artesão' },
    { id: 'artista', name: 'Artista', abilities: ['str', 'dex', 'cha'], feat: 'musico', skills: ['acrobacia', 'atuacao'], tool: 'Instrumento Musical' },
    { id: 'charlatao', name: 'Charlatão', abilities: ['dex', 'con', 'cha'], feat: 'habilidoso', skills: ['enganacao', 'prestidigitacao'], tool: 'Kit de Falsificação' },
    { id: 'criminoso', name: 'Criminoso', abilities: ['dex', 'con', 'int'], feat: 'alerta', skills: ['furtividade', 'prestidigitacao'], tool: 'Ferramentas de Ladrão' },
    { id: 'eremita', name: 'Eremita', abilities: ['con', 'wis', 'cha'], feat: 'curandeiro', skills: ['medicina', 'religiao'], tool: 'Kit de Herbalismo' },
    { id: 'escriba', name: 'Escriba', abilities: ['dex', 'int', 'wis'], feat: 'habilidoso', skills: ['investigacao', 'percepcao'], tool: 'Suprimentos de Caligrafia' },
    { id: 'fazendeiro', name: 'Fazendeiro', abilities: ['str', 'con', 'wis'], feat: 'vigoroso', skills: ['adestrar_animais', 'natureza'], tool: 'Ferramentas de Carpinteiro' },
    { id: 'guarda', name: 'Guarda', abilities: ['str', 'int', 'wis'], feat: 'alerta', skills: ['atletismo', 'percepcao'], tool: 'Kit de Jogos' },
    { id: 'guia', name: 'Guia', abilities: ['dex', 'con', 'wis'], feat: 'iniciado_druida', skills: ['furtividade', 'sobrevivencia'], tool: 'Ferramentas de Cartógrafo' },
    { id: 'marinheiro', name: 'Marinheiro', abilities: ['str', 'dex', 'wis'], feat: 'brigao_taverna', skills: ['acrobacia', 'percepcao'], tool: 'Ferramentas de Navegador' },
    { id: 'mercador', name: 'Mercador', abilities: ['con', 'int', 'cha'], feat: 'sortudo', skills: ['adestrar_animais', 'persuasao'], tool: 'Ferramentas de Navegador' },
    { id: 'nobre', name: 'Nobre', abilities: ['str', 'int', 'cha'], feat: 'habilidoso', skills: ['historia', 'persuasao'], tool: 'Kit de Jogos' },
    { id: 'sabio', name: 'Sábio', abilities: ['con', 'int', 'wis'], feat: 'iniciado_mago', skills: ['arcanismo', 'historia'], tool: 'Suprimentos de Caligrafia' },
    { id: 'soldado', name: 'Soldado', abilities: ['str', 'dex', 'con'], feat: 'atacante_selvagem', skills: ['atletismo', 'intimidacao'], tool: 'Kit de Jogos' },
    { id: 'viajante', name: 'Viajante', abilities: ['dex', 'wis', 'cha'], feat: 'sortudo', skills: ['furtividade', 'intuicao'], tool: 'Ferramentas de Ladrão' }
  ];

  const ITEM_PRESETS = [
    { name: 'Adaga', type: 'weapon', weight: 0.5, isLight: true, isThrown: true, damageDice: '1d4', damageType: 'Perfurante', ability: 'finesse', proficient: true, magicBonus: 0, mastery: 'rapidez', properties: 'Acuidade, Leve, Arremesso (6/18m)' },
    { name: 'Espada Curta', type: 'weapon', weight: 1, isLight: true, isThrown: false, damageDice: '1d6', damageType: 'Perfurante', ability: 'finesse', proficient: true, magicBonus: 0, mastery: 'irritar', properties: 'Acuidade, Leve' },
    { name: 'Rapieira', type: 'weapon', weight: 1, isLight: false, isThrown: false, damageDice: '1d8', damageType: 'Perfurante', ability: 'finesse', proficient: true, magicBonus: 0, mastery: 'irritar', properties: 'Acuidade' },
    { name: 'Espada Longa', type: 'weapon', weight: 1.5, isLight: false, isThrown: false, damageDice: '1d8', damageType: 'Cortante', ability: 'str', proficient: true, magicBonus: 0, mastery: 'seiva', properties: 'Versátil (1d10)' },
    { name: 'Machado Grande', type: 'weapon', weight: 3.5, isLight: false, isThrown: false, damageDice: '1d12', damageType: 'Cortante', ability: 'str', proficient: true, magicBonus: 0, mastery: 'fenda', properties: 'Pesada, Duas Mãos' },
    { name: 'Arco Curto', type: 'weapon', weight: 1, isLight: false, isThrown: false, damageDice: '1d6', damageType: 'Perfurante', ability: 'dex', proficient: true, magicBonus: 0, mastery: 'irritar', properties: 'Munição (24/96m), Duas Mãos' },
    { name: 'Arco Longo', type: 'weapon', weight: 1, isLight: false, isThrown: false, damageDice: '1d8', damageType: 'Perfurante', ability: 'dex', proficient: true, magicBonus: 0, mastery: 'atrasar', properties: 'Munição (45/180m), Pesada, Duas Mãos' },
    { name: 'Armadura de Couro', type: 'armor', weight: 5, armorClass: 11, armorType: 'light', magicBonus: 0, properties: 'CA 11 + DES' },
    { name: 'Couro Batido', type: 'armor', weight: 6, armorClass: 12, armorType: 'light', magicBonus: 0, properties: 'CA 12 + DES' },
    { name: 'Peitoral', type: 'armor', weight: 10, armorClass: 14, armorType: 'medium', magicBonus: 0, properties: 'CA 14 + DES (máx +2)' },
    { name: 'Cota de Malha', type: 'armor', weight: 27, armorClass: 16, armorType: 'heavy', magicBonus: 0, properties: 'CA 16 fixa (FOR 13)' },
    { name: 'Escudo', type: 'shield', weight: 3, acBonus: 2, magicBonus: 0, properties: '+2 na CA quando equipado' }
  ];

  function getMod(score) {
    return Math.floor(((Number(score) || 10) - 10) / 2);
  }

  function formatMod(num) {
    const n = Number(num) || 0;
    return n >= 0 ? `+${n}` : `${n}`;
  }

  function getProfBonus(level) {
    const lvl = Math.max(1, Math.min(20, Number(level) || 1));
    return Math.ceil(lvl / 4) + 1;
  }

  function getNextLevelXp(level) {
    const lvl = Math.max(1, Math.min(20, Number(level) || 1));
    return lvl >= 20 ? XP_TABLE[19] : XP_TABLE[lvl];
  }

  function getClassById(id) { return CLASSES.find(c => c.id === id) || null; }
  function getSpeciesById(id) { return SPECIES.find(s => s.id === id) || null; }
  function getBackgroundById(id) { return BACKGROUNDS.find(b => b.id === id) || null; }
  function getFeatById(id) { return ORIGIN_FEATS.find(f => f.id === id) || null; }
  function getSkillById(id) { return SKILLS.find(s => s.id === id) || null; }
  function getAbilityById(id) { return ABILITIES.find(a => a.id === id) || null; }
  function getMasteryById(id) { return WEAPON_MASTERIES.find(m => m.id === id) || WEAPON_MASTERIES[0]; }

  function getFeatureDescription(featureName, char = null) {
    const low = String(featureName || '').toLowerCase().trim();
    if (!low) return '';

    // Talento de Origem
    if (low.startsWith('talento:')) {
      const fTitle = low.replace(/^talento:\s*/, '');
      const fObj = ORIGIN_FEATS.find(o => fTitle.includes(o.name.toLowerCase()));
      if (fObj) return fObj.desc;
    }

    const hit = FEATURE_DESCRIPTIONS.find(item => low.includes(item.key));
    if (!hit) return '';

    if (hit.dynamic === 'sneak') {
      const dice = char ? `${Math.ceil((char.level || 1) / 2)}d6` : '1d6+';
      return `1x por turno, causa ${dice} de dano extra com arma de Acuidade ou à distância se tiver Vantagem no ataque, ou se houver um aliado a 1,5m do alvo (e você não tiver Desvantagem).`;
    }

    if (hit.dynamic === 'expertise') {
      const expNames = (char && Array.isArray(char.skillExpertise) && char.skillExpertise.length)
        ? char.skillExpertise.map(id => getSkillById(id)?.name || id).join(', ')
        : '';
      return expNames
        ? `Dobra seu Bônus de Proficiência nas perícias escolhidas. Ativas na ficha: ${expNames}.`
        : 'Dobra seu Bônus de Proficiência nas perícias escolhidas (configure tocando em "Editar Prof." na aba Ficha).';
    }

    return hit.desc || '';
  }

  return {
    ABILITIES,
    SKILLS,
    ALL_SKILL_IDS,
    XP_TABLE,
    STANDARD_ARRAY,
    WEAPON_MASTERIES,
    ORIGIN_FEATS,
    CLASSES,
    SPECIES,
    BACKGROUNDS,
    ITEM_PRESETS,
    getMod,
    formatMod,
    getProfBonus,
    getNextLevelXp,
    getClassById,
    getSpeciesById,
    getBackgroundById,
    getFeatById,
    getSkillById,
    getAbilityById,
    getMasteryById,
    getFeatureDescription
  };
})();
