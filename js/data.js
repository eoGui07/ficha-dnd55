window.DND55 = (() => {
  const ABILITIES = [
    { id: 'str', name: 'Força', short: 'FOR' },
    { id: 'dex', name: 'Destreza', short: 'DES' },
    { id: 'con', name: 'Constituição', short: 'CON' },
    { id: 'int', name: 'Inteligência', short: 'INT' },
    { id: 'wis', name: 'Sabedoria', short: 'SAB' },
    { id: 'cha', name: 'Carisma', short: 'CAR' }
  ];

  // IDs internos preservados para compatibilidade com fichas já salvas
  const SKILLS = [
    { id: 'acrobacia', name: 'Acrobacia', ability: 'dex' },
    { id: 'adestrar_animais', name: 'Lidar com Animais', ability: 'wis' },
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

  // Slugs internos preservados para compatibilidade com catalog.js e fichas salvas
  const WEAPON_MASTERIES = [
    { id: 'nenhuma', name: 'Nenhuma', desc: 'Sem maestria ativa.' },
    { id: 'irritar', name: 'Afligir', desc: 'Ao atingir e causar dano, você tem Vantagem na próxima jogada de ataque contra o alvo até o final do seu próximo turno.' },
    { id: 'rapidez', name: 'Ágil', desc: 'O ataque adicional da propriedade Leve pode ser feito como parte da ação Atacar (1x por turno), em vez de usar sua Ação Bônus.' },
    { id: 'derrubar', name: 'Derrubar', desc: 'Ao atingir, força uma Salvaguarda de Constituição (CD 8 + Mod. de Ataque + Bônus de Proficiência) ou o alvo fica Caído.' },
    { id: 'seiva', name: 'Drenar', desc: 'Ao atingir, o alvo tem Desvantagem na próxima jogada de ataque antes do início do seu próximo turno.' },
    { id: 'empurrar', name: 'Empurrar', desc: 'Ao atingir, empurra uma criatura Grande ou menor até 3 metros diretamente para longe de você.' },
    { id: 'passar_de_raspao', name: 'Garantido', desc: 'Ao errar a jogada de ataque, ainda causa dano igual ao modificador do atributo usado no ataque.' },
    { id: 'atrasar', name: 'Lentidão', desc: 'Ao atingir e causar dano, reduz o Deslocamento do alvo em 3 metros até o início do seu próximo turno.' },
    { id: 'fenda', name: 'Trespassar', desc: '1x por turno ao atingir no corpo a corpo, faz um ataque adicional em outra criatura a até 1,5m da primeira e ao seu alcance (sem somar o modificador no dano, salvo se negativo).' }
  ];

  // IDs internos preservados para compatibilidade com fichas já salvas
  const ORIGIN_FEATS = [
    { id: 'alerta', name: 'Alerta', desc: 'Soma Bônus de Proficiência na Iniciativa e pode trocar de iniciativa com um aliado voluntário.' },
    { id: 'artifice', name: 'Artifista', desc: 'Proficiência com 3 ferramentas de artesão, 20% de desconto em itens não mágicos e criação rápida.' },
    { id: 'atacante_selvagem', name: 'Atacante Selvagem', desc: '1x/turno ao acertar com arma, rola os dados de dano duas vezes e escolhe o maior resultado.' },
    { id: 'curandeiro', name: 'Curandeiro', desc: 'Usa kit de curandeiro para curar 1 Dado de Vida + Proficiência do alvo; rerrola 1 em dados de cura.' },
    { id: 'habilidoso', name: 'Habilidoso', desc: 'Ganha proficiência em 3 perícias ou ferramentas à sua escolha.' },
    { id: 'iniciado_clerigo', name: 'Iniciado em Magia (Clérigo)', desc: 'Aprende 2 truques e 1 magia de 1º círculo de Clérigo (1x grátis por Descanso Longo).' },
    { id: 'iniciado_druida', name: 'Iniciado em Magia (Druida)', desc: 'Aprende 2 truques e 1 magia de 1º círculo de Druida (1x grátis por Descanso Longo).' },
    { id: 'iniciado_mago', name: 'Iniciado em Magia (Mago)', desc: 'Aprende 2 truques e 1 magia de 1º círculo de Mago (1x grátis por Descanso Longo).' },
    { id: 'musico', name: 'Músico', desc: 'Proficiência com 3 instrumentos musicais; concede Inspiração Heroica a aliados após descanso.' },
    { id: 'sortudo', name: 'Sortudo', desc: 'Pontos de Sorte iguais ao Bônus de Proficiência para ganhar Vantagem ou impor Desvantagem.' },
    { id: 'brigao_taverna', name: 'Valentão de Taverna', desc: 'Ataque desarmado causa 1d4 + FOR, rerrola 1 no dano, proficiência com armas improvisadas e empurrão de 1,5m.' },
    { id: 'vigoroso', name: 'Vigoroso', desc: 'PV Máximo aumenta em +2 por nível (já aplicado automaticamente se selecionado).' }
  ];

  // Descrições automáticas para características de classe e traços de espécie
  // Mantém aliases de termos antigos para compatibilidade com personagens já salvos
  const FEATURE_DESCRIPTIONS = [
    // Gerais
    { key: 'aumento no valor de atributo', desc: 'Você adquire o talento Aumento no Valor de Atributo (+2 em um atributo ou +1 em dois, até 20) ou outro talento cujos pré-requisitos atenda.' },
    { key: 'aumento de atributo', desc: 'Você adquire o talento Aumento no Valor de Atributo (+2 em um atributo ou +1 em dois, até 20) ou outro talento cujos pré-requisitos atenda.' },
    { key: 'dádiva épica', desc: 'Você adquire um talento Dádiva Épica ou outro talento à sua escolha para o qual atenda os pré-requisitos.' },
    { key: 'característica de subclasse', desc: 'Você recebe a característica deste nível concedida pela sua subclasse escolhida.' },
    { key: 'subclasse', desc: 'Escolha sua especialização de classe no nível 3 para receber características nos níveis de subclasse (edite o nome na aba Perfil).' },
    { key: 'maestria em arma', desc: 'Permite usar as propriedades de Maestria dos tipos de armas escolhidos; você pode trocar escolhas ao completar um Descanso Longo.' },
    { key: 'maestria de arma', desc: 'Permite usar as propriedades de Maestria dos tipos de armas escolhidos; você pode trocar escolhas ao completar um Descanso Longo.' },
    { key: 'estilo de luta', desc: 'Você adquire um talento Estilo de Luta à sua escolha (ex.: Arquearia, Combate com Duas Armas, Defesa, Duelismo; Guardião pode escolher Combatente Druídico e Paladino pode escolher Combatente Abençoado).' },
    { key: 'conjuração', desc: 'Permite conjurar truques e magias usando seu atributo de conjuração (CD e bônus de ataque exibidos na aba Combate).' },
    { key: 'ataque extra', desc: 'Você pode atacar duas vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.' },
    { key: 'dois ataques extras', desc: 'Você pode atacar três vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.' },
    { key: 'três ataques extras', desc: 'Você pode atacar quatro vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.' },
    { key: 'defesa sem armadura', desc: 'Sem vestir armadura, sua CA base inclui o modificador extra da sua classe (calculado automaticamente na ficha).' },
    { key: 'especialista', dynamic: 'expertise' },
    { key: 'especialização', dynamic: 'expertise' },
    { key: 'evasão', desc: 'Em efeitos com Salvaguarda de Destreza para metade do dano, você não sofre dano em caso de sucesso e sofre apenas metade se falhar.' },

    // Bárbaro
    { key: 'fúria', desc: 'Ação Bônus (sem armadura Pesada): Resistência a dano Contundente, Cortante e Perfurante, bônus no dano de ataques com Força e Vantagem em testes e salvaguardas de Força. Recupera 1 uso em Descanso Curto e todos no Longo.' },
    { key: 'ataque imprudente', desc: 'No primeiro ataque do turno, ganha Vantagem em jogadas de ataque com Força até o início do próximo turno, mas ataques contra você também têm Vantagem nesse período.' },
    { key: 'ataque descuidado', desc: 'No primeiro ataque do turno, ganha Vantagem em jogadas de ataque com Força até o início do próximo turno, mas ataques contra você também têm Vantagem nesse período.' },
    { key: 'sentido de perigo', desc: 'Você tem Vantagem em salvaguardas de Destreza, a menos que esteja Incapacitado.' },
    { key: 'conhecimento primordial', desc: 'Ganha proficiência em mais 1 perícia de Bárbaro; em Fúria, pode usar Força para Acrobacia, Furtividade, Intimidação, Percepção e Sobrevivência.' },
    { key: 'conhecimento primitivo', desc: 'Ganha proficiência em mais 1 perícia de Bárbaro; em Fúria, pode usar Força para Acrobacia, Furtividade, Intimidação, Percepção e Sobrevivência.' },
    { key: 'movimento rápido', desc: 'Seu Deslocamento aumenta em 3 metros enquanto você não estiver vestindo armadura Pesada.' },
    { key: 'bote instintivo', desc: 'Como parte da Ação Bônus para entrar em Fúria, você pode se mover até metade do seu Deslocamento.' },
    { key: 'instintos primitivos', desc: 'Você tem Vantagem nas jogadas de Iniciativa.' },
    { key: 'golpe brutal', desc: 'Ao usar Ataque Imprudente, renuncie à Vantagem em um ataque com Força (sem Desvantagem): se acertar, causa +1d10 de dano e aplica Golpe Debilitador (-4,5m de deslocamento) ou Golpe Poderoso (empurra 4,5m e avança).' },
    { key: 'golpe brutal fortalecido', desc: 'Adiciona Golpe Atordoante e Golpe Destruidor (nv. 13); no nível 17 o dano sobe para +2d10 e você pode aplicar dois efeitos diferentes.' },
    { key: 'fúria implacável', desc: 'Em Fúria, ao cair a 0 PV sem morrer na hora, faça Salvaguarda de Constituição (CD 10, +5 por uso) para ficar com PV igual a 2 × seu nível de Bárbaro.' },
    { key: 'fúria persistente', desc: '1x/Descanso Longo ao jogar Iniciativa, recupera todos os usos gastos de Fúria; além disso, sua Fúria dura 10 minutos sem precisar estendê-la turno a turno.' },
    { key: 'força indomável', desc: 'Se o total de seu teste ou salvaguarda de Força for menor que seu valor de Força, você pode usar seu valor de Força no lugar.' },
    { key: 'campeão primitivo', desc: 'Seus valores de Força e Constituição aumentam em +4, até um máximo de 25.' },

    // Bardo
    { key: 'inspiração de bardo', desc: 'Ação Bônus: concede um dado de Inspiração a outra criatura a até 18m (d6 → d8 nv. 5 → d10 nv. 10 → d12 nv. 15) para somar após falhar em um Teste de D20.' },
    { key: 'pau pra toda obra', desc: 'Adiciona metade do seu Bônus de Proficiência (arredondado para baixo) a testes de atributo com perícias nas quais não possui proficiência.' },
    { key: 'versatilidade', desc: 'Adiciona metade do seu Bônus de Proficiência (arredondado para baixo) a testes de atributo com perícias nas quais não possui proficiência.' },
    { key: 'fonte de inspiração', desc: 'Restaura usos de Inspiração de Bardo também em Descanso Curto, e pode gastar um espaço de magia (sem ação) para recuperar 1 uso.' },
    { key: 'contra-encantamento', desc: 'Reação quando você ou uma criatura a até 9m falha em salvaguarda contra Amedrontado ou Enfeitiçado: repete a salvaguarda com Vantagem.' },
    { key: 'segredos mágicos', desc: 'Ao ganhar ou trocar magias preparadas de Bardo, pode escolhê-las das listas de Bardo, Clérigo, Druida ou Mago.' },
    { key: 'inspiração superior', desc: 'Ao jogar Iniciativa com menos de 2 usos de Inspiração de Bardo, recupera usos até ter 2.' },
    { key: 'palavras de criação', desc: 'Sempre tem Palavra de Poder: Matar e Palavra de Poder: Salvar preparadas e pode afetar uma segunda criatura a até 3m do primeiro alvo.' },

    // Bruxo
    { key: 'invocações místicas', desc: 'Fragmentos de conhecimento proibido que concedem habilidades mágicas permanentes, pactos (Corrente, Lâmina, Tomo) e melhorias de truques.' },
    { key: 'magia de pacto', desc: 'Seus espaços de magia são sempre do mesmo círculo (1º ao 5º) e são totalmente restaurados em Descanso Curto ou Longo.' },
    { key: 'astúcia mágica', desc: '1x/Descanso Longo, um rito de 1 minuto recupera espaços de Magia de Pacto gastos igual à metade do máximo (arredondado para cima).' },
    { key: 'contatar patrono', desc: 'Sempre tem Contato Extraplanar preparada e pode conjurá-la 1x/Descanso Longo sem espaço de magia, passando automaticamente na salvaguarda.' },
    { key: 'arcana mística', desc: 'Seu patrono concede 1 magia de 6º, 7º, 8º ou 9º círculo que você conjura 1x/Descanso Longo sem gastar espaço de magia.' },
    { key: 'mestre místico', desc: 'Ao usar Astúcia Mágica, você restaura todos os seus espaços gastos de Magia de Pacto.' },

    // Clérigo (e Canalizar Divindade compartilhada com Paladino)
    { key: 'ordem divina', desc: 'Protetor (proficiência com armas Marciais e Armadura Pesada) ou Taumaturgo (+1 truque de Clérigo e soma mod. SAB em Arcanismo e Religião).' },
    { key: 'canalizar divindade', desc: 'Energia divina para efeitos especiais da classe (Clérigo: Centelha Divina, Expulsar Mortos-Vivos e Domínio; Paladino: Sentido Divino, Repudiar Inimigos e Juramento). Recupera 1 uso em Descanso Curto e todos no Longo.' },
    { key: 'fulminar mortos-vivos', desc: 'Ao usar Expulsar Mortos-Vivos, causa dano Radiante igual a mod. de Sabedoria em d8s nos Mortos-Vivos que falharem, sem encerrar o efeito.' },
    { key: 'expulsar mortos-vivos aprimorado', desc: 'Ao usar Expulsar Mortos-Vivos, causa dano Radiante igual a mod. de Sabedoria em d8s nos Mortos-Vivos que falharem, sem encerrar o efeito.' },
    { key: 'golpes abençoados', desc: 'Escolha Conjuração Poderosa (+mod. SAB no dano de truques de Clérigo) ou Golpe Divino (+1d8 Necrótico ou Radiante 1x/turno com arma).' },
    { key: 'golpes abençoados aprimorados', desc: 'Conjuração Poderosa concede PV Temporários (2× mod. SAB) ao causar dano com truque; Golpe Divino aumenta o dano extra para 2d8.' },
    { key: 'intervenção divina', desc: '1x/Descanso Longo (Usar Magia): conjura qualquer magia de Clérigo de até 5º círculo (não-Reação) sem gastar espaço de magia ou componentes Materiais.' },
    { key: 'intervenção divina maior', desc: 'Permite escolher a magia Desejo na Intervenção Divina (nesse caso, recarrega após 2d4 Descansos Longos).' },

    // Druida
    { key: 'idioma druídico', desc: 'Você conhece o idioma secreto Druídico e sempre tem Falar com Animais preparada.' },
    { key: 'druídico', desc: 'Você conhece o idioma secreto Druídico e sempre tem Falar com Animais preparada.' },
    { key: 'ordem primal', desc: 'Protetor (proficiência com armas Marciais e armadura Média) ou Xamã (+1 truque de Druida e soma mod. SAB em Arcanismo e Natureza).' },
    { key: 'ordem primordial', desc: 'Protetor (proficiência com armas Marciais e armadura Média) ou Xamã (+1 truque de Druida e soma mod. SAB em Arcanismo e Natureza).' },
    { key: 'companheiro selvagem', desc: 'Gaste um espaço de magia ou uso de Forma Selvagem para conjurar Convocar Familiar sem componentes Materiais (criatura Feérica até o Descanso Longo).' },
    { key: 'forma selvagem', desc: 'Ação Bônus: multimorfa em uma Fera conhecida, mantendo mente e PV, e recebendo PV Temporários iguais ao nível de Druida. Recupera 1 uso em Descanso Curto e todos no Longo.' },
    { key: 'ressurgimento selvagem', desc: '1x/turno sem usos de Forma Selvagem, recupera 1 uso gastando um espaço de magia; 1x/Descanso Longo pode trocar 1 Forma Selvagem por um espaço de 1º círculo.' },
    { key: 'fúria elemental', desc: 'Escolha Ataque Primal (+1d8 Elétrico, Gélido, Ígneo ou Trovejante 1x/turno em ataque com arma ou Forma Selvagem) ou Conjuração Poderosa (+mod. SAB no dano de truques).' },
    { key: 'fúria elemental aprimorada', desc: 'Ataque Primal aumenta para +2d8; Conjuração Poderosa eleva o alcance de truques de 3m+ para 90 metros.' },
    { key: 'magias bestiais', desc: 'Você pode conjurar magias em Forma Selvagem (exceto com componente Material custoso ou consumido).' },
    { key: 'arquidruida', desc: 'Recupera 1 Forma Selvagem ao jogar Iniciativa sem usos; 1x/DL converte usos de Forma Selvagem em 1 espaço de magia (2 círculos por uso); envelhece 10× mais devagar.' },

    // Feiticeiro
    { key: 'feitiçaria inata', desc: 'Ação Bônus (2x/Descanso Longo, 1 min): +1 na CD das suas magias de Feiticeiro e Vantagem em jogadas de ataque mágico.' },
    { key: 'fonte de magia', desc: 'Pontos de Feitiçaria iguais ao nível de Feiticeiro para abastecer Metamagia e converter entre Pontos e espaços de magia.' },
    { key: 'metamagia', desc: 'Gasta Pontos de Feitiçaria para modificar magias (Acelerada, Agravada, Buscadora, Cautelosa, Distante, Duplicada, Persistente, Potencializada, Sutil, Transmutada).' },
    { key: 'restauração feiticeira', desc: '1x/Descanso Longo ao terminar um Descanso Curto, recupera Pontos de Feitiçaria gastos até metade do seu nível de Feiticeiro (arredondado para baixo).' },
    { key: 'feitiçaria encarnada', desc: 'Pode gastar 2 Pontos de Feitiçaria para ativar Feitiçaria Inata sem usos restantes e usar até 2 opções de Metamagia por magia enquanto ela estiver ativa.' },
    { key: 'apoteose arcana', desc: 'Enquanto Feitiçaria Inata estiver ativa, você pode usar 1 opção de Metamagia por turno sem gastar Pontos de Feitiçaria.' },

    // Guardião
    { key: 'inimigo favorito', desc: 'Você sempre tem Marca do Predador preparada e pode conjurá-la sem espaço de magia (usos escalam com o nível e restauram em Descanso Longo).' },
    { key: 'explorador hábil', desc: 'Você obtém Especialização em 1 perícia na qual seja proficiente e aprende 2 idiomas adicionais.' },
    { key: 'errante', desc: 'Seu Deslocamento aumenta em 3m (sem armadura Pesada) e você ganha Deslocamento de Escalada e Natação igual ao seu Deslocamento.' },
    { key: 'incansável', desc: 'Usar Magia (mod. SAB/DL): ganha 1d8 + mod. SAB PV Temporários. Além disso, reduz 1 nível de Exaustão em Descanso Curto.' },
    { key: 'predador implacável', desc: 'Sofrer dano não quebra sua Concentração na magia Marca do Predador.' },
    { key: 'véu da natureza', desc: 'Ação Bônus (mod. SAB/DL): fica Invisível até o final do seu próximo turno.' },
    { key: 'caçador preciso', desc: 'Você tem Vantagem em jogadas de ataque contra a criatura marcada pela sua Marca do Predador.' },
    { key: 'sentidos selvagens', desc: 'Você adquire Visão às Cegas com alcance de 9 metros.' },
    { key: 'matador de inimigos favoritos', desc: 'O dado de dano adicional da sua Marca do Predador aumenta de d6 para d10.' },

    // Guerreiro
    { key: 'recuperar fôlego', desc: 'Ação Bônus: recupera 1d10 + seu nível de Guerreiro em PV. Recupera 1 uso em Descanso Curto e todos no Longo.' },
    { key: 'retomar o fôlego', desc: 'Ação Bônus: recupera 1d10 + seu nível de Guerreiro em PV. Recupera 1 uso em Descanso Curto e todos no Longo.' },
    { key: 'mente tática', desc: 'Ao falhar em um teste de atributo, gaste 1 uso de Recuperar Fôlego para somar 1d10 ao teste (não gasta o uso se ainda falhar).' },
    { key: 'surto de ação', desc: 'Executa uma ação adicional neste turno (exceto a ação Usar Magia). Recupera em Descanso Curto ou Longo.' },
    { key: 'ajuste tático', desc: 'Ao usar Recuperar Fôlego como Ação Bônus, pode mover-se até metade do seu Deslocamento sem provocar Ataques de Oportunidade.' },
    { key: 'mudança tática', desc: 'Ao usar Recuperar Fôlego como Ação Bônus, pode mover-se até metade do seu Deslocamento sem provocar Ataques de Oportunidade.' },
    { key: 'indomável', desc: 'Ao falhar em uma salvaguarda, joga novamente somando seu nível de Guerreiro (1x/DL; 2x no nv. 13; 3x no nv. 17).' },
    { key: 'mestre tático', desc: 'Ao atacar com arma de Maestria ativa, pode substituir a propriedade de maestria dela por Empurrar, Drenar ou Lentidão para aquele ataque.' },
    { key: 'ataques estudados', desc: 'Quando errar uma jogada de ataque contra uma criatura, você tem Vantagem na próxima jogada de ataque contra ela até o final do seu próximo turno.' },

    // Ladino
    { key: 'ataque furtivo', dynamic: 'sneak' },
    { key: 'gíria do ladrão', desc: 'Você conhece a Gíria dos Ladrões (códigos e sinais secretos) e aprende outro idioma à sua escolha.' },
    { key: 'gíria dos ladrões', desc: 'Você conhece a Gíria dos Ladrões (códigos e sinais secretos) e aprende outro idioma à sua escolha.' },
    { key: 'gíria de ladrão', desc: 'Você conhece a Gíria dos Ladrões (códigos e sinais secretos) e aprende outro idioma à sua escolha.' },
    { key: 'ação ardilosa', desc: 'No seu turno, pode executar Correr, Desengajar ou Esconder como uma Ação Bônus.' },
    { key: 'mira firme', desc: 'Ação Bônus: ganha Vantagem na próxima jogada de ataque neste turno (só se não tiver se movido; seu Deslocamento vira 0 até o fim do turno).' },
    { key: 'esquiva sobrenatural', desc: 'Reação ao ser atingido por um atacante à sua vista: reduz o dano do ataque pela metade (arredondado para baixo).' },
    { key: 'golpe astuto', desc: 'Ao causar Ataque Furtivo, abdique de 1d6 de dano para aplicar Envenenar (requer Kit de Veneno), Retirada (move metade sem AO) ou Tropeço (Salvaguarda de DES ou Caído).' },
    { key: 'golpe ardiloso', desc: 'Ao causar Ataque Furtivo, abdique de 1d6 de dano para aplicar Envenenar (requer Kit de Veneno), Retirada (move metade sem AO) ou Tropeço (Salvaguarda de DES ou Caído).' },
    { key: 'talento confiável', desc: 'Em testes de atributo usando perícia ou ferramenta com proficiência, trata resultados 9 ou menos no d20 como 10.' },
    { key: 'golpe astuto aprimorado', desc: 'Você pode aplicar até dois efeitos de Golpe Astuto ao causar dano de Ataque Furtivo, pagando o custo de dados de cada um.' },
    { key: 'golpes sujos', desc: 'Adiciona opções de Golpe Astuto: Aturdir (2d6), Obscurecer (3d6) e Nocaute (6d6).' },
    { key: 'mente escorregadia', desc: 'Você adquire proficiência em salvaguardas de Sabedoria e Carisma.' },
    { key: 'elusivo', desc: 'Nenhuma jogada de ataque pode ter Vantagem contra você, a menos que esteja Incapacitado.' },
    { key: 'golpe de sorte', desc: '1x/Descanso Curto ou Longo: se falhar em um Teste de D20, pode transformar o resultado em um 20.' },

    // Mago
    { key: 'adepto de ritual', desc: 'Você pode conjurar como Ritual qualquer magia com o marcador Ritual que esteja em seu livro de magias, sem precisar prepará-la.' },
    { key: 'ritualista', desc: 'Você pode conjurar como Ritual qualquer magia com o marcador Ritual que esteja em seu livro de magias, sem precisar prepará-la.' },
    { key: 'recuperação arcana', desc: '1x/Descanso Longo ao completar um Descanso Curto, recupera espaços de magia gastos (até 5º círculo) somando até metade do seu nível de Mago (arredondado para cima).' },
    { key: 'acadêmico', desc: 'Você recebe Especialização em uma perícia na qual tem proficiência entre Arcanismo, História, Investigação, Medicina, Natureza ou Religião.' },
    { key: 'erudito', desc: 'Você recebe Especialização em uma perícia na qual tem proficiência entre Arcanismo, História, Investigação, Medicina, Natureza ou Religião.' },
    { key: 'memorizar magia', desc: 'Ao completar um Descanso Curto, pode substituir uma magia preparada por outra de 1º círculo ou superior do seu livro de magias.' },
    { key: 'maestria de magias', desc: 'Escolhe 1 magia de 1º círculo e 1 de 2º círculo (tempo de conjuração de 1 ação) do livro para conjurar à vontade sem espaço de magia.' },
    { key: 'assinatura mágica', desc: 'Escolhe 2 magias de 3º círculo do livro sempre preparadas; cada uma pode ser conjurada 1x/Descanso Curto ou Longo sem gastar espaço.' },

    // Monge
    { key: 'artes marciais', desc: 'Usa Destreza em Ataques Desarmados e armas de Monge, usa o dado de Artes Marciais (d6→d12) e pode fazer 1 Ataque Desarmado como Ação Bônus.' },
    { key: 'foco do monge', desc: 'Pontos de Foco iguais ao nível de Monge (restauram em Descanso Curto ou Longo) para Defesa Paciente, Passo do Vento e Torrente de Golpes.' },
    { key: 'foco de monge', desc: 'Pontos de Foco iguais ao nível de Monge (restauram em Descanso Curto ou Longo) para Defesa Paciente, Passo do Vento e Torrente de Golpes.' },
    { key: 'movimento sem armadura', desc: 'Aumenta seu Deslocamento (+3m até +9m) enquanto você não vestir armadura ou empunhar Escudo.' },
    { key: 'metabolismo incomum', desc: '1x/Descanso Longo ao jogar Iniciativa: restaura todos os Pontos de Foco e recupera PV iguais ao nível de Monge + 1 dado de Artes Marciais.' },
    { key: 'metabolismo estranho', desc: '1x/Descanso Longo ao jogar Iniciativa: restaura todos os Pontos de Foco e recupera PV iguais ao nível de Monge + 1 dado de Artes Marciais.' },
    { key: 'defletir ataques', desc: 'Reação ao sofrer ataque com dano Contundente, Cortante ou Perfurante: reduz em 1d10 + mod. DES + nível de Monge (pode gastar 1 Foco para redirecionar se zerar).' },
    { key: 'queda lenta', desc: 'Reação ao cair: reduz o dano de queda em 5 × seu nível de Monge.' },
    { key: 'golpe atordoante', desc: '1x/turno ao atingir com arma de Monge ou Ataque Desarmado, gasta 1 Ponto de Foco: Salvaguarda de CON ou Atordoado (em sucesso, deslocamento pela metade e próximo ataque tem Vantagem).' },
    { key: 'golpes potencializados', desc: 'Seus Ataques Desarmados podem causar dano Energético em vez do tipo normal.' },
    { key: 'ataques potencializados', desc: 'Seus Ataques Desarmados podem causar dano Energético em vez do tipo normal.' },
    { key: 'movimento acrobático', desc: 'Sem armadura ou Escudo, você pode se mover ao longo de superfícies verticais e sobre líquidos no seu turno sem cair.' },
    { key: 'foco aprimorado', desc: 'Defesa Paciente dá 2 dados de Artes Marciais em PV Temporários; Passo do Vento carrega 1 aliado; Torrente de Golpes faz 3 ataques.' },
    { key: 'restauro pessoal', desc: 'Remove Amedrontado, Enfeitiçado ou Envenenado no final do turno e não sofre Exaustão por falta de comida ou água.' },
    { key: 'autocura', desc: 'Remove Amedrontado, Enfeitiçado ou Envenenado no final do turno e não sofre Exaustão por falta de comida ou água.' },
    { key: 'defletir energia', desc: 'Defletir Ataques agora funciona contra ataques que causem qualquer tipo de dano.' },
    { key: 'sobrevivente disciplinado', desc: 'Proficiência em todas as salvaguardas; ao falhar em uma salvaguarda, pode gastar 1 Ponto de Foco para jogá-la novamente.' },
    { key: 'foco perfeito', desc: 'Ao jogar Iniciativa (sem usar Metabolismo Incomum) com 3 ou menos Pontos de Foco, recupera até ter 4.' },
    { key: 'defesa superior', desc: 'Início do turno (3 Pontos de Foco, 1 min): Resistência a todos os tipos de dano, exceto Energético.' },
    { key: 'corpo e mente', desc: 'Seus valores de Destreza e Sabedoria aumentam em +4, até um máximo de 25.' },

    // Paladino
    { key: 'mãos consagradas', desc: 'Ação Bônus: reserva de cura igual a 5 × nível de Paladino (restaura em Descanso Longo) para recuperar PV ao toque ou gastar 5 pontos para remover a condição Envenenado.' },
    { key: 'cura pelas mãos', desc: 'Ação Bônus: reserva de cura igual a 5 × nível de Paladino (restaura em Descanso Longo) para recuperar PV ao toque ou gastar 5 pontos para remover a condição Envenenado.' },
    { key: 'destruição do paladino', desc: 'Você sempre tem Destruição Divina preparada e pode conjurá-la 1x/Descanso Longo sem gastar espaço de magia (Ação Bônus ao acertar corpo a corpo: +2d8 Radiante, +1d8 por círculo acima do 1º).' },
    { key: 'destruição divina', desc: 'Você sempre tem Destruição Divina preparada e pode conjurá-la 1x/Descanso Longo sem gastar espaço de magia (Ação Bônus ao acertar corpo a corpo: +2d8 Radiante, +1d8 por círculo acima do 1º).' },
    { key: 'montaria fiel', desc: 'Você sempre tem a magia Convocar Montaria preparada e pode conjurá-la 1x/Descanso Longo sem gastar espaço de magia.' },
    { key: 'aura de proteção', desc: 'Emanação de 3m (inativa se Incapacitado): você e aliados na aura somam seu modificador de Carisma (mínimo +1) em todas as salvaguardas.' },
    { key: 'repudiar inimigos', desc: 'Usar Magia (gasta 1 Canalizar Divindade): até mod. CAR criaturas (mín. 1) a até 18m fazem Salvaguarda de SAB ou ficam Amedrontadas por 1 min (ou até sofrer dano), podendo apenas mover, agir ou usar Ação Bônus por turno.' },
    { key: 'aura de coragem', desc: 'Você e aliados dentro da sua Aura de Proteção têm Imunidade à condição Amedrontado.' },
    { key: 'golpes radiantes', desc: 'Ao atingir uma criatura com uma arma Corpo a Corpo ou Ataque Desarmado, o alvo sofre +1d8 de dano Radiante adicional.' },
    { key: 'toque restaurador', desc: 'Ao usar Mãos Consagradas, pode gastar 5 pontos da reserva por condição para remover Amedrontado, Atordoado, Cego, Enfeitiçado, Paralisado ou Surdo.' },
    { key: 'aura expandida', desc: 'Sua Aura de Proteção (e as auras vinculadas a ela) se expande para uma Emanação de 9 metros.' },

    // Traços de Espécie (Capítulo 4 — com aliases antigos para compatibilidade)
    { key: 'visão no escuro', desc: 'Enxerga na Meia-luz como Luz Plena e na Escuridão como Meia-luz (em tons de cinza) dentro do alcance indicado.' },

    // Aasimar
    { key: 'resistência celestial', desc: 'Você tem Resistência a dano Necrótico e Radiante.' },
    { key: 'mãos curativas', desc: 'Ação Usar Magia (1x/Descanso Longo): toca uma criatura e joga um número de d4s igual ao seu Bônus de Proficiência, restaurando esse total em PV.' },
    { key: 'portador da luz', desc: 'Você conhece o truque Luz (Carisma é seu atributo de conjuração para ele).' },
    { key: 'revelação celestial', desc: 'A partir do nível 3, Ação Bônus (1 min, 1x/DL): causa dano adicional igual ao Bônus de Proficiência 1x/turno e escolhe Asas Celestiais (voo = deslocamento, Radiante), Manto Necrótico (não-aliados a 3m fazem Salvaguarda de CAR ou Amedrontado, Necrótico) ou Transfiguração Radiante (emite luz e causa dano Radiante = BP a 3m no fim do turno).' },

    // Anão
    { key: 'resistência a toxinas', desc: 'Você tem Resistência a dano Venenoso e Vantagem nas salvaguardas para evitar ou encerrar a condição Envenenado.' },
    { key: 'resiliência anã', desc: 'Você tem Resistência a dano Venenoso e Vantagem nas salvaguardas para evitar ou encerrar a condição Envenenado.' },
    { key: 'tenacidade anã', desc: 'Seus Pontos de Vida máximos aumentam em 1, e novamente em 1 sempre que você atinge um nível de personagem.' },
    { key: 'conhecimento de pedras', desc: 'Ação Bônus (Bônus de Proficiência/Descanso Longo): adquire Sismiconsciência de 18 metros por 10 minutos enquanto estiver sobre ou tocando uma superfície de pedra natural ou trabalhada.' },
    { key: 'sentido sísmico', desc: 'Ação Bônus (Bônus de Proficiência/Descanso Longo): adquire Sismiconsciência de 18 metros por 10 minutos enquanto estiver sobre ou tocando uma superfície de pedra natural ou trabalhada.' },

    // Draconato
    { key: 'herança dracônica', desc: 'Escolha um dragão (Azul/Bronze: Elétrico; Branco/Prata: Gélido; Cobre/Negro: Ácido; Latão/Ouro/Vermelho: Ígneo; Verde: Venenoso) para definir o tipo de dano do seu Ataque de Sopro e da sua Resistência a Dano.' },
    { key: 'ancestralidade dracônica', desc: 'Escolha um dragão (Azul/Bronze: Elétrico; Branco/Prata: Gélido; Cobre/Negro: Ácido; Latão/Ouro/Vermelho: Ígneo; Verde: Venenoso) para definir o tipo de dano do seu Ataque de Sopro e da sua Resistência a Dano.' },
    { key: 'ataque de sopro', desc: 'Substitui um ataque da ação Atacar (BP/Descanso Longo): Cone de 4,5m ou Linha de 9m × 1,5m; Salvaguarda de Destreza (CD 8 + mod. CON + BP) ou sofre 1d10 de dano (2d10 nv. 5, 3d10 nv. 11, 4d10 nv. 17; metade no sucesso).' },
    { key: 'arma de sopro', desc: 'Substitui um ataque da ação Atacar (BP/Descanso Longo): Cone de 4,5m ou Linha de 9m × 1,5m; Salvaguarda de Destreza (CD 8 + mod. CON + BP) ou sofre 1d10 de dano (2d10 nv. 5, 3d10 nv. 11, 4d10 nv. 17; metade no sucesso).' },
    { key: 'resistência a dano', desc: 'Você tem Resistência ao tipo de dano determinado pelo seu traço Herança Dracônica.' },
    { key: 'voo dracônico', desc: 'A partir do nível 5, Ação Bônus (10 min, 1x/Descanso Longo): cria asas espectrais com Deslocamento de Voo igual ao seu Deslocamento (encerra se ficar Incapacitado).' },

    // Elfo
    { key: 'linhagem élfica', desc: 'Alto Elfo (Prestidigitação Arcana trocável no DL; Detectar Magia nv. 3; Passo Nebuloso nv. 5), Drow (Visão no Escuro 36m, Luzes Dançantes; Fogo das Fadas nv. 3; Escuridão nv. 5) ou Elfo Silvestre (Deslocamento 10,5m, Arte Druídica; Passos Largos nv. 3; Passos Sem Rastro nv. 5). Conjura com INT, SAB ou CAR (1x grátis/DL).' },
    { key: 'ancestralidade feérica', desc: 'Você tem Vantagem ao realizar salvaguardas para evitar ou encerrar a condição Enfeitiçado.' },
    { key: 'sentidos aguçados', desc: 'Você tem proficiência na perícia Intuição, Percepção ou Sobrevivência (à sua escolha).' },
    { key: 'transe', desc: 'Você completa um Descanso Longo em 4 horas meditando consciente, sem precisar dormir, e magia não pode forçá-lo a dormir.' },

    // Gnomo
    { key: 'astúcia de gnomo', desc: 'Você tem Vantagem em salvaguardas de Inteligência, Sabedoria e Carisma.' },
    { key: 'astúcia gnômica', desc: 'Você tem Vantagem em salvaguardas de Inteligência, Sabedoria e Carisma.' },
    { key: 'linhagem gnômica', desc: 'Gnomo das Rochas (Prestidigitação Arcana, Reparar e até 3 dispositivos mecânicos por 8h) ou Gnomo do Bosque (Ilusão Menor e Falar com Animais sempre preparada, BP/DL sem espaço). Atributo de conjuração: INT, SAB ou CAR.' },

    // Golias
    { key: 'ancestralidade gigante', desc: 'Escolha 1 benefício (BP/Descanso Longo): Colina (impõe Caído em Grande ou menor), Fogo (+1d10 Ígneo), Gelo (+1d6 Gélido e -3m deslocamento), Nuvens (Ação Bônus, teleporte 9m), Pedra (Reação, reduz dano em 1d12 + CON) ou Tempestade (Reação ao sofrer dano a 18m, causa 1d8 Trovejante).' },
    { key: 'forma grande', desc: 'A partir do nível 5, Ação Bônus (10 min, 1x/Descanso Longo): altera seu tamanho para Grande, ganhando Vantagem em testes de Força e +3m de Deslocamento.' },
    { key: 'porte poderoso', desc: 'Você tem Vantagem em qualquer teste de atributo para encerrar a condição Imobilizado e conta como um tamanho maior ao determinar sua capacidade de carga.' },

    // Humano
    { key: 'eficiente', desc: 'Você adquire Inspiração Heroica sempre que completar um Descanso Longo.' },
    { key: 'engenhoso', desc: 'Você adquire Inspiração Heroica sempre que completar um Descanso Longo.' },
    { key: 'hábil', dynamic: 'habil' },
    { key: 'habilidoso (+1 perícia', desc: 'Você adquire proficiência em uma perícia à sua escolha.' },
    { key: 'versátil', desc: 'Você adquire um talento de Origem à sua escolha (Habilidoso é recomendado).' },

    // Orc
    { key: 'pico de adrenalina', desc: 'Ação Bônus (Bônus de Proficiência/Descanso Curto ou Longo): executa a ação Correr e adquire PV Temporários iguais ao seu Bônus de Proficiência.' },
    { key: 'impulso de adrenalina', desc: 'Ação Bônus (Bônus de Proficiência/Descanso Curto ou Longo): executa a ação Correr e adquire PV Temporários iguais ao seu Bônus de Proficiência.' },
    { key: 'vigor implacável', desc: '1x por Descanso Longo, ao ser reduzido a 0 Pontos de Vida sem morrer imediatamente, você fica com 1 Ponto de Vida.' },
    { key: 'resistência implacável', desc: '1x por Descanso Longo, ao ser reduzido a 0 Pontos de Vida sem morrer imediatamente, você fica com 1 Ponto de Vida.' },

    // Pequenino
    { key: 'corajoso', desc: 'Você tem Vantagem nas salvaguardas que realizar para evitar ou encerrar a condição Amedrontado.' },
    { key: 'agilidade pequenina', desc: 'Você pode se mover pelo espaço de qualquer criatura que seja um tamanho maior que você, mas não pode parar no mesmo espaço.' },
    { key: 'agilidade halfling', desc: 'Você pode se mover pelo espaço de qualquer criatura que seja um tamanho maior que você, mas não pode parar no mesmo espaço.' },
    { key: 'sorte', desc: 'Ao tirar 1 no d20 de um Teste de D20, você pode jogar novamente o dado e deve usar a nova jogada.' },
    { key: 'sortudo', desc: 'Ao tirar 1 no d20 de um Teste de D20, você pode jogar novamente o dado e deve usar a nova jogada.' },
    { key: 'furtividade natural', desc: 'Você pode executar a ação Esconder mesmo quando estiver encoberto apenas por uma criatura que seja pelo menos um tamanho maior que você.' },

    // Tiferino
    { key: 'legado ínfero', desc: 'Abissal (Resistência Venenoso, Rajada de Veneno; Raio Nauseante nv. 3; Paralisar Pessoa nv. 5), Ctônico (Resistência Necrótico, Toque Necrótico; Vitalidade Vazia nv. 3; Raio do Enfraquecimento nv. 5) ou Infernal (Resistência Ígneo, Raio de Fogo; Repreensão Diabólica nv. 3; Escuridão nv. 5). Conjura com INT, SAB ou CAR (1x grátis/DL).' },
    { key: 'legado infernal', desc: 'Abissal (Resistência Venenoso, Rajada de Veneno; Raio Nauseante nv. 3; Paralisar Pessoa nv. 5), Ctônico (Resistência Necrótico, Toque Necrótico; Vitalidade Vazia nv. 3; Raio do Enfraquecimento nv. 5) ou Infernal (Resistência Ígneo, Raio de Fogo; Repreensão Diabólica nv. 3; Escuridão nv. 5). Conjura com INT, SAB ou CAR (1x grátis/DL).' },
    { key: 'presença sobrenatural', desc: 'Você conhece o truque Taumaturgia, usando o mesmo atributo de conjuração do seu Legado Ínfero.' }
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
      skillOptions: ['atletismo', 'intimidacao', 'adestrar_animais', 'natureza', 'percepcao', 'sobrevivencia'],
      expertiseCount: 0,
      weaponMastery: 2,
      spellAbility: null,
      unarmoredType: 'barbarian',
      subclasses: ['Trilha da Árvore do Mundo', 'Trilha do Berserker', 'Trilha do Coração Selvagem', 'Trilha do Fanático'],
      featuresByLevel: {
        1: ['Fúria (2 usos, +2 dano)', 'Defesa sem Armadura (10 + DES + CON)', 'Maestria em Arma (2)'],
        2: ['Ataque Imprudente', 'Sentido de Perigo'],
        3: ['Conhecimento Primordial', 'Subclasse de Bárbaro'],
        4: ['Aumento no Valor de Atributo', 'Maestria em Arma (3)'],
        5: ['Ataque Extra', 'Movimento Rápido (+3m)'],
        6: ['Característica de Subclasse'],
        7: ['Bote Instintivo', 'Instintos Primitivos'],
        8: ['Aumento no Valor de Atributo'],
        9: ['Golpe Brutal (1d10)'],
        10: ['Característica de Subclasse', 'Maestria em Arma (4)'],
        11: ['Fúria Implacável'],
        12: ['Aumento no Valor de Atributo'],
        13: ['Golpe Brutal Fortalecido'],
        14: ['Característica de Subclasse'],
        15: ['Fúria Persistente'],
        16: ['Aumento no Valor de Atributo'],
        17: ['Golpe Brutal Fortalecido (2d10)'],
        18: ['Força Indomável'],
        19: ['Dádiva Épica'],
        20: ['Campeão Primitivo']
      }
    },
    {
      id: 'bardo',
      name: 'Bardo',
      hitDie: 8,
      primaryAbility: 'CAR',
      saves: ['dex', 'cha'],
      armorProfs: 'Armadura Leve',
      weaponProfs: 'Armas Simples',
      skillCount: 3,
      skillOptions: ALL_SKILL_IDS,
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'cha',
      subclasses: ['Colégio da Bravura', 'Colégio do Conhecimento', 'Colégio da Dança', 'Colégio do Glamour'],
      featuresByLevel: {
        1: ['Inspiração de Bardo (d6)', 'Conjuração (CAR)'],
        2: ['Especialista (2 perícias)', 'Pau pra Toda Obra'],
        3: ['Subclasse de Bardo'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Fonte de Inspiração (d8)'],
        6: ['Característica de Subclasse'],
        7: ['Contra-Encantamento'],
        8: ['Aumento no Valor de Atributo'],
        9: ['Especialização (+2 perícias)'],
        10: ['Segredos Mágicos', 'Inspiração de Bardo (d10)'],
        12: ['Aumento no Valor de Atributo'],
        14: ['Característica de Subclasse'],
        15: ['Inspiração de Bardo (d12)'],
        16: ['Aumento no Valor de Atributo'],
        18: ['Inspiração Superior'],
        19: ['Dádiva Épica'],
        20: ['Palavras de Criação']
      }
    },
    {
      id: 'bruxo',
      name: 'Bruxo',
      hitDie: 8,
      primaryAbility: 'CAR',
      saves: ['wis', 'cha'],
      armorProfs: 'Armadura Leve',
      weaponProfs: 'Armas Simples',
      skillCount: 2,
      skillOptions: ['arcanismo', 'enganacao', 'historia', 'intimidacao', 'investigacao', 'natureza', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'cha',
      subclasses: ['Patrono Arquifada', 'Patrono Celestial', 'Patrono O Grande Antigo', 'Patrono Ínfero'],
      featuresByLevel: {
        1: ['Invocações Místicas (1)', 'Magia de Pacto (CAR)'],
        2: ['Astúcia Mágica', 'Invocações Místicas (3)'],
        3: ['Subclasse de Bruxo'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Invocações Místicas (5)'],
        6: ['Característica de Subclasse'],
        7: ['Invocações Místicas (6)'],
        8: ['Aumento no Valor de Atributo'],
        9: ['Contatar Patrono', 'Invocações Místicas (7)'],
        10: ['Característica de Subclasse'],
        11: ['Arcana Mística (6º círculo)'],
        12: ['Aumento no Valor de Atributo', 'Invocações Místicas (8)'],
        13: ['Arcana Mística (7º círculo)'],
        14: ['Característica de Subclasse'],
        15: ['Arcana Mística (8º círculo)', 'Invocações Místicas (9)'],
        16: ['Aumento no Valor de Atributo'],
        17: ['Arcana Mística (9º círculo)'],
        18: ['Invocações Místicas (10)'],
        19: ['Dádiva Épica'],
        20: ['Mestre Místico']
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
      subclasses: ['Domínio da Guerra', 'Domínio da Luz', 'Domínio da Trapaça', 'Domínio da Vida'],
      featuresByLevel: {
        1: ['Conjuração (SAB)', 'Ordem Divina (Protetor ou Taumaturgo)'],
        2: ['Canalizar Divindade (2 usos)'],
        3: ['Subclasse de Clérigo'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Fulminar Mortos-Vivos'],
        6: ['Característica de Subclasse', 'Canalizar Divindade (3 usos)'],
        7: ['Golpes Abençoados'],
        8: ['Aumento no Valor de Atributo'],
        10: ['Intervenção Divina'],
        12: ['Aumento no Valor de Atributo'],
        14: ['Golpes Abençoados Aprimorados'],
        16: ['Aumento no Valor de Atributo'],
        17: ['Característica de Subclasse'],
        18: ['Canalizar Divindade (4 usos)'],
        19: ['Dádiva Épica'],
        20: ['Intervenção Divina Maior']
      }
    },
    {
      id: 'druida',
      name: 'Druida',
      hitDie: 8,
      primaryAbility: 'SAB',
      saves: ['int', 'wis'],
      armorProfs: 'Armadura Leve e Escudos',
      weaponProfs: 'Armas Simples',
      skillCount: 2,
      skillOptions: ['arcanismo', 'adestrar_animais', 'intuicao', 'medicina', 'natureza', 'percepcao', 'religiao', 'sobrevivencia'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: 'wis',
      subclasses: ['Círculo das Estrelas', 'Círculo da Lua', 'Círculo do Mar', 'Círculo da Terra'],
      featuresByLevel: {
        1: ['Conjuração (SAB)', 'Idioma Druídico', 'Ordem Primal (Protetor ou Xamã)'],
        2: ['Companheiro Selvagem', 'Forma Selvagem (2 usos)'],
        3: ['Subclasse de Druida'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Ressurgimento Selvagem'],
        6: ['Característica de Subclasse', 'Forma Selvagem (3 usos)'],
        7: ['Fúria Elemental'],
        8: ['Aumento no Valor de Atributo'],
        10: ['Característica de Subclasse'],
        12: ['Aumento no Valor de Atributo'],
        14: ['Característica de Subclasse'],
        15: ['Fúria Elemental Aprimorada'],
        16: ['Aumento no Valor de Atributo'],
        17: ['Forma Selvagem (4 usos)'],
        18: ['Magias Bestiais'],
        19: ['Dádiva Épica'],
        20: ['Arquidruida']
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
      subclasses: ['Feitiçaria Aberrante', 'Feitiçaria Dracônica', 'Feitiçaria Mecânica', 'Feitiçaria Selvagem'],
      featuresByLevel: {
        1: ['Conjuração (CAR)', 'Feitiçaria Inata'],
        2: ['Fonte de Magia (Pontos de Feitiçaria)', 'Metamagia (2 opções)'],
        3: ['Subclasse de Feiticeiro'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Restauração Feiticeira'],
        6: ['Característica de Subclasse'],
        7: ['Feitiçaria Encarnada'],
        8: ['Aumento no Valor de Atributo'],
        10: ['Metamagia (+2 opções)'],
        12: ['Aumento no Valor de Atributo'],
        14: ['Característica de Subclasse'],
        16: ['Aumento no Valor de Atributo'],
        17: ['Metamagia (+2 opções)'],
        18: ['Característica de Subclasse'],
        19: ['Dádiva Épica'],
        20: ['Apoteose Arcana']
      }
    },
    {
      // ID interno 'patrulheiro' preservado para compatibilidade com fichas salvas
      id: 'patrulheiro',
      name: 'Guardião',
      hitDie: 10,
      primaryAbility: 'DES e SAB',
      saves: ['str', 'dex'],
      armorProfs: 'Armaduras Leves, Médias e Escudos',
      weaponProfs: 'Armas Simples e Marciais',
      skillCount: 3,
      skillOptions: ['atletismo', 'furtividade', 'intuicao', 'investigacao', 'adestrar_animais', 'natureza', 'percepcao', 'sobrevivencia'],
      expertiseCount: 0,
      weaponMastery: 2,
      spellAbility: 'wis',
      subclasses: ['Andarilho Feérico', 'Caçador', 'Senhor das Feras', 'Vigilante das Sombras'],
      featuresByLevel: {
        1: ['Conjuração (SAB)', 'Inimigo Favorito (Marca do Predador, 2 usos)', 'Maestria em Arma (2)'],
        2: ['Estilo de Luta', 'Explorador Hábil (Especialista em 1 perícia)'],
        3: ['Subclasse de Guardião'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Ataque Extra', 'Inimigo Favorito (3 usos)'],
        6: ['Errante (+3m, Escalada e Natação)'],
        7: ['Característica de Subclasse'],
        8: ['Aumento no Valor de Atributo'],
        9: ['Especialista (+2 perícias)', 'Inimigo Favorito (4 usos)'],
        10: ['Incansável'],
        11: ['Característica de Subclasse'],
        12: ['Aumento no Valor de Atributo'],
        13: ['Predador Implacável', 'Inimigo Favorito (5 usos)'],
        14: ['Véu da Natureza'],
        15: ['Característica de Subclasse'],
        16: ['Aumento no Valor de Atributo'],
        17: ['Caçador Preciso', 'Inimigo Favorito (6 usos)'],
        18: ['Sentidos Selvagens'],
        19: ['Dádiva Épica'],
        20: ['Matador de Inimigos Favoritos']
      }
    },
    {
      id: 'guerreiro',
      name: 'Guerreiro',
      hitDie: 10,
      primaryAbility: 'FOR ou DES',
      saves: ['str', 'con'],
      armorProfs: 'Armaduras Leves, Médias, Pesadas e Escudos',
      weaponProfs: 'Armas Simples e Marciais',
      skillCount: 2,
      skillOptions: ['acrobacia', 'atletismo', 'historia', 'intimidacao', 'intuicao', 'adestrar_animais', 'percepcao', 'persuasao', 'sobrevivencia'],
      expertiseCount: 0,
      weaponMastery: 3,
      spellAbility: null,
      subclasses: ['Campeão', 'Cavaleiro Místico', 'Combatente Psíquico', 'Mestre da Batalha'],
      featuresByLevel: {
        1: ['Estilo de Luta', 'Maestria em Arma (3)', 'Recuperar Fôlego (2 usos)'],
        2: ['Mente Tática', 'Surto de Ação'],
        3: ['Subclasse de Guerreiro'],
        4: ['Aumento no Valor de Atributo', 'Recuperar Fôlego (3 usos)', 'Maestria em Arma (4)'],
        5: ['Ajuste Tático', 'Ataque Extra'],
        6: ['Aumento no Valor de Atributo'],
        7: ['Característica de Subclasse'],
        8: ['Aumento no Valor de Atributo'],
        9: ['Indomável', 'Mestre Tático'],
        10: ['Característica de Subclasse', 'Recuperar Fôlego (4 usos)', 'Maestria em Arma (5)'],
        11: ['Dois Ataques Extras'],
        12: ['Aumento no Valor de Atributo'],
        13: ['Ataques Estudados', 'Indomável (2 usos)'],
        14: ['Aumento no Valor de Atributo'],
        15: ['Característica de Subclasse'],
        16: ['Aumento no Valor de Atributo', 'Maestria em Arma (6)'],
        17: ['Indomável (3 usos)', 'Surto de Ação (2 usos)'],
        18: ['Característica de Subclasse'],
        19: ['Dádiva Épica'],
        20: ['Três Ataques Extras']
      }
    },
    {
      id: 'ladino',
      name: 'Ladino',
      hitDie: 8,
      primaryAbility: 'DES',
      saves: ['dex', 'int'],
      armorProfs: 'Armadura Leve',
      weaponProfs: 'Armas Simples e Armas Marciais com Acuidade ou Leve',
      skillCount: 4,
      skillOptions: ['acrobacia', 'atletismo', 'enganacao', 'furtividade', 'intimidacao', 'intuicao', 'investigacao', 'percepcao', 'persuasao', 'prestidigitacao'],
      expertiseCount: 2,
      weaponMastery: 2,
      spellAbility: null,
      subclasses: ['Adaga Espiritual', 'Assassino', 'Ladrão', 'Trapaceiro Arcano'],
      featuresByLevel: {
        1: ['Ataque Furtivo (1d6)', 'Especialista (2 perícias)', 'Gíria do Ladrão', 'Maestria em Arma (2)'],
        2: ['Ação Ardilosa'],
        3: ['Mira Firme', 'Subclasse de Ladino', 'Ataque Furtivo (2d6)'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Esquiva Sobrenatural', 'Golpe Astuto', 'Ataque Furtivo (3d6)'],
        6: ['Especialista (+2 perícias)'],
        7: ['Evasão', 'Talento Confiável', 'Ataque Furtivo (4d6)'],
        8: ['Aumento no Valor de Atributo'],
        9: ['Característica de Subclasse', 'Ataque Furtivo (5d6)'],
        10: ['Aumento no Valor de Atributo'],
        11: ['Golpe Astuto Aprimorado', 'Ataque Furtivo (6d6)'],
        12: ['Aumento no Valor de Atributo'],
        13: ['Característica de Subclasse', 'Ataque Furtivo (7d6)'],
        14: ['Golpes Sujos'],
        15: ['Mente Escorregadia', 'Ataque Furtivo (8d6)'],
        16: ['Aumento no Valor de Atributo'],
        17: ['Característica de Subclasse', 'Ataque Furtivo (9d6)'],
        18: ['Elusivo'],
        19: ['Dádiva Épica', 'Ataque Furtivo (10d6)'],
        20: ['Golpe de Sorte']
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
      subclasses: ['Abjurador', 'Adivinhador', 'Evocador', 'Ilusionista'],
      featuresByLevel: {
        1: ['Adepto de Ritual', 'Conjuração (INT)', 'Recuperação Arcana'],
        2: ['Acadêmico (Especialista em 1 perícia)'],
        3: ['Subclasse de Mago'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Memorizar Magia'],
        6: ['Característica de Subclasse'],
        8: ['Aumento no Valor de Atributo'],
        10: ['Característica de Subclasse'],
        12: ['Aumento no Valor de Atributo'],
        14: ['Característica de Subclasse'],
        16: ['Aumento no Valor de Atributo'],
        18: ['Maestria de Magias'],
        19: ['Dádiva Épica'],
        20: ['Assinatura Mágica']
      }
    },
    {
      id: 'monge',
      name: 'Monge',
      hitDie: 8,
      primaryAbility: 'DES e SAB',
      saves: ['str', 'dex'],
      armorProfs: 'Nenhuma',
      weaponProfs: 'Armas Simples e Marciais com a propriedade Leve',
      skillCount: 2,
      skillOptions: ['acrobacia', 'atletismo', 'furtividade', 'historia', 'intuicao', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 0,
      spellAbility: null,
      unarmoredType: 'monk',
      subclasses: ['Combatente da Mão Espalmada', 'Combatente da Misericórdia', 'Combatente das Sombras', 'Combatente dos Elementos'],
      featuresByLevel: {
        1: ['Artes Marciais (d6)', 'Defesa sem Armadura (10 + DES + SAB)'],
        2: ['Foco do Monge (Pontos de Foco)', 'Movimento sem Armadura (+3m)', 'Metabolismo Incomum'],
        3: ['Defletir Ataques', 'Subclasse de Monge'],
        4: ['Aumento no Valor de Atributo', 'Queda Lenta'],
        5: ['Ataque Extra', 'Golpe Atordoante', 'Artes Marciais (d8)'],
        6: ['Golpes Potencializados', 'Característica de Subclasse', 'Movimento sem Armadura (+4,5m)'],
        7: ['Evasão'],
        8: ['Aumento no Valor de Atributo'],
        9: ['Movimento Acrobático'],
        10: ['Foco Aprimorado', 'Restauro Pessoal', 'Movimento sem Armadura (+6m)'],
        11: ['Característica de Subclasse', 'Artes Marciais (d10)'],
        12: ['Aumento no Valor de Atributo'],
        13: ['Defletir Energia'],
        14: ['Sobrevivente Disciplinado', 'Movimento sem Armadura (+7,5m)'],
        15: ['Foco Perfeito'],
        16: ['Aumento no Valor de Atributo'],
        17: ['Característica de Subclasse', 'Artes Marciais (d12)'],
        18: ['Defesa Superior', 'Movimento sem Armadura (+9m)'],
        19: ['Dádiva Épica'],
        20: ['Corpo e Mente']
      }
    },
    {
      id: 'paladino',
      name: 'Paladino',
      hitDie: 10,
      primaryAbility: 'FOR e CAR',
      saves: ['wis', 'cha'],
      armorProfs: 'Armaduras Leves, Médias, Pesadas e Escudos',
      weaponProfs: 'Armas Simples e Marciais',
      skillCount: 2,
      skillOptions: ['atletismo', 'intimidacao', 'intuicao', 'medicina', 'persuasao', 'religiao'],
      expertiseCount: 0,
      weaponMastery: 2,
      spellAbility: 'cha',
      subclasses: ['Juramento da Devoção', 'Juramento da Glória', 'Juramento da Vingança', 'Juramento dos Anciões'],
      featuresByLevel: {
        1: ['Conjuração (CAR)', 'Maestria em Arma (2)', 'Mãos Consagradas (5 × Nível)'],
        2: ['Destruição do Paladino (Destruição Divina)', 'Estilo de Luta'],
        3: ['Canalizar Divindade (2 usos)', 'Subclasse de Paladino'],
        4: ['Aumento no Valor de Atributo'],
        5: ['Ataque Extra', 'Montaria Fiel'],
        6: ['Aura de Proteção (3m)'],
        7: ['Característica de Subclasse'],
        8: ['Aumento no Valor de Atributo'],
        9: ['Repudiar Inimigos'],
        10: ['Aura de Coragem'],
        11: ['Golpes Radiantes (+1d8)', 'Canalizar Divindade (3 usos)'],
        12: ['Aumento no Valor de Atributo'],
        14: ['Toque Restaurador'],
        15: ['Característica de Subclasse'],
        16: ['Aumento no Valor de Atributo'],
        18: ['Aura Expandida (9m)'],
        19: ['Dádiva Épica'],
        20: ['Característica de Subclasse']
      }
    }
  ];

  // Espécies em ordem alfabética oficial (IDs 'halfling' e 'tiefling' preservados para compatibilidade)
  const SPECIES = [
    {
      id: 'aasimar',
      name: 'Aasimar',
      size: 'Médio ou Pequeno',
      speed: 9,
      darkvision: 18,
      traits: [
        'Resistência Celestial (Necrótico e Radiante)',
        'Visão no Escuro (18m)',
        'Mãos Curativas (d4s = BP, 1x/DL)',
        'Portador da Luz (truque Luz)',
        'Revelação Celestial (nível 3: Asas Celestiais, Manto Necrótico ou Transfiguração Radiante)'
      ]
    },
    {
      id: 'anao',
      name: 'Anão',
      size: 'Médio',
      speed: 9,
      darkvision: 36,
      traits: [
        'Visão no Escuro (36m)',
        'Resistência a Toxinas (Resistência a Venenoso e Vantagem contra Envenenado)',
        'Tenacidade Anã (+1 PV Máx por nível)',
        'Conhecimento de Pedras (Sismiconsciência 18m, BP/DL)'
      ]
    },
    {
      id: 'draconato',
      name: 'Draconato',
      size: 'Médio',
      speed: 9,
      darkvision: 18,
      traits: [
        'Herança Dracônica (Azul, Branco, Bronze, Cobre, Latão, Negro, Ouro, Prata, Verde ou Vermelho)',
        'Ataque de Sopro (Cone 4,5m ou Linha 9m, 1d10–4d10, BP/DL)',
        'Resistência a Dano (conforme Herança Dracônica)',
        'Visão no Escuro (18m)',
        'Voo Dracônico (nível 5, 10 min, 1x/DL)'
      ]
    },
    {
      id: 'elfo',
      name: 'Elfo',
      size: 'Médio',
      speed: 9,
      darkvision: 18,
      traits: [
        'Visão no Escuro (18m)',
        'Linhagem Élfica (Alto Elfo, Drow ou Elfo Silvestre)',
        'Ancestralidade Feérica',
        'Sentidos Aguçados (Intuição, Percepção ou Sobrevivência)',
        'Transe (Descanso Longo em 4h)'
      ]
    },
    {
      id: 'gnomo',
      name: 'Gnomo',
      size: 'Pequeno',
      speed: 9,
      darkvision: 18,
      traits: [
        'Visão no Escuro (18m)',
        'Astúcia de Gnomo (Vantagem em salvaguardas de INT, SAB e CAR)',
        'Linhagem Gnômica (Gnomo das Rochas ou Gnomo do Bosque)'
      ]
    },
    {
      id: 'golias',
      name: 'Golias',
      size: 'Médio',
      speed: 10.5,
      darkvision: 0,
      traits: [
        'Ancestralidade Gigante (Colina, Fogo, Gelo, Nuvens, Pedra ou Tempestade; BP/DL)',
        'Forma Grande (nível 5, 10 min, 1x/DL)',
        'Porte Poderoso'
      ]
    },
    {
      id: 'humano',
      name: 'Humano',
      size: 'Médio ou Pequeno',
      speed: 9,
      darkvision: 0,
      traits: [
        'Eficiente (ganha Inspiração Heroica após Descanso Longo)',
        'Hábil (+1 perícia à escolha)',
        'Versátil (+1 Talento de Origem extra)'
      ]
    },
    {
      id: 'orc',
      name: 'Orc',
      size: 'Médio',
      speed: 9,
      darkvision: 36,
      traits: [
        'Pico de Adrenalina (Correr como Ação Bônus + PV Temp = BP; BP/DC ou DL)',
        'Visão no Escuro (36m)',
        'Vigor Implacável (fica com 1 PV ao cair a 0 PV, 1x/DL)'
      ]
    },
    {
      id: 'halfling',
      name: 'Pequenino',
      size: 'Pequeno',
      speed: 9,
      darkvision: 0,
      traits: [
        'Corajoso (Vantagem contra Amedrontado)',
        'Agilidade Pequenina',
        'Sorte (rerrola 1 natural no d20)',
        'Furtividade Natural'
      ]
    },
    {
      id: 'tiefling',
      name: 'Tiferino',
      size: 'Médio ou Pequeno',
      speed: 9,
      darkvision: 18,
      traits: [
        'Visão no Escuro (18m)',
        'Legado Ínfero (Abissal, Ctônico ou Infernal)',
        'Presença Sobrenatural (truque Taumaturgia)'
      ]
    }
  ];

  // Antecedentes em ordem alfabética oficial (ID 'viajante' preservado para Andarilho)
  const BACKGROUNDS = [
    {
      id: 'acolito',
      name: 'Acólito',
      abilities: ['int', 'wis', 'cha'],
      feat: 'iniciado_clerigo',
      skills: ['intuicao', 'religiao'],
      tool: 'Suprimentos de Calígrafo',
      equipment: '(A) Suprimentos de Calígrafo, Livro (orações), Símbolo Sagrado, Pergaminho (10 folhas), Túnica, 8 PO; ou (B) 50 PO'
    },
    {
      id: 'viajante',
      name: 'Andarilho',
      abilities: ['dex', 'wis', 'cha'],
      feat: 'sortudo',
      skills: ['furtividade', 'intuicao'],
      tool: 'Ferramentas de Ladrão',
      equipment: '(A) 2 Adagas, Ferramentas de Ladrão, Kit de Jogos (qualquer um), 2 Algibeiras, Roupas de Viagem, Saco de Dormir, 16 PO; ou (B) 50 PO'
    },
    {
      id: 'artesao',
      name: 'Artesão',
      abilities: ['str', 'dex', 'int'],
      feat: 'artifice',
      skills: ['investigacao', 'persuasao'],
      tool: 'Ferramentas de Artesão (escolha 1 tipo)',
      equipment: '(A) Ferramentas de Artesão (a escolhida), 2 Algibeiras, Roupas de Viagem, 32 PO; ou (B) 50 PO'
    },
    {
      id: 'artista',
      name: 'Artista',
      abilities: ['str', 'dex', 'cha'],
      feat: 'musico',
      skills: ['acrobacia', 'atuacao'],
      tool: 'Instrumento Musical (escolha 1 tipo)',
      equipment: '(A) Instrumento Musical (o escolhido), Espelho, 2 Fantasias, Perfume, Roupas de Viagem, 11 PO; ou (B) 50 PO'
    },
    {
      id: 'charlatao',
      name: 'Charlatão',
      abilities: ['dex', 'con', 'cha'],
      feat: 'habilidoso',
      skills: ['enganacao', 'prestidigitacao'],
      tool: 'Kit de Falsificação',
      equipment: '(A) Kit de Falsificação, Fantasia, Roupas Finas, 15 PO; ou (B) 50 PO'
    },
    {
      id: 'criminoso',
      name: 'Criminoso',
      abilities: ['dex', 'con', 'int'],
      feat: 'alerta',
      skills: ['furtividade', 'prestidigitacao'],
      tool: 'Ferramentas de Ladrão',
      equipment: '(A) 2 Adagas, Ferramentas de Ladrão, 2 Algibeiras, Pé de Cabra, Roupas de Viagem, 16 PO; ou (B) 50 PO'
    },
    {
      id: 'eremita',
      name: 'Eremita',
      abilities: ['con', 'wis', 'cha'],
      feat: 'curandeiro',
      skills: ['medicina', 'religiao'],
      tool: 'Kit de Herbalismo',
      equipment: '(A) Cajado, Kit de Herbalismo, Lâmpada, Livro (filosofia), Óleo (3 frascos), Roupas de Viagem, Saco de Dormir, 16 PO; ou (B) 50 PO'
    },
    {
      id: 'escriba',
      name: 'Escriba',
      abilities: ['dex', 'int', 'wis'],
      feat: 'habilidoso',
      skills: ['investigacao', 'percepcao'],
      tool: 'Suprimentos de Calígrafo',
      equipment: '(A) Suprimentos de Calígrafo, Lâmpada, Óleo (3 frascos), Pergaminho (12 folhas), Roupas Finas, 23 PO; ou (B) 50 PO'
    },
    {
      id: 'fazendeiro',
      name: 'Fazendeiro',
      abilities: ['str', 'con', 'wis'],
      feat: 'vigoroso',
      skills: ['adestrar_animais', 'natureza'],
      tool: 'Ferramentas de Carpinteiro',
      equipment: '(A) Foice, Ferramentas de Carpinteiro, Kit de Curandeiro, Balde de Ferro, Pá, 30 PO; ou (B) 50 PO'
    },
    {
      id: 'guarda',
      name: 'Guarda',
      abilities: ['str', 'int', 'wis'],
      feat: 'alerta',
      skills: ['atletismo', 'percepcao'],
      tool: 'Kit de Jogos (escolha 1 tipo)',
      equipment: '(A) Lança, Besta Leve, 20 Virotes, Kit de Jogos (o escolhido), Aljava, Grilhões, Lanterna Coberta, Roupas de Viagem, 12 PO; ou (B) 50 PO'
    },
    {
      id: 'guia',
      name: 'Guia',
      abilities: ['dex', 'con', 'wis'],
      feat: 'iniciado_druida',
      skills: ['furtividade', 'sobrevivencia'],
      tool: 'Ferramentas de Cartógrafo',
      equipment: '(A) Arco Curto, 20 Flechas, Ferramentas de Cartógrafo, Aljava, Roupas de Viagem, Saco de Dormir, Tenda, 3 PO; ou (B) 50 PO'
    },
    {
      id: 'marinheiro',
      name: 'Marinheiro',
      abilities: ['str', 'dex', 'wis'],
      feat: 'brigao_taverna',
      skills: ['acrobacia', 'percepcao'],
      tool: 'Ferramentas de Navegador',
      equipment: '(A) Adaga, Ferramentas de Navegador, Corda, Roupas de Viagem, 20 PO; ou (B) 50 PO'
    },
    {
      id: 'mercador',
      name: 'Mercador',
      abilities: ['con', 'int', 'cha'],
      feat: 'sortudo',
      skills: ['adestrar_animais', 'persuasao'],
      tool: 'Ferramentas de Navegador',
      equipment: '(A) Ferramentas de Navegador, 2 Algibeiras, Roupas de Viagem, 22 PO; ou (B) 50 PO'
    },
    {
      id: 'nobre',
      name: 'Nobre',
      abilities: ['str', 'int', 'cha'],
      feat: 'habilidoso',
      skills: ['historia', 'persuasao'],
      tool: 'Kit de Jogos (escolha 1 tipo)',
      equipment: '(A) Kit de Jogos (o escolhido), Perfume, Roupas Finas, 29 PO; ou (B) 50 PO'
    },
    {
      id: 'sabio',
      name: 'Sábio',
      abilities: ['con', 'int', 'wis'],
      feat: 'iniciado_mago',
      skills: ['arcanismo', 'historia'],
      tool: 'Suprimentos de Calígrafo',
      equipment: '(A) Cajado, Suprimentos de Calígrafo, Livro (história), Pergaminho (8 folhas), Túnica, 8 PO; ou (B) 50 PO'
    },
    {
      id: 'soldado',
      name: 'Soldado',
      abilities: ['str', 'dex', 'con'],
      feat: 'atacante_selvagem',
      skills: ['atletismo', 'intimidacao'],
      tool: 'Kit de Jogos (escolha 1 tipo)',
      equipment: '(A) Lança, Arco Curto, 20 Flechas, Kit de Curandeiro, Kit de Jogos (o escolhido), Aljava, Roupas de Viagem, 14 PO; ou (B) 50 PO'
    }
  ];

  const ITEM_PRESETS = [
    { name: 'Adaga', type: 'weapon', weight: 0.5, isLight: true, isThrown: true, damageDice: '1d4', damageType: 'Perfurante', ability: 'finesse', proficient: true, magicBonus: 0, mastery: 'rapidez', properties: 'Acuidade, Arremesso (Alcance 6/18m), Leve' },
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

    // Talento de Origem (inclui aliases antigos para fichas já salvas)
    if (low.startsWith('talento:')) {
      const fTitle = low.replace(/^talento:\s*/, '');
      const fObj = ORIGIN_FEATS.find(o => fTitle.includes(o.name.toLowerCase()))
        || (fTitle.includes('artífice') ? getFeatById('artifice') : null)
        || (fTitle.includes('brigão de taverna') ? getFeatById('brigao_taverna') : null);
      if (fObj) return fObj.desc;
    }

    // Prioriza a chave mais longa para evitar colisões (ex.: "fúria elemental" vs "fúria")
    const matches = FEATURE_DESCRIPTIONS.filter(item => low.includes(item.key));
    if (!matches.length) return '';
    matches.sort((a, b) => b.key.length - a.key.length);
    const hit = matches[0];

    if (hit.dynamic === 'sneak') {
      const dice = char ? `${Math.ceil((char.level || 1) / 2)}d6` : '1d6+';
      return `1x por turno, causa ${dice} de dano adicional com arma com Acuidade ou à Distância se tiver Vantagem no ataque, ou se houver um aliado não Incapacitado a até 1,5m do alvo (sem Desvantagem).`;
    }

    if (hit.dynamic === 'expertise') {
      const expNames = (char && Array.isArray(char.skillExpertise) && char.skillExpertise.length)
        ? char.skillExpertise.map(id => getSkillById(id)?.name || id).join(', ')
        : '';
      return expNames
        ? `Dobra seu Bônus de Proficiência nas perícias escolhidas. Ativas na ficha: ${expNames}.`
        : 'Dobra seu Bônus de Proficiência nas perícias escolhidas (configure tocando em "Editar Prof." na aba Ficha).';
    }

    if (hit.dynamic === 'habil') {
      if (char && char.classId === 'patrulheiro' && !low.includes('perícia à escolha')) {
        return 'Você obtém Especialização em 1 perícia na qual seja proficiente e aprende 2 idiomas adicionais.';
      }
      return 'Você adquire proficiência em uma perícia à sua escolha.';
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
