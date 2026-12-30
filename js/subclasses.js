window.DND55Subclasses = (() => {
  const norm = (str) =>
    String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  // ================= OPÇÕES DE CLASSE / SUBCLASSE (D&D 5.5e 2024) =================

  const METAMAGIC_OPTIONS = [
    { id: 'mm_acelerada', name: 'Magia Acelerada', cost: '2 PF', desc: 'Altera o tempo de conjuração de uma magia de 1 ação para 1 Ação Bônus (não pode conjurar outra magia de 1º círculo+ no mesmo turno).' },
    { id: 'mm_agravada', name: 'Magia Agravada', cost: '2 PF', desc: 'Concede Desvantagem a um alvo nas salvaguardas contra a magia conjurada.' },
    { id: 'mm_buscadora', name: 'Magia Buscadora', cost: '1 PF', desc: 'Ao errar uma jogada de ataque com magia, joga novamente o d20 (pode combinar com outra Metamagia).' },
    { id: 'mm_cautelosa', name: 'Magia Cautelosa', cost: '1 PF', desc: 'Até mod. CAR criaturas (mín. 1) passam automaticamente na salvaguarda e não sofrem dano se a magia normalmente causaria metade no sucesso.' },
    { id: 'mm_distante', name: 'Magia Distante', cost: '1 PF', desc: 'Dobra o alcance da magia (alcance mínimo 1,5 m) ou muda alcance Toque para 9 metros.' },
    { id: 'mm_duplicada', name: 'Magia Duplicada', cost: '1 PF', desc: 'Em magias que afetam criatura extra em círculo superior, aumenta o círculo efetivo em 1.' },
    { id: 'mm_persistente', name: 'Magia Persistente', cost: '1 PF', desc: 'Dobra a duração (mín. 1 minuto, máx. 24 horas) e concede Vantagem em salvaguardas de Concentração nela.' },
    { id: 'mm_potencializada', name: 'Magia Potencializada', cost: '1 PF', desc: 'Joga novamente até mod. CAR dados de dano (mín. 1) da magia (pode combinar com outra Metamagia).' },
    { id: 'mm_sutil', name: 'Magia Sutil', cost: '1 PF', desc: 'Conjura sem componentes Verbais, Somáticos ou Materiais que não sejam consumidos nem tenham custo especificado.' },
    { id: 'mm_transmutada', name: 'Magia Transmutada', cost: '1 PF', desc: 'Altera o tipo de dano entre Ácido, Elétrico, Gélido, Ígneo, Trovejante ou Venenoso.' }
  ];

  const ELDRITCH_INVOCATIONS = [
    { id: 'inv_armadura_sombras', name: 'Armadura de Sombras', minLevel: 1, desc: 'Conjura Armadura Arcana em si sem gastar espaço de magia.' },
    { id: 'inv_mente_mistica', name: 'Mente Mística', minLevel: 1, desc: 'Vantagem em salvaguardas de Constituição para manter Concentração.' },
    { id: 'inv_pacto_corrente', name: 'Pacto da Corrente', minLevel: 1, desc: 'Aprende Convocar Familiar (sem espaço, como ação Usar Magia) com formas especiais (Diabrete, Esfinge Maravilhosa, Pseudodragão, Quasit, Sprite, etc.) e pode ceder 1 ataque para o familiar atacar como Reação.' },
    { id: 'inv_pacto_lamina', name: 'Pacto da Lâmina', minLevel: 1, desc: 'Ação Bônus: conjura ou vincula uma arma corpo a corpo (usa Carisma no ataque/dano, pode causar dano Necrótico, Psíquico ou Radiante e serve como Foco de Conjuração).' },
    { id: 'inv_pacto_tomo', name: 'Pacto do Tomo', minLevel: 1, desc: 'Conjura o Livro das Sombras ao fim de Descanso Curto/Longo com 3 truques e 2 magias de 1º círculo com marcador Ritual de qualquer lista; serve como Foco.' },
    { id: 'inv_explosao_agonizante', name: 'Explosão Agonizante', minLevel: 2, repeatable: true, desc: 'Escolha um truque de Bruxo que cause dano: adiciona seu mod. Carisma às jogadas de dano dele.' },
    { id: 'inv_explosao_repulsiva', name: 'Explosão Repulsiva', minLevel: 2, repeatable: true, desc: 'Escolha um truque de Bruxo com jogada de ataque: ao atingir criatura Grande ou menor, empurra até 3 metros.' },
    { id: 'inv_lanca_mistica', name: 'Lança Mística', minLevel: 2, repeatable: true, desc: 'Escolha um truque de Bruxo de dano (alcance 3 m+): aumenta o alcance em 9 m × nível de Bruxo.' },
    { id: 'inv_licoes_grandes_antigos', name: 'Lições dos Grandes Antigos', minLevel: 2, repeatable: true, desc: 'Você obtém um Talento de Origem à sua escolha.' },
    { id: 'inv_mascara_muitas_faces', name: 'Máscara das Muitas Faces', minLevel: 2, desc: 'Conjura Disfarçar-se sem gastar espaço de magia.' },
    { id: 'inv_salto_sobrenatural', name: 'Salto Sobrenatural', minLevel: 2, desc: 'Conjura Salto em si sem gastar espaço de magia.' },
    { id: 'inv_vigor_infero', name: 'Vigor Ínfero', minLevel: 2, desc: 'Conjura Vitalidade Vazia em si sem gastar espaço de magia, recebendo automaticamente o valor máximo de PV Temporários.' },
    { id: 'inv_visao_diabolica', name: 'Visão Diabólica', minLevel: 2, desc: 'Vê normalmente em Meia-luz e Escuridão mágicas e não mágicas a até 36 metros.' },
    { id: 'inv_visoes_nebulosas', name: 'Visões Nebulosas', minLevel: 2, desc: 'Conjura Imagem Silenciosa sem gastar espaço de magia.' },
    { id: 'inv_investimento_corrente', name: 'Investimento do Mestre da Corrente', minLevel: 5, prereq: 'Pacto da Corrente', desc: 'Familiar ganha Voo ou Natação 12 m, ataca via Ação Bônus, usa sua CD de magia, troca dano físico por Necrótico/Radiante e ganha Resistência via sua Reação.' },
    { id: 'inv_lamina_sedenta', name: 'Lâmina Sedenta', minLevel: 5, prereq: 'Pacto da Lâmina', desc: 'Ataque Extra apenas com sua arma de pacto (2 ataques ao usar a ação Atacar).' },
    { id: 'inv_mestre_infindaveis_formas', name: 'Mestre das Infindáveis Formas', minLevel: 5, desc: 'Conjura Alterar-se sem gastar espaço de magia.' },
    { id: 'inv_olhar_duas_mentes', name: 'Olhar de Duas Mentes', minLevel: 5, desc: 'Ação Bônus: percebe pelos sentidos de criatura voluntária tocada e pode conjurar magias do espaço dela (a até 18 m).' },
    { id: 'inv_passo_ascendente', name: 'Passo Ascendente', minLevel: 5, desc: 'Conjura Levitação em si sem gastar espaço de magia.' },
    { id: 'inv_presente_profundezas', name: 'Presente das Profundezas', minLevel: 5, desc: 'Respira debaixo d\'água, ganha Natação igual ao Deslocamento e conjura Respirar na Água 1x/Descanso Longo sem espaço.' },
    { id: 'inv_punicao_mistica', name: 'Punição Mística', minLevel: 5, prereq: 'Pacto da Lâmina', desc: '1x/turno ao acertar com arma de pacto: gasta espaço de Pacto para +1d8 (+1d8/círculo) Energético e pode impor Caído (Enorme ou menor).' },
    { id: 'inv_uno_sombras', name: 'Uno com as Sombras', minLevel: 5, desc: 'Em Meia-luz ou Escuridão, conjura Invisibilidade em si sem gastar espaço de magia.' },
    { id: 'inv_lamento_sepulturas', name: 'Lamento das Sepulturas', minLevel: 7, desc: 'Conjura Falar com Mortos sem gastar espaço de magia.' },
    { id: 'inv_presente_protetores', name: 'Presente dos Protetores', minLevel: 9, prereq: 'Pacto do Tomo', desc: 'Página no Livro das Sombras para até mod. CAR nomes (mín. 1): ao cair a 0 PV sem morte instantânea, fica com 1 PV (1x/Descanso Longo).' },
    { id: 'inv_sorvedouro_vida', name: 'Sorvedouro de Vida', minLevel: 9, prereq: 'Pacto da Lâmina', desc: '1x/turno ao acertar com arma de pacto: +1d6 Necrótico, Psíquico ou Radiante e pode gastar 1 Dado de Vida para recuperar resultado + mod. CON PV.' },
    { id: 'inv_visoes_reinos_distantes', name: 'Visões de Reinos Distantes', minLevel: 9, desc: 'Conjura Olho Arcano sem gastar espaço de magia.' },
    { id: 'inv_lamina_devoradora', name: 'Lâmina Devoradora', minLevel: 12, prereq: 'Lâmina Sedenta', desc: 'O Ataque Extra de Lâmina Sedenta passa a conceder dois ataques extras (3 ataques no total).' },
    { id: 'inv_visao_bruxa', name: 'Visão da Bruxa', minLevel: 15, desc: 'Adquire Visão Verdadeira com alcance de 9 metros.' }
  ];

  const BATTLE_MASTER_MANEUVERS = [
    { id: 'man_aparar', name: 'Aparar', desc: 'Reação ao sofrer dano corpo a corpo: reduz o dano pelo Dado de Superioridade + mod. FOR ou DES.' },
    { id: 'man_ataque_ameacador', name: 'Ataque Ameaçador', desc: 'Ao acertar: soma o dado ao dano; alvo faz salvaguarda de SAB ou fica Amedrontado até o fim do seu próximo turno.' },
    { id: 'man_ataque_varredura', name: 'Ataque de Varredura', desc: 'Ao acertar corpo a corpo: outra criatura a até 1,5 m do alvo atingida pela mesma jogada sofre dano igual ao dado.' },
    { id: 'man_ataque_estendido', name: 'Ataque Estendido', desc: 'Ação Bônus: usa Correr; se mover 1,5 m+ em linha reta antes de ataque corpo a corpo, soma o dado ao dano.' },
    { id: 'man_ataque_distrair', name: 'Ataque para Distrair', desc: 'Ao acertar: soma o dado ao dano; próximo ataque de outro atacante contra o alvo até seu próximo turno tem Vantagem.' },
    { id: 'man_ataque_preciso', name: 'Ataque Preciso', desc: 'Ao errar uma jogada de ataque: soma o dado à jogada de ataque.' },
    { id: 'man_ataque_provocante', name: 'Ataque Provocante', desc: 'Ao acertar: soma o dado ao dano; salvaguarda de SAB ou Desvantagem contra alvos diferentes de você até o fim do seu próximo turno.' },
    { id: 'man_avaliacao_tatica', name: 'Avaliação Tática', desc: 'Soma o dado a um teste de História, Investigação ou Intuição.' },
    { id: 'man_contra_ataque', name: 'Contra-ataque', desc: 'Reação quando erram ataque corpo a corpo contra você: realiza 1 ataque corpo a corpo somando o dado ao dano.' },
    { id: 'man_desarme', name: 'Desarme', desc: 'Ao acertar: soma o dado ao dano; salvaguarda de FOR ou o alvo solta um objeto que esteja segurando.' },
    { id: 'man_emboscada', name: 'Emboscada', desc: 'Soma o dado a um teste de Furtividade ou à jogada de Iniciativa.' },
    { id: 'man_encontrao', name: 'Encontrão', desc: 'Ao acertar: soma o dado ao dano; alvo Grande ou menor faz salvaguarda de FOR ou é empurrado até 4,5 metros.' },
    { id: 'man_finta', name: 'Finta', desc: 'Ação Bônus: Vantagem no próximo ataque contra alvo a 1,5 m neste turno; se acertar, soma o dado ao dano.' },
    { id: 'man_gato_por_lebre', name: 'Gato Por Lebre', desc: 'Troca de lugar com aliado voluntário a 1,5 m (sem provocar AdO) e concede bônus na CA igual ao dado a você ou a ele.' },
    { id: 'man_golpe_comandante', name: 'Golpe do Comandante', desc: 'Substitui 1 ataque para um aliado realizar 1 ataque como Reação, somando o dado ao dano.' },
    { id: 'man_manobrar', name: 'Manobrar', desc: 'Ao acertar: soma o dado ao dano e um aliado pode usar Reação para mover até metade do Deslocamento sem provocar AdO do alvo.' },
    { id: 'man_movimentacao_evasiva', name: 'Movimentação Evasiva', desc: 'Ação Bônus: usa Desengajar e soma o dado à sua CA até o início do seu próximo turno.' },
    { id: 'man_presenca_autoridade', name: 'Presença de Autoridade', desc: 'Soma o dado a um teste de Atuação, Intimidação ou Persuasão.' },
    { id: 'man_prostrar', name: 'Prostrar', desc: 'Ao acertar: soma o dado ao dano; alvo Grande ou menor faz salvaguarda de FOR ou fica Caído.' },
    { id: 'man_recuperar_energia', name: 'Recuperar Energia', desc: 'Ação Bônus: aliado a até 9 m ganha PV Temporários iguais ao dado + metade do nível de Guerreiro.' }
  ];

  // ================= SUBCLASSES POR CLASSE (D&D 5.5e 2024 PT-BR) =================

  const SUBCLASSES = {
    barbaro: [
      {
        id: 'arvore_do_mundo',
        name: 'Trilha da Árvore do Mundo',
        tagline: 'Entrelace as Raízes e Ramos do Multiverso',
        summary: 'Conecta sua Fúria à Yggdrasil para conceder PV Temporários, puxar inimigos com ramos e se teleportar.',
        featuresByLevel: {
          3: [
            {
              name: 'Vitalidade da Árvore',
              desc: 'Surto de Vitalidade: ao ativar Fúria, ganha PV Temporários iguais ao seu nível de Bárbaro. Força Revigorante: no início de cada turno em Fúria, escolha outra criatura a até 3 m para ganhar PV Temporários iguais a uma quantidade de d6s igual ao seu bônus de Dano da Fúria (somem ao fim da Fúria).'
            }
          ],
          6: [
            {
              name: 'Ramos da Árvore',
              desc: 'Enquanto em Fúria, quando uma criatura à vista inicia o turno a até 9 m, use sua Reação: salvaguarda de Força (CD 8 + FOR + BP) ou é teleportada para um espaço desocupado a até 1,5 m de você e você pode reduzir o Deslocamento dela a 0 até o fim do turno.'
            }
          ],
          10: [
            {
              name: 'Raízes Devastadoras',
              desc: 'No seu turno, seu alcance aumenta em 3 m com armas corpo a corpo Pesadas ou Versáteis. Ao acertar com elas no seu turno, pode ativar a propriedade de maestria Derrubar ou Empurrar além de outra maestria da arma.'
            }
          ],
          14: [
            {
              name: 'Percorrer a Árvore',
              desc: 'Ao ativar Fúria e como Ação Bônus enquanto estiver em Fúria, pode se teleportar até 18 m para espaço desocupado à vista. 1x por Fúria, pode estender para 45 m levando até 6 criaturas voluntárias a até 3 m de você.'
            }
          ]
        }
      },
      {
        id: 'berserker',
        name: 'Trilha do Berserker',
        tagline: 'Canalize sua Fúria em um Frenesi Violento',
        summary: 'Foca em dano massivo com Ataque Imprudente, imunidade a controle mental e contra-ataques.',
        featuresByLevel: {
          3: [
            {
              name: 'Frenesi',
              desc: 'Ao usar Ataque Imprudente enquanto em Fúria, o primeiro alvo atingido no seu turno com ataque baseado em Força sofre dano adicional igual a uma quantidade de d6s igual ao seu bônus de Dano da Fúria (mesmo tipo da arma/Ataque Desarmado).'
            }
          ],
          6: [
            {
              name: 'Fúria Irracional',
              desc: 'Enquanto em Fúria, você tem Imunidade às condições Amedrontado e Enfeitiçado. Se estiver sob uma delas ao entrar em Fúria, ela se encerra.'
            }
          ],
          10: [
            {
              name: 'Retaliação',
              desc: 'Quando sofrer dano de uma criatura a até 1,5 m, pode usar sua Reação para realizar um ataque corpo a corpo contra ela com arma ou Ataque Desarmado.'
            }
          ],
          14: [
            {
              name: 'Presença Intimidante',
              desc: 'Ação Bônus: criaturas à sua escolha em uma Emanação de 9 m fazem salvaguarda de Sabedoria (CD 8 + FOR + BP) ou ficam Amedrontadas por 1 minuto (repetem no fim de cada turno). 1x/Descanso Longo, ou gaste 1 uso de Fúria para restaurar.'
            }
          ]
        }
      },
      {
        id: 'coracao_selvagem',
        name: 'Trilha do Coração Selvagem',
        tagline: 'Ande em Comunhão com o Mundo Animal',
        summary: 'Manifesta aspectos animais versáteis na Fúria (Águia, Lobo, Urso, Coruja, Pantera, Salmão, Carneiro, Falcão, Leão).',
        featuresByLevel: {
          3: [
            {
              name: 'Arauto da Fauna',
              desc: 'Pode conjurar Falar com Animais e Sentido Feral apenas como Rituais (Sabedoria é o atributo de conjuração).'
            },
            {
              name: 'Fúria dos Selvagens',
              desc: 'Sempre que ativar Fúria, escolha: Águia (Correr e Desengajar como parte da Ação Bônus e como Ação Bônus em Fúria), Lobo (aliados têm Vantagem em ataques contra inimigos a até 1,5 m de você) ou Urso (Resistência a todos os danos exceto Energético, Necrótico, Psíquico e Radiante).'
            }
          ],
          6: [
            {
              name: 'Aspecto dos Selvagens',
              desc: 'Escolha uma opção (pode trocar ao fim de Descanso Longo): Coruja (Visão no Escuro 18 m ou +18 m), Pantera (Escalada igual ao Deslocamento) ou Salmão (Natação igual ao Deslocamento).'
            }
          ],
          10: [
            {
              name: 'Arauto da Natureza',
              desc: 'Pode conjurar Comunhão com a Natureza apenas como Ritual (Sabedoria é o atributo de conjuração).'
            }
          ],
          14: [
            {
              name: 'Poder dos Selvagens',
              desc: 'Sempre que ativar Fúria, escolha: Carneiro (impõe Caído em criatura Grande ou menor ao acertar corpo a corpo), Falcão (Voo igual ao Deslocamento sem armadura) ou Leão (inimigos a até 1,5 m têm Desvantagem contra outros alvos que não você).'
            }
          ]
        }
      },
      {
        id: 'fanatico',
        name: 'Trilha do Fanático',
        tagline: 'Fúria em Êxtase com um Deus',
        summary: 'Canaliza bênçãos divinas com cura própria, dano Radiante/Necrótico extra e voo celestial.',
        featuresByLevel: {
          3: [
            {
              name: 'Campeão dos Deuses',
              desc: 'Reserva de 4d12 (sobe para 5 no nv. 6, 6 no nv. 12 e 7 no nv. 17). Como Ação Bônus, gaste dados da reserva para se curar no valor jogado. Recupera tudo em Descanso Longo.'
            },
            {
              name: 'Fúria Divina',
              desc: 'Enquanto em Fúria, a primeira criatura atingida por turno com arma ou Ataque Desarmado sofre 1d6 + metade do nível de Bárbaro (arred. baixo) de dano adicional Necrótico ou Radiante.'
            }
          ],
          6: [
            {
              name: 'Concentração Fanática',
              desc: '1x por Fúria ativa, ao falhar em uma salvaguarda, pode jogá-la novamente com bônus igual ao seu bônus de Dano da Fúria.'
            }
          ],
          10: [
            {
              name: 'Presença Zelosa',
              desc: 'Ação Bônus: até 10 outras criaturas a até 18 m ganham Vantagem em ataques e salvaguardas até o início do seu próximo turno. 1x/Descanso Longo, ou gaste 1 uso de Fúria para restaurar.'
            }
          ],
          14: [
            {
              name: 'Fúria dos Deuses',
              desc: '1x/Descanso Longo, ao entrar em Fúria assume forma divina por 1 minuto (ou até 0 PV): Resistência a Necrótico, Psíquico e Radiante; Voo igual ao Deslocamento (paira); e Reação (gastando 1 Fúria) quando criatura a até 9 m cair a 0 PV para deixá-la com PV iguais ao seu nível de Bárbaro.'
            }
          ]
        }
      }
    ],

    bardo: [
      {
        id: 'colegio_bravura',
        name: 'Colégio da Bravura',
        tagline: 'Cante os Feitos dos Heróis Antigos',
        summary: 'Bardo marcial com armas Marciais, armaduras Médias, Escudos, Ataque Extra e Inspiração em Combate.',
        featuresByLevel: {
          3: [
            {
              name: 'Inspiração em Combate',
              desc: 'Aliados com seu dado de Inspiração de Bardo podem usá-lo para: Defensivo (Reação ao ser atingido para somar o dado à CA contra aquele ataque) ou Ofensivo (somar o dado ao dano ao acertar um ataque).'
            },
            {
              name: 'Treinamento Marcial',
              desc: 'Adquire proficiência com armas Marciais, armaduras Médias e Escudos. Pode usar arma Simples ou Marcial como Foco de Conjuração de Bardo.'
            }
          ],
          6: [
            {
              name: 'Ataque Extra',
              desc: 'Ataca duas vezes ao usar a ação Atacar no seu turno. Pode substituir um desses ataques pela conjuração de um truque com tempo de 1 ação.'
            }
          ],
          14: [
            {
              name: 'Magia de Batalha',
              desc: 'Após conjurar uma magia com tempo de conjuração de 1 ação, pode realizar 1 ataque com arma como Ação Bônus.'
            }
          ]
        }
      },
      {
        id: 'colegio_danca',
        name: 'Colégio da Dança',
        tagline: 'Mova-se em Harmonia com o Cosmos',
        summary: 'Combate desarmado ágil sem armadura usando Destreza e Carisma, bônus de Iniciativa e Evasão em grupo.',
        featuresByLevel: {
          3: [
            {
              name: 'Ginga Fascinante',
              desc: 'Sem armadura nem Escudo: CA base = 10 + DES + CAR; Vantagem em Atuação dançando; Ataque Desarmado usa DES e causa dado de Inspiração + DES (sem gastar dado); ao gastar Inspiração de Bardo, pode fazer 1 Ataque Desarmado como parte da mesma ação/Ação Bônus/Reação.'
            }
          ],
          6: [
            {
              name: 'Gingado Coordenado',
              desc: 'Ao jogar Iniciativa (sem estar Incapacitado), pode gastar 1 Inspiração de Bardo e jogar o dado: você e aliados a até 9 m somam o resultado à Iniciativa.'
            },
            {
              name: 'Movimento Inspirador',
              desc: 'Quando um inimigo à vista encerra o turno a até 1,5 m, use Reação + 1 Inspiração para mover até metade do Deslocamento sem AdO; 1 aliado a até 9 m pode usar Reação para fazer o mesmo.'
            }
          ],
          14: [
            {
              name: 'Evasão Liderada',
              desc: 'Em salvaguardas de Destreza para metade do dano, sofre 0 no sucesso e metade na falha (se não estiver Incapacitado). Pode compartilhar esse benefício com criaturas a até 1,5 m que também façam a salvaguarda.'
            }
          ]
        }
      },
      {
        id: 'colegio_conhecimento',
        name: 'Colégio do Conhecimento',
        tagline: 'Explore as Profundezas do Conhecimento Mágico',
        summary: 'Mestre em perícias, debuff de inimigos com Reação e magias extras de outras classes.',
        featuresByLevel: {
          3: [
            {
              name: 'Palavras de Interrupção',
              desc: 'Reação + 1 Inspiração quando criatura à vista a até 18 m joga dano ou passa em teste de atributo/ataque: joga o dado de Inspiração e subtrai do resultado dela.'
            },
            {
              name: 'Proficiências Bônus',
              desc: 'Você adquire proficiência em três perícias à sua escolha.'
            }
          ],
          6: [
            {
              name: 'Descobertas Mágicas',
              desc: 'Aprende 2 magias (truque ou círculo que possa conjurar) das listas de Clérigo, Druida ou Mago; sempre preparadas e substituíveis ao subir de nível.'
            }
          ],
          14: [
            {
              name: 'Perícia Inigualável',
              desc: 'Ao falhar em teste de atributo ou jogada de ataque, gaste 1 Inspiração para somar o dado ao d20. Se ainda falhar, o uso não é gasto.'
            }
          ]
        }
      },
      {
        id: 'colegio_glamour',
        name: 'Colégio do Glamour',
        tagline: 'Teça Magia Feérica Fascinante',
        summary: 'Encantamento feérico, PV Temporários + reposicionamento para aliados e Comando em Ação Bônus.',
        alwaysPreparedSpells: {
          3: ['Enfeitiçar Pessoa', 'Reflexos'],
          6: ['Comando']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magia Fascinante',
              desc: 'Sempre tem Enfeitiçar Pessoa e Reflexos preparadas. Ao conjurar magia de Encantamento/Ilusão com espaço, 1 criatura a até 18 m faz salvaguarda de SAB ou fica Amedrontada ou Enfeitiçada por 1 minuto (1x/Descanso Longo ou gaste 1 Inspiração).'
            },
            {
              name: 'Manto de Inspiração',
              desc: 'Ação Bônus + 1 Inspiração: até mod. CAR criaturas (mín. 1) a até 18 m ganham PV Temporários = 2× resultado do dado e podem usar Reação para mover até o Deslocamento sem provocar AdO.'
            }
          ],
          6: [
            {
              name: 'Manto de Majestade',
              desc: 'Sempre tem Comando preparada. Ação Bônus (Concentração, 1 min): conjura Comando sem espaço e pode repetir como Ação Bônus nos turnos seguintes; criaturas Enfeitiçadas por você falham automaticamente. 1x/Descanso Longo ou gaste espaço de 3º círculo+.'
            }
          ],
          14: [
            {
              name: 'Majestade Inquebrável',
              desc: 'Ação Bônus (1 min ou até Incapacitado): 1x/turno quando atingido por ataque, atacante faz salvaguarda de Carisma contra sua CD ou o ataque falha. 1x/Descanso Curto ou Longo.'
            }
          ]
        }
      }
    ],

    bruxo: [
      {
        id: 'patrono_arquifada',
        name: 'Patrono Arquifada',
        tagline: 'Faça Acordos com Feéricos Excêntricos',
        summary: 'Alta mobilidade com Passo Nebuloso gratuito e efeitos feéricos ao se teleportar.',
        alwaysPreparedSpells: {
          3: ['Acalmar Emoções', 'Fogo das Fadas', 'Força Espectral', 'Passo Nebuloso', 'Sono'],
          5: ['Crescimento de Plantas', 'Piscar'],
          7: ['Dominar Fera', 'Invisibilidade Maior'],
          9: ['Dominar Pessoa', 'Similaridade']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magias de Pacto da Arquifada',
              desc: 'Magias sempre preparadas conforme nível: Nv.3 Acalmar Emoções, Fogo das Fadas, Força Espectral, Passo Nebuloso, Sono; Nv.5 Crescimento de Plantas, Piscar; Nv.7 Dominar Fera, Invisibilidade Maior; Nv.9 Dominar Pessoa, Similaridade.'
            },
            {
              name: 'Passos Feéricos',
              desc: 'Conjura Passo Nebuloso sem espaço mod. CAR vezes (mín. 1) por Descanso Longo. Ao conjurar, pode aplicar: Passo Provocante (criaturas a 1,5 m de onde saiu fazem SG SAB ou têm Desvantagem contra outros alvos) ou Passo Revigorante (você ou criatura a 3 m ganha 1d10 PV Temporários).'
            }
          ],
          6: [
            {
              name: 'Fuga em Névoa',
              desc: 'Pode conjurar Passo Nebuloso como Reação ao sofrer dano. Novas opções para Passos Feéricos: Passo Desvanecedor (Invisível até início do próximo turno/atacar/conjurar) e Passo Terrível (criaturas a 1,5 m da saída ou chegada fazem SG SAB ou sofrem 2d10 Psíquico).'
            }
          ],
          10: [
            {
              name: 'Defesas Sedutoras',
              desc: 'Imune à condição Enfeitiçado. Reação ao ser atingido por ataque: reduz o dano pela metade e o atacante faz SG SAB ou sofre dano Psíquico igual ao dano que você sofreu (1x/Descanso Longo ou gaste espaço de Pacto).'
            }
          ],
          14: [
            {
              name: 'Magia Sedutora',
              desc: 'Imediatamente após conjurar magia de Encantamento ou Ilusão com 1 ação e espaço de magia, pode conjurar Passo Nebuloso como parte da mesma ação sem gastar espaço.'
            }
          ]
        }
      },
      {
        id: 'patrono_celestial',
        name: 'Patrono Celestial',
        tagline: 'Invoque o Poder dos Céus',
        summary: 'Bruxo curandeiro e radiante com reserva de cura em Ação Bônus e resiliência divina.',
        alwaysPreparedSpells: {
          3: ['Auxílio', 'Chama Sagrada', 'Curar Ferimentos', 'Luz', 'Raio Guia', 'Restauração Menor'],
          5: ['Luz do Dia', 'Revivificar'],
          7: ['Defensor da Fé', 'Muralha de Fogo'],
          9: ['Convocar Celestial', 'Restauração Maior']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Luz Medicinal',
              desc: 'Reserva de (1 + nível de Bruxo) d6s. Ação Bônus: cura a si ou criatura à vista a até 18 m gastando até mod. CAR dados (mín. 1). Recupera tudo em Descanso Longo.'
            },
            {
              name: 'Magia de Pacto do Celestial',
              desc: 'Magias sempre preparadas: Nv.3 Auxílio, Chama Sagrada, Curar Ferimentos, Luz, Raio Guia, Restauração Menor; Nv.5 Luz do Dia, Revivificar; Nv.7 Defensor da Fé, Muralha de Fogo; Nv.9 Convocar Celestial, Restauração Maior.'
            }
          ],
          6: [
            {
              name: 'Alma Radiante',
              desc: 'Resistência a dano Radiante. 1x/turno, ao conjurar magia que cause dano Ígneo ou Radiante, soma seu mod. Carisma ao dano contra um alvo.'
            }
          ],
          10: [
            {
              name: 'Resiliência Celestial',
              desc: 'Ao usar Astúcia Mágica ou completar Descanso Curto/Longo: ganha PV Temporários = nível de Bruxo + mod. CAR; até 5 criaturas à vista ganham metade do nível de Bruxo + mod. CAR.'
            }
          ],
          14: [
            {
              name: 'Vingança Calcinante',
              desc: '1x/Descanso Longo: quando você ou aliado a até 18 m for fazer Salvaguarda Contra Morte, recupera metade dos PV máximos, encerra Caído, e criaturas à escolha a até 9 m sofrem 2d8 + mod. CAR Radiante e ficam Cegas até o fim do turno.'
            }
          ]
        }
      },
      {
        id: 'patrono_grande_antigo',
        name: 'Patrono O Grande Antigo',
        tagline: 'Descubra o Conhecimento Proibido de Seres Inefáveis',
        summary: 'Telepatia, conjuração discreta de Encantamento/Ilusão, dano Psíquico e aberrações invocadas.',
        alwaysPreparedSpells: {
          3: ['Detectar Pensamentos', 'Força Espectral', 'Gargalhada Nefasta de Tasha', 'Sussurros Dissonantes'],
          5: ['Clarividência', 'Fome de Hadar'],
          7: ['Confusão', 'Invocar Aberração'],
          9: ['Modificar Memória', 'Telecinese'],
          10: ['Danação']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magias de Pacto do Grande Antigo',
              desc: 'Magias sempre preparadas: Nv.3 Detectar Pensamentos, Força Espectral, Gargalhada Nefasta de Tasha, Sussurros Dissonantes; Nv.5 Clarividência, Fome de Hadar; Nv.7 Confusão, Invocar Aberração; Nv.9 Modificar Memória, Telecinese.'
            },
            {
              name: 'Magias Psíquicas',
              desc: 'Ao conjurar magia de Bruxo que cause dano, pode mudar o dano para Psíquico. Pode conjurar magias de Bruxo de Encantamento ou Ilusão sem componentes Verbais ou Somáticos.'
            },
            {
              name: 'Mente Desperta',
              desc: 'Ação Bônus: cria conexão telepática com criatura à vista a até 9 m (alcance de 1,5 km × mod. CAR, mín. 1,5 km; duração em minutos igual ao nível de Bruxo).'
            }
          ],
          6: [
            {
              name: 'Combatente Clarividente',
              desc: 'Ao criar ligação telepática via Mente Desperta, força SG SAB: se falhar, ela tem Desvantagem contra você e você tem Vantagem contra ela pela duração. 1x/Descanso Curto/Longo ou gaste espaço de Pacto.'
            }
          ],
          10: [
            {
              name: 'Danação Mística',
              desc: 'Sempre tem Danação preparada. O alvo escolhido também tem Desvantagem nas salvaguardas do atributo escolhido em Danação.'
            },
            {
              name: 'Escudo Mental',
              desc: 'Seus pensamentos não podem ser lidos sem permissão. Resistência a dano Psíquico e quem causar dano Psíquico a você sofre a mesma quantidade.'
            }
          ],
          14: [
            {
              name: 'Criar Servo',
              desc: 'Pode conjurar Invocar Aberração sem Concentração (duração 1 min; Aberração ganha PV Temporários = nível de Bruxo + mod. CAR). 1x/turno ao acertar criatura sob sua Danação, ela causa dano Psíquico extra igual ao dano bônus da Danação.'
            }
          ]
        }
      },
      {
        id: 'patrono_infero',
        name: 'Patrono Ínfero',
        tagline: 'Realize um Pacto com os Planos Inferiores',
        summary: 'Magias de fogo destrutivas, PV Temporários ao abater inimigos e resistência adaptável.',
        alwaysPreparedSpells: {
          3: ['Comando', 'Mãos Flamejantes', 'Raio Ardente', 'Sugestão'],
          5: ['Bola de Fogo', 'Nuvem Fétida'],
          7: ['Escudo Ardente', 'Muralha de Fogo'],
          9: ['Missão', 'Praga de Insetos']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Bênção do Tenebroso',
              desc: 'Ao reduzir um inimigo a 0 PV (ou quando alguém reduz um inimigo a até 3 m de você a 0 PV), ganha PV Temporários = mod. CAR + nível de Bruxo (mín. 1).'
            },
            {
              name: 'Magias de Pacto do Ínfero',
              desc: 'Magias sempre preparadas: Nv.3 Comando, Mãos Flamejantes, Raio Ardente, Sugestão; Nv.5 Bola de Fogo, Nuvem Fétida; Nv.7 Escudo Ardente, Muralha de Fogo; Nv.9 Missão, Praga de Insetos.'
            }
          ],
          6: [
            {
              name: 'A Sorte do Próprio Tenebroso',
              desc: 'Adiciona 1d10 a um teste de atributo ou salvaguarda após ver a jogada (antes do efeito). mod. CAR vezes (mín. 1) por Descanso Longo.'
            }
          ],
          10: [
            {
              name: 'Resistência Ínfera',
              desc: 'Ao fim de Descanso Curto ou Longo, escolha um tipo de dano (exceto Energético) para ter Resistência até trocar novamente.'
            }
          ],
          14: [
            {
              name: 'Lançar no Inferno',
              desc: '1x/turno ao acertar ataque: alvo faz SG CAR ou desaparece para os Planos Inferiores, sofrendo 8d10 Psíquico (se não for Ínfero) e ficando Incapacitado até o fim do seu próximo turno. 1x/Descanso Longo ou gaste espaço de Pacto.'
            }
          ]
        }
      }
    ],

    clerigo: [
      {
        id: 'dominio_guerra',
        name: 'Domínio da Guerra',
        tagline: 'Inspire Bravura e Derrote Inimigos',
        summary: 'Clérigo combatente com ataque em Ação Bônus, +10 em jogadas de ataque e Arma Espiritual sem Concentração.',
        alwaysPreparedSpells: {
          3: ['Arma Espiritual', 'Arma Mágica', 'Escudo da Fé', 'Raio Guia'],
          5: ['Guardiões Espirituais', 'Manto do Cruzado'],
          7: ['Escudo Ardente', 'Movimentação Livre'],
          9: ['Golpe de Aço', 'Paralisar Monstro']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magias de Domínio da Guerra',
              desc: 'Sempre preparadas: Nv.3 Arma Espiritual, Arma Mágica, Escudo da Fé, Raio Guia; Nv.5 Guardiões Espirituais, Manto do Cruzado; Nv.7 Escudo Ardente, Movimentação Livre; Nv.9 Golpe de Aço, Paralisar Monstro.'
            },
            {
              name: 'Ataque Direcionado',
              desc: 'Quando você ou criatura a até 9 m erra um ataque, gaste 1 Canalizar Divindade para dar +10 à jogada (usa Reação se for para outra criatura).'
            },
            {
              name: 'Sacerdote da Guerra',
              desc: 'Ação Bônus: realiza 1 ataque com arma ou Ataque Desarmado. Usos = mod. SAB (mín. 1); recupera em Descanso Curto ou Longo.'
            }
          ],
          6: [
            {
              name: 'Bênção do Deus da Guerra',
              desc: 'Gaste 1 Canalizar Divindade para conjurar Arma Espiritual ou Escudo da Fé sem espaço e sem Concentração (duração 1 minuto).'
            }
          ],
          17: [
            {
              name: 'Avatar da Guerra',
              desc: 'Você adquire Resistência a dano Contundente, Cortante e Perfurante.'
            }
          ]
        }
      },
      {
        id: 'dominio_luz',
        name: 'Domínio da Luz',
        tagline: 'Traga a Luz para Banir a Escuridão',
        summary: 'Explosões radiantes e ígneas, imposição de Desvantagem a ataques inimigos e aura solar.',
        alwaysPreparedSpells: {
          3: ['Fogo das Fadas', 'Mãos Flamejantes', 'Raio Ardente', 'Ver o Invisível'],
          5: ['Bola de Fogo', 'Luz do Dia'],
          7: ['Muralha de Fogo', 'Olho Arcano'],
          9: ['Coluna de Chamas', 'Vidência']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Brilho do Amanhecer',
              desc: 'Ação Usar Magia + Canalizar Divindade: Emanação de 9 m dissipa Escuridão mágica; criaturas à escolha fazem SG CON ou sofrem 2d10 + nível de Clérigo Radiante (metade no sucesso).'
            },
            {
              name: 'Labareda Protetora',
              desc: 'Reação quando criatura à vista a até 9 m faz jogada de ataque: impõe Desvantagem. Usos = mod. SAB (mín. 1) por Descanso Longo.'
            },
            {
              name: 'Magias de Domínio da Luz',
              desc: 'Sempre preparadas: Nv.3 Fogo das Fadas, Mãos Flamejantes, Raio Ardente, Ver o Invisível; Nv.5 Bola de Fogo, Luz do Dia; Nv.7 Muralha de Fogo, Olho Arcano; Nv.9 Coluna de Chamas, Vidência.'
            }
          ],
          6: [
            {
              name: 'Labareda Protetora Aprimorada',
              desc: 'Recupera usos de Labareda Protetora em Descanso Curto ou Longo e pode conceder 2d6 + mod. SAB PV Temporários ao alvo do ataque.'
            }
          ],
          17: [
            {
              name: 'Coroa de Luz',
              desc: 'Ação Usar Magia (1 min): Luz Plena 18 m + Meia-luz 9 m. Inimigos na Luz Plena têm Desvantagem contra Brilho do Amanhecer e magias de dano Ígneo/Radiante. Usos = mod. SAB (mín. 1)/Descanso Longo.'
            }
          ]
        }
      },
      {
        id: 'dominio_trapaca',
        name: 'Domínio da Trapaça',
        tagline: 'Pregue Peças e Desafie as Autoridades',
        summary: 'Ilusões táticas, teleporte com duplicata, furtividade e magias de controle/enganação.',
        alwaysPreparedSpells: {
          3: ['Disfarçar-se', 'Enfeitiçar Pessoa', 'Invisibilidade', 'Passo Sem Rastro'],
          5: ['Indetectável', 'Padrão Hipnótico'],
          7: ['Confusão', 'Porta Dimensional'],
          9: ['Dominar Pessoa', 'Modificar Memória']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magias de Domínio da Trapaça',
              desc: 'Sempre preparadas: Nv.3 Disfarçar-se, Enfeitiçar Pessoa, Invisibilidade, Passo Sem Rastro; Nv.5 Indetectável, Padrão Hipnótico; Nv.7 Confusão, Porta Dimensional; Nv.9 Dominar Pessoa, Modificar Memória.'
            },
            {
              name: 'Bênção do Trapaceiro',
              desc: 'Ação Usar Magia: concede Vantagem em testes de Furtividade a si ou criatura voluntária a até 9 m até Descanso Longo ou novo uso.'
            },
            {
              name: 'Invocar Duplicidade',
              desc: 'Ação Bônus + Canalizar Divindade (1 min): cria ilusão perfeita a até 9 m. Pode conjurar magias do espaço dela, tem Vantagem em ataques contra inimigo a 1,5 m de ambos e pode movê-la 9 m (até 36 m de você) como Ação Bônus.'
            }
          ],
          6: [
            {
              name: 'Transposição do Trapaceiro',
              desc: 'Ao criar ou mover sua ilusão de Invocar Duplicidade com Ação Bônus, pode se teleportar trocando de lugar com ela.'
            }
          ],
          17: [
            {
              name: 'Duplicidade Aprimorada',
              desc: 'Distração Compartilhada: você e aliados têm Vantagem em ataques contra criaturas a até 1,5 m da ilusão. Ilusão de Cura: quando a ilusão termina, você ou criatura a 1,5 m dela recupera PV iguais ao seu nível de Clérigo.'
            }
          ]
        }
      },
      {
        id: 'dominio_vida',
        name: 'Domínio da Vida',
        tagline: 'Alivie as Feridas do Mundo',
        summary: 'Especialista supremo em cura, recuperação em área e maximização de dados de cura.',
        alwaysPreparedSpells: {
          3: ['Auxílio', 'Bênção', 'Curar Ferimentos', 'Restauração Menor'],
          5: ['Palavra Curativa em Massa', 'Revivificar'],
          7: ['Aura de Vida', 'Proteção Contra a Morte'],
          9: ['Curar Ferimentos em Massa', 'Restauração Maior']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magias de Domínio da Vida',
              desc: 'Sempre preparadas: Nv.3 Auxílio, Bênção, Curar Ferimentos, Restauração Menor; Nv.5 Palavra Curativa em Massa, Revivificar; Nv.7 Aura de Vida, Proteção Contra a Morte; Nv.9 Curar Ferimentos em Massa, Restauração Maior.'
            },
            {
              name: 'Discípulo da Vida',
              desc: 'Ao conjurar magia de cura com espaço de magia, o alvo recupera PV adicionais iguais a 2 + círculo do espaço de magia.'
            },
            {
              name: 'Preservar a Vida',
              desc: 'Ação Usar Magia + Canalizar Divindade: distribui 5 × nível de Clérigo PV entre criaturas Sangrando a até 9 m (até metade dos PV máximos de cada).'
            }
          ],
          6: [
            {
              name: 'Curandeiro Abençoado',
              desc: 'Ao conjurar magia de cura com espaço em outra criatura, você também recupera 2 + círculo do espaço de magia PV.'
            }
          ],
          17: [
            {
              name: 'Cura Suprema',
              desc: 'Ao restaurar PV com magia ou Canalizar Divindade, use sempre o maior resultado possível em cada dado.'
            }
          ]
        }
      }
    ],

    druida: [
      {
        id: 'circulo_lua',
        name: 'Círculo da Lua',
        tagline: 'Assuma Formas Animais para Proteger a Vida Selvagem',
        summary: 'Transformações em feras de ND elevado, CA reforçada, ataques radiantes e teleporte lunar.',
        alwaysPreparedSpells: {
          3: ['Curar Ferimentos', 'Fagulha Estelar', 'Raio Lunar'],
          5: ['Invocar Animais'],
          7: ['Fonte do Luar'],
          9: ['Curar Ferimentos em Massa']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Formas Animais dos Círculos Druídicos',
              desc: 'Em Forma Selvagem: ND máximo = nível de Druida / 3 (arred. baixo); CA = 13 + mod. SAB (se maior que a da Fera); ganha PV Temporários = 3 × nível de Druida.'
            },
            {
              name: 'Magias do Círculo da Lua',
              desc: 'Sempre preparadas e conjuráveis em Forma Selvagem: Nv.3 Curar Ferimentos, Fagulha Estelar, Raio Lunar; Nv.5 Invocar Animais; Nv.7 Fonte do Luar; Nv.9 Curar Ferimentos em Massa.'
            }
          ],
          6: [
            {
              name: 'Formas Animais dos Círculos Druídicos Aprimorada',
              desc: 'Em Forma Selvagem: ataques podem causar dano Radiante ou normal; adiciona seu mod. Sabedoria às salvaguardas de Constituição.'
            }
          ],
          10: [
            {
              name: 'Passo Lunar',
              desc: 'Ação Bônus: teleporta até 9 m e ganha Vantagem no próximo ataque neste turno. Usos = mod. SAB (mín. 1)/Descanso Longo, ou gaste espaço de 2º círculo+ para recuperar.'
            }
          ],
          14: [
            {
              name: 'Forma Lunar',
              desc: '1x/turno, causa +2d10 Radiante em um ataque da Forma Selvagem. Ao usar Passo Lunar, pode levar 1 criatura voluntária a até 3 m.'
            }
          ]
        }
      },
      {
        id: 'circulo_terra',
        name: 'Círculo da Terra',
        tagline: 'Celebre a Conexão com o Mundo Natural',
        summary: 'Lista de magias adaptável por terreno (Árido, Polar, Temperado, Tropical), recuperação de espaços e proteção elemental.',
        featuresByLevel: {
          3: [
            {
              name: 'Auxílio da Terra',
              desc: 'Ação Usar Magia + 1 Forma Selvagem (alcance 18 m, Esfera 3 m): inimigos fazem SG CON ou sofrem 2d6 Necrótico (metade no sucesso) e 1 criatura na área cura 2d6 PV. Sobe para 3d6 (nv. 10) e 4d6 (nv. 14).'
            },
            {
              name: 'Magias do Círculo da Terra',
              desc: 'Ao fim de Descanso Longo, escolha terreno (Árido, Polar, Temperado ou Tropical) para ter as magias correspondentes do seu nível sempre preparadas.'
            }
          ],
          6: [
            {
              name: 'Recuperação Natural',
              desc: 'Conjura 1 magia preparada de Círculo Druídico (1º+) 1x/Descanso Longo sem espaço. 1x/Descanso Longo, ao fim de Descanso Curto recupera espaços de magia cuja soma dos círculos seja ≤ metade do nível de Druida (arred. cima, máx. 5º círculo).'
            }
          ],
          10: [
            {
              name: 'Proteção Natural',
              desc: 'Imune a Envenenado e Resistência ao dano do terreno atual (Árido: Ígneo, Polar: Gélido, Temperado: Elétrico, Tropical: Venenoso).'
            }
          ],
          14: [
            {
              name: 'Santuário Natural',
              desc: 'Ação Usar Magia + 1 Forma Selvagem (1 min, Cubo 4,5 m a até 36 m, móvel 18 m com Ação Bônus): você e aliados na área têm Cobertura Parcial e a Resistência da sua Proteção Natural.'
            }
          ]
        }
      },
      {
        id: 'circulo_estrelas',
        name: 'Círculo das Estrelas',
        tagline: 'Domine os Segredos Ocultos nas Constelações',
        summary: 'Assume Forma Estrelada (Arqueiro, Dragão ou Taça), conjura Raio Guia gratuito e manipula testes com presságios.',
        alwaysPreparedSpells: {
          3: ['Orientação', 'Raio Guia']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Forma Estrelada',
              desc: 'Ação Bônus + 1 Forma Selvagem (10 min): escolhe constelação — Arqueiro (Ação Bônus ataque mágico 18 m, 1d8 + SAB Radiante), Dragão (mínimo 10 no d20 em testes de INT/SAB e Concentração) ou Taça (ao curar com magia, cura extra de 1d8 + SAB em alvo a até 9 m).'
            },
            {
              name: 'Mapa Estelar',
              desc: 'Foco Druídico com Orientação e Raio Guia sempre preparadas; conjura Raio Guia sem espaço mod. SAB vezes (mín. 1) por Descanso Longo.'
            }
          ],
          6: [
            {
              name: 'Presságio Cósmico',
              desc: 'Após Descanso Longo, jogue um dado: Par (Prosperidade: Reação +1d6 a Teste de D20 a até 9 m) ou Ímpar (Infortúnio: Reação -1d6). Usos = mod. SAB (mín. 1)/Descanso Longo.'
            }
          ],
          10: [
            {
              name: 'Constelações Cintilantes',
              desc: 'Arqueiro e Taça sobem para 2d8; Dragão concede Voo 6 m (paira). No início de cada turno em Forma Estrelada pode trocar a constelação.'
            }
          ],
          14: [
            {
              name: 'Repleto de Estrelas',
              desc: 'Enquanto em Forma Estrelada, tem Resistência a dano Contundente, Cortante e Perfurante.'
            }
          ]
        }
      },
      {
        id: 'circulo_mar',
        name: 'Círculo do Mar',
        tagline: 'Torne-se Um com as Marés e Tempestades',
        summary: 'Emanação aquática que causa dano Gélido e empurra inimigos, além de natação, voo e resistências.',
        alwaysPreparedSpells: {
          3: ['Despedaçar', 'Lufada de Vento', 'Névoa Obscurecente', 'Onda Trovejante', 'Raio de Gelo'],
          5: ['Relâmpago', 'Respirar na Água'],
          7: ['Controlar Água', 'Tempestade Glacial'],
          9: ['Invocar Elemental', 'Paralisar Monstro']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Ira do Mar',
              desc: 'Ação Bônus + 1 Forma Selvagem (10 min): Emanação de 1,5 m. Ao ativar e como Ação Bônus, 1 criatura na Emanação faz SG CON ou sofre (mod. SAB, mín. 1) d6 Gélido e é empurrada até 4,5 m (Grande ou menor).'
            },
            {
              name: 'Magias do Círculo do Mar',
              desc: 'Sempre preparadas: Nv.3 Despedaçar, Lufada de Vento, Névoa Obscurecente, Onda Trovejante, Raio de Gelo; Nv.5 Relâmpago, Respirar na Água; Nv.7 Controlar Água, Tempestade Glacial; Nv.9 Invocar Elemental, Paralisar Monstro.'
            }
          ],
          6: [
            {
              name: 'Afinidade Aquática',
              desc: 'Emanação de Ira do Mar sobe para 3 m. Adquire Deslocamento de Natação igual ao seu Deslocamento.'
            }
          ],
          10: [
            {
              name: 'Filho da Tempestade',
              desc: 'Enquanto Ira do Mar estiver ativa: Deslocamento de Voo igual ao Deslocamento e Resistência a Elétrico, Gélido e Trovejante.'
            }
          ],
          14: [
            {
              name: 'Manifestação Oceânica',
              desc: 'Pode manifestar Ira do Mar ao redor de criatura voluntária a até 18 m (ou em ambos gastando 2 usos de Forma Selvagem).'
            }
          ]
        }
      }
    ],

    feiticeiro: [
      {
        id: 'feiticaria_aberrante',
        name: 'Feitiçaria Aberrante',
        tagline: 'Exerça o Sobrenatural Poder Psiônico',
        summary: 'Magia psiônica, telepatia, conjuração discreta com Pontos de Feitiçaria e distorção espacial.',
        alwaysPreparedSpells: {
          3: ['Acalmar Emoções', 'Braços de Hadar', 'Detectar Pensamentos', 'Sussurros Dissonantes', 'Talho Mental'],
          5: ['Fome de Hadar', 'Remeter'],
          7: ['Invocar Aberração', 'Tentáculos Negros de Evard'],
          9: ['Ligação Telepática de Rary', 'Telecinese']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Fala Telepática',
              desc: 'Ação Bônus: telepatia com criatura à vista a até 9 m (alcance 1,5 km × mod. CAR, mín. 1,5 km; duração em minutos = nível de Feiticeiro).'
            },
            {
              name: 'Magias Psiônicas',
              desc: 'Sempre preparadas: Nv.3 Acalmar Emoções, Braços de Hadar, Detectar Pensamentos, Sussurros Dissonantes, Talho Mental; Nv.5 Fome de Hadar, Remeter; Nv.7 Invocar Aberração, Tentáculos Negros de Evard; Nv.9 Ligação Telepática de Rary, Telecinese.'
            }
          ],
          6: [
            {
              name: 'Defesas Psíquicas',
              desc: 'Resistência a dano Psíquico e Vantagem em salvaguardas contra Amedrontado e Enfeitiçado.'
            },
            {
              name: 'Feitiçaria Psiônica',
              desc: 'Pode conjurar Magias Psiônicas (1º+) gastando Pontos de Feitiçaria iguais ao círculo, sem componentes Verbais, Somáticos ou Materiais sem custo/consumo.'
            }
          ],
          14: [
            {
              name: 'Revelação em Carne',
              desc: 'Ação Bônus (10 min): gaste 1+ PF para cada benefício — Adaptação Aquática (Natação 2× + respirar água), Movimento Vermiforme (passa em 2,5 cm e escapa de Imobilizado), Ver o Invisível (18 m) ou Voo Reluzente (Voo igual ao Deslocamento, paira).'
            }
          ],
          18: [
            {
              name: 'Implosão de Distorção',
              desc: 'Ação Usar Magia: teleporta até 36 m; criaturas a até 9 m de onde saiu fazem SG FOR ou sofrem 3d10 Energético e são puxadas para o ponto (metade no sucesso). 1x/Descanso Longo ou 5 PF.'
            }
          ]
        }
      },
      {
        id: 'feiticaria_draconica',
        name: 'Feitiçaria Dracônica',
        tagline: 'Respire a Magia dos Dragões',
        summary: 'PV extras, CA sem armadura (10 + DES + CAR), afinidade elemental e asas de dragão.',
        alwaysPreparedSpells: {
          3: ['Alterar-se', 'Comando', 'Orbe Cromático', 'Sopro de Dragão'],
          5: ['Medo', 'Voo'],
          7: ['Enfeitiçar Monstro', 'Olho Arcano'],
          9: ['Invocar Dragão', 'Lendas e Histórias']
        },
        hpBonusPerLevel: 1,
        featuresByLevel: {
          3: [
            {
              name: 'Magias Dracônicas',
              desc: 'Sempre preparadas: Nv.3 Alterar-se, Comando, Orbe Cromático, Sopro de Dragão; Nv.5 Medo, Voo; Nv.7 Enfeitiçar Monstro, Olho Arcano; Nv.9 Invocar Dragão, Lendas e Histórias.'
            },
            {
              name: 'Resiliência Dracônica',
              desc: 'Seus PV máximos aumentam em 3 (e +1 a cada novo nível de Feiticeiro). Sem armadura, sua CA base é 10 + DES + CAR.'
            }
          ],
          6: [
            {
              name: 'Afinidade Elemental',
              desc: 'Escolha Ácido, Elétrico, Gélido, Ígneo ou Venenoso: ganha Resistência a esse dano e soma mod. CAR a uma jogada de dano de magias desse tipo.'
            }
          ],
          14: [
            {
              name: 'Asas de Dragão',
              desc: 'Ação Bônus (1 hora): Deslocamento de Voo de 18 m. 1x/Descanso Longo ou gaste 3 PF.'
            }
          ],
          18: [
            {
              name: 'Companheiro Dragônico',
              desc: 'Conjura Invocar Dragão sem componente Material, 1x/Descanso Longo sem espaço, e pode modificá-la para não exigir Concentração (duração 1 min).'
            }
          ]
        }
      },
      {
        id: 'feiticaria_mecanica',
        name: 'Feitiçaria Mecânica',
        tagline: 'Canalize as Forças Cósmicas da Ordem',
        summary: 'Anula Vantagem/Desvantagem, cria escudos de d8s e canaliza a ordem absoluta de Mecânos.',
        alwaysPreparedSpells: {
          3: ['Alarme', 'Auxílio', 'Proteção Contra o Bem e o Mal', 'Restauração Menor'],
          5: ['Dissipar Magia', 'Proteção contra Energia'],
          7: ['Invocar Constructo', 'Movimentação Livre'],
          9: ['Muralha de Energia', 'Restauração Maior']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magias Mecânicas',
              desc: 'Sempre preparadas: Nv.3 Alarme, Auxílio, Proteção Contra o Bem e o Mal, Restauração Menor; Nv.5 Dissipar Magia, Proteção contra Energia; Nv.7 Invocar Constructo, Movimentação Livre; Nv.9 Muralha de Energia, Restauração Maior.'
            },
            {
              name: 'Restaurar Equilíbrio',
              desc: 'Reação quando criatura à vista a até 18 m vai jogar d20 com Vantagem ou Desvantagem: cancela ambos. Usos = mod. CAR (mín. 1)/Descanso Longo.'
            }
          ],
          6: [
            {
              name: 'Bastião da Lei',
              desc: 'Ação Usar Magia (1 a 5 PF): cria escudo de 1d8 por PF gasto em criatura a até 9 m até Descanso Longo; ao sofrer dano, ela pode gastar dados para reduzir o dano.'
            }
          ],
          14: [
            {
              name: 'Transe da Ordem',
              desc: 'Ação Bônus (1 min): ataques contra você não podem ter Vantagem e resultados ≤9 no d20 em Testes de D20 contam como 10. 1x/Descanso Longo ou 5 PF.'
            }
          ],
          18: [
            {
              name: 'Cavalgada Mecânica',
              desc: 'Ação Usar Magia (Cubo 9 m): cura até 100 PV divididos, dissipa magias de até 6º círculo e repara objetos no Cubo. 1x/Descanso Longo ou 7 PF.'
            }
          ]
        }
      },
      {
        id: 'feiticaria_selvagem',
        name: 'Feitiçaria Selvagem',
        tagline: 'Liberte a Magia Caótica',
        summary: 'Vantagem sob demanda, Surtos de Magia Selvagem e manipulação da sorte com 1d4.',
        featuresByLevel: {
          3: [
            {
              name: 'Marés do Caos',
              desc: 'Ganha Vantagem em 1 Teste de D20. Recupera ao conjurar magia de Feiticeiro com espaço (gerando automaticamente um Surto de Magia Selvagem) ou em Descanso Longo.'
            },
            {
              name: 'Surto de Magia Selvagem',
              desc: '1x/turno após conjurar magia de Feiticeiro com espaço, pode jogar 1d20; em 20, joga na tabela Surto de Magia Selvagem (1d100).'
            }
          ],
          6: [
            {
              name: 'Distorcer a Sorte',
              desc: 'Reação + 1 PF após outra criatura à vista jogar d20: joga 1d4 e soma ou subtrai do resultado.'
            }
          ],
          14: [
            {
              name: 'Caos Controlado',
              desc: 'Ao jogar na tabela Surto de Magia Selvagem, joga duas vezes e escolhe qualquer um dos resultados.'
            }
          ],
          18: [
            {
              name: 'Surto Controlado',
              desc: '1x/Descanso Longo, após conjurar magia de Feiticeiro com espaço, escolhe diretamente um efeito da tabela Surto de Magia Selvagem (exceto 97-00).'
            }
          ]
        }
      }
    ],

    guardiao: [
      {
        id: 'andarilho_feerico',
        name: 'Andarilho Feérico',
        tagline: 'Empunhe o Deleite e a Fúria Feérica',
        summary: 'Bônus de Sabedoria em Carisma, dano Psíquico adicional e magias/reforços feéricos.',
        alwaysPreparedSpells: {
          3: ['Enfeitiçar Pessoa'],
          5: ['Passo Nebuloso'],
          9: ['Convocar Feérico'],
          13: ['Porta Dimensional'],
          17: ['Despistar']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Glamour Transcendental',
              desc: 'Soma mod. Sabedoria (mín. +1) a todos os testes de Carisma e ganha proficiência em Atuação, Enganação ou Persuasão.'
            },
            {
              name: 'Golpes Terríveis',
              desc: '1x/turno ao acertar com arma, causa +1d4 Psíquico (+1d6 no nível 11).'
            },
            {
              name: 'Magias do Andarilho Feérico',
              desc: 'Sempre preparadas: Nv.3 Enfeitiçar Pessoa; Nv.5 Passo Nebuloso; Nv.9 Convocar Feérico; Nv.13 Porta Dimensional; Nv.17 Despistar.'
            }
          ],
          7: [
            {
              name: 'Detalhe Sedutor',
              desc: 'Vantagem em salvaguardas contra Amedrontado e Enfeitiçado. Reação quando você ou criatura a até 36 m passa contra essas condições: outra criatura a até 36 m faz SG SAB ou fica Amedrontada ou Enfeitiçada por 1 minuto.'
            }
          ],
          11: [
            {
              name: 'Reforços Feéricos',
              desc: 'Conjura Convocar Feérico sem componente Material, 1x/Descanso Longo sem espaço, e pode conjurar sem Concentração (duração 1 minuto).'
            }
          ],
          15: [
            {
              name: 'Andarilho Nebuloso',
              desc: 'Conjura Passo Nebuloso sem espaço mod. SAB vezes (mín. 1)/Descanso Longo e pode levar 1 criatura voluntária a até 1,5 m.'
            }
          ]
        }
      },
      {
        id: 'cacador',
        name: 'Caçador',
        tagline: 'Proteja a Natureza e as Pessoas da Destruição',
        summary: 'Versatilidade tática contra chefes ou hordas, análise de fraquezas e defesa reativa.',
        featuresByLevel: {
          3: [
            {
              name: 'Conhecimento do Caçador',
              desc: 'Enquanto uma criatura estiver sob sua Marca do Predador, você conhece suas Imunidades, Resistências e Vulnerabilidades.'
            },
            {
              name: 'Presa do Caçador',
              desc: 'Escolha (pode trocar em Descanso Curto/Longo): Assassino de Colossos (+1d8 1x/turno contra alvo ferido) ou Destruidor de Hordas (1x/turno faz ataque extra contra outra criatura a 1,5 m do alvo original).'
            }
          ],
          7: [
            {
              name: 'Táticas Defensivas',
              desc: 'Escolha (pode trocar em Descanso Curto/Longo): Defesa Contra Ataques Múltiplos (atacante que acertar tem Desvantagem nos demais ataques contra você neste turno) ou Escapar de Hordas (AdO têm Desvantagem contra você).'
            }
          ],
          11: [
            {
              name: 'Presa do Caçador Superior',
              desc: '1x/turno ao causar dano a criatura marcada pela Marca do Predador, causa o dano adicional da magia também a outra criatura à vista a até 9 m.'
            }
          ],
          15: [
            {
              name: 'Defesa do Caçador Superior',
              desc: 'Reação ao sofrer dano: ganha Resistência a esse dano e a outros danos do mesmo tipo até o fim do turno atual.'
            }
          ]
        }
      },
      {
        id: 'senhor_das_feras',
        name: 'Senhor das Feras',
        tagline: 'Vincule-se a uma Fera Primal',
        summary: 'Invoca e comanda uma Fera da Terra, do Céu ou do Mar que evolui com seu nível.',
        featuresByLevel: {
          3: [
            {
              name: 'Companheiro Primal',
              desc: 'Invoca Fera da Terra, Fera do Céu ou Fera do Mar (trocável em Descanso Longo). Age no seu turno; use Ação Bônus (ou sacrifique 1 ataque) para comandá-la a atacar. Revive em 1 min gastando 1 espaço de magia se morreu na última hora.'
            }
          ],
          7: [
            {
              name: 'Treinamento Excepcional',
              desc: 'Ao usar Ação Bônus para comandar a fera, ela também pode usar Ajudar, Correr, Desengajar ou Esquivar como Ação Bônus dela. Os ataques dela podem causar dano Energético.'
            }
          ],
          11: [
            {
              name: 'Fúria Bestial',
              desc: 'A fera usa Golpe da Fera duas vezes quando comandada. 1x/turno ao acertar criatura sob Marca do Predador, causa o dano bônus da magia como dano Energético.'
            }
          ],
          15: [
            {
              name: 'Compartilhar Magias',
              desc: 'Magias que você conjura em si também afetam sua fera Companheira Primal se ela estiver a até 9 m.'
            }
          ]
        }
      },
      {
        id: 'vigilante_das_sombras',
        name: 'Vigilante das Sombras',
        tagline: 'Aproveite a Magia das Sombras para Lutar contra Seus Inimigos',
        summary: 'Emboscador letal com bônus de Sabedoria na Iniciativa, invisibilidade na escuridão e dano Psíquico.',
        alwaysPreparedSpells: {
          3: ['Disfarçar-se'],
          5: ['Corda Extradimensional'],
          9: ['Medo'],
          13: ['Invisibilidade Maior'],
          17: ['Similaridade']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Emboscador das Sombras',
              desc: 'Soma mod. SAB à Iniciativa; +3 m de Deslocamento no 1º turno de combate; Golpe Terrível: 1x/turno ao acertar com arma causa +2d6 Psíquico (mod. SAB usos/Descanso Longo, mín. 1).'
            },
            {
              name: 'Magias do Vigilante das Sombras',
              desc: 'Sempre preparadas: Nv.3 Disfarçar-se; Nv.5 Corda Extradimensional; Nv.9 Medo; Nv.13 Invisibilidade Maior; Nv.17 Similaridade.'
            },
            {
              name: 'Visão Umbrosa',
              desc: 'Visão no Escuro 18 m (ou +18 m). Na Escuridão, fica Invisível para criaturas que dependem de Visão no Escuro.'
            }
          ],
          7: [
            {
              name: 'Mente de Ferro',
              desc: 'Adquire proficiência em salvaguardas de Sabedoria (se já tiver, escolha Carisma ou Inteligência).'
            }
          ],
          11: [
            {
              name: 'Torrente do Vigilante',
              desc: 'Golpe Terrível sobe para 2d8 Psíquico e pode aplicar: Golpe Repentino (ataque extra em outra criatura a 1,5 m) ou Medo em Massa (alvo e criaturas a até 3 m fazem SG SAB ou ficam Amedrontados).'
            }
          ],
          15: [
            {
              name: 'Esquiva Sombria',
              desc: 'Reação ao ser atacado: impõe Desvantagem e, acertando ou errando, pode se teleportar até 9 m para espaço desocupado à vista.'
            }
          ]
        }
      }
    ],

    guerreiro: [
      {
        id: 'campeao',
        name: 'Campeão',
        tagline: 'Busque a Excelência Física em Combate',
        summary: 'Críticos ampliados (19-20 e 18-20), Inspiração Heroica todo turno e regeneração em batalha.',
        featuresByLevel: {
          3: [
            {
              name: 'Atleta Extraordinário',
              desc: 'Vantagem em Iniciativa e Atletismo. Após obter Acerto Crítico, pode mover até metade do Deslocamento sem provocar AdO.'
            },
            {
              name: 'Crítico Aprimorado',
              desc: 'Seus ataques com armas e Ataques Desarmados obtêm Acerto Crítico com 19 ou 20 no d20.'
            }
          ],
          7: [
            {
              name: 'Estilo de Luta Adicional',
              desc: 'Você adquire outro talento de Estilo de Luta à sua escolha.'
            }
          ],
          10: [
            {
              name: 'Combatente Heroico',
              desc: 'Em combate, você se concede Inspiração Heroica sempre que iniciar seu turno sem ela.'
            }
          ],
          15: [
            {
              name: 'Crítico Superior',
              desc: 'Seus ataques com armas e Ataques Desarmados obtêm Acerto Crítico com 18 a 20 no d20.'
            }
          ],
          18: [
            {
              name: 'Sobrevivente',
              desc: 'Desafie a Morte: Vantagem em Salvaguardas Contra Morte (18-20 conta como 20). Regeneração Heroica: no início do turno, se Sangrando com 1+ PV, recupera 5 + mod. CON PV.'
            }
          ]
        }
      },
      {
        id: 'cavaleiro_mistico',
        name: 'Cavaleiro Místico',
        tagline: 'Fortaleça suas Habilidades de Combate com Magia Arcana',
        summary: 'Combina combate marcial com magias de Mago (Inteligência), arma vinculada e conjuração no Ataque.',
        spellcasting: 'third',
        featuresByLevel: {
          3: [
            {
              name: 'Conjuração',
              desc: 'Aprende 2 truques de Mago (+1 no nv. 10) e prepara magias de Mago (Inteligência como atributo de conjuração; começa com 3 magias de 1º círculo e 2 espaços de 1º círculo).'
            },
            {
              name: 'Vínculo com Arma',
              desc: 'Ritual de 1h vincula até 2 armas: não pode ser desarmado delas e invoca 1 para sua mão como Ação Bônus.'
            }
          ],
          7: [
            {
              name: 'Magia de Guerra',
              desc: 'Ao usar a ação Atacar, pode substituir um dos ataques pela conjuração de um truque de Mago (tempo de 1 ação).'
            }
          ],
          10: [
            {
              name: 'Golpe Místico',
              desc: 'Ao acertar uma criatura com arma, ela tem Desvantagem na próxima salvaguarda contra magia que você conjurar até o fim do seu próximo turno.'
            }
          ],
          15: [
            {
              name: 'Investida Mística',
              desc: 'Ao usar Surto de Ação, pode se teleportar até 9 m antes ou depois da ação adicional.'
            }
          ],
          18: [
            {
              name: 'Magia de Guerra Aprimorada',
              desc: 'Ao usar a ação Atacar, pode substituir dois ataques pela conjuração de uma magia de Mago de 1º ou 2º círculo (tempo de 1 ação).'
            }
          ]
        }
      },
      {
        id: 'combatente_psiquico',
        name: 'Combatente Psíquico',
        tagline: 'Aprimore o Poder Físico com Poder Psiônico',
        summary: 'Dados de Energia Psiônica (d6 a d12) para dano Energético, redução de dano, voo e telecinesia.',
        featuresByLevel: {
          3: [
            {
              name: 'Poder Psiônico',
              desc: 'Dados de Energia Psiônica (4d6 no nv.3; 6d8 nv.5; 8d8 nv.9; 8d10 nv.11; 10d10 nv.13; 12d12 nv.17; recupera 1 em Descanso Curto, todos em Longo). Golpe Psiônico (+1 dado + INT Energético 1x/turno), Vínculo Protetivo (Reação reduz dano em dado + INT a até 9 m) e Movimento Telecinético (move objeto/aliado 9 m).'
            }
          ],
          7: [
            {
              name: 'Adepto Telecinético',
              desc: 'Estocada Telecinética: Golpe Psiônico força SG FOR (CD 8 + INT + BP) ou impõe Caído ou empurra 3 m. Salto com Impulsão Psíquica: Ação Bônus ganha Voo = 2× Deslocamento até fim do turno (1x/Descanso Curto/Longo ou 1 dado).'
            }
          ],
          10: [
            {
              name: 'Resguardo Mental',
              desc: 'Resistência a dano Psíquico. No início do turno, pode gastar 1 Dado de Energia Psiônica para encerrar Amedrontado ou Enfeitiçado em si.'
            }
          ],
          15: [
            {
              name: 'Baluarte de Energia',
              desc: 'Ação Bônus (1 min): até mod. INT criaturas (mín. 1) a até 9 m ganham Cobertura Parcial. 1x/Descanso Longo ou 1 dado.'
            }
          ],
          18: [
            {
              name: 'Mestre Telecinético',
              desc: 'Sempre tem Telecinese preparada (INT), conjura sem espaço/componentes (1x/Descanso Longo ou 1 dado) e pode atacar com arma como Ação Bônus enquanto mantiver Concentração.'
            }
          ]
        }
      },
      {
        id: 'mestre_da_batalha',
        name: 'Mestre da Batalha',
        tagline: 'Domine Manobras de Batalha Sofisticadas',
        summary: 'Versatilidade tática suprema com Dados de Superioridade e 20 opções de Manobras.',
        featuresByLevel: {
          3: [
            {
              name: 'Estudioso da Guerra',
              desc: 'Proficiência com 1 Ferramenta de Artesão à escolha e 1 perícia adicional da lista de Guerreiro.'
            },
            {
              name: 'Superioridade em Combate',
              desc: 'Aprende 3 Manobras (+2 nos nv. 7, 10 e 15). 4 Dados de Superioridade d8 (5 no nv. 7, 6 no nv. 15; recupera tudo em Descanso Curto/Longo). CD = 8 + FOR ou DES + BP.'
            }
          ],
          7: [
            {
              name: 'Conheça seu Inimigo',
              desc: 'Ação Bônus (alcance 9 m): descobre Imunidades, Resistências e Vulnerabilidades de uma criatura. 1x/Descanso Longo ou 1 Dado de Superioridade.'
            }
          ],
          10: [
            {
              name: 'Superioridade em Combate Aprimorada',
              desc: 'Seu Dado de Superioridade torna-se um d10.'
            }
          ],
          15: [
            {
              name: 'Implacável',
              desc: '1x/turno ao usar uma manobra, pode jogar 1d8 em vez de gastar um Dado de Superioridade.'
            }
          ],
          18: [
            {
              name: 'Superioridade em Combate Suprema',
              desc: 'Seu Dado de Superioridade torna-se um d12.'
            }
          ]
        }
      }
    ],

    ladino: [
      {
        id: 'adaga_espiritual',
        name: 'Adaga Espiritual',
        tagline: 'Ataque Inimigos com Lâminas Psiônicas',
        summary: 'Manifesta lâminas de energia psíquica, teleporte com adagas e bônus psiônico em perícias.',
        featuresByLevel: {
          3: [
            {
              name: 'Lâminas Psíquicas',
              desc: 'Manifesta Lâmina Psíquica (1d6 Psíquico, Acuidade, Arremesso 18/36 m, Maestria Afligir gratuita) e pode atacar com uma 2ª lâmina (1d4) como Ação Bônus se a outra mão estiver livre.'
            },
            {
              name: 'Poder Psiônico',
              desc: 'Dados de Energia Psiônica (4d6 nv.3; 6d8 nv.5; 8d8 nv.9; 8d10 nv.11; 10d10 nv.13; 12d12 nv.17). Aptidão Reforçada Psiquicamente (soma dado em teste falho com proficiência; só gasta se passar) e Sussurros Psíquicos (telepatia com até BP criaturas por horas = dado).'
            }
          ],
          9: [
            {
              name: 'Lâminas da Alma',
              desc: 'Golpes Teleguiados: ao errar com Lâmina Psíquica, soma dado ao ataque (só gasta se acertar). Teleporte Psíquico: Ação Bônus gasta dado e arremessa lâmina para se teleportar até 3 m × resultado.'
            }
          ],
          13: [
            {
              name: 'Véu Psíquico',
              desc: 'Ação Usar Magia: fica Invisível por 1 hora (encerra ao causar dano ou forçar salvaguarda). 1x/Descanso Longo ou 1 dado.'
            }
          ],
          17: [
            {
              name: 'Rasgar Mente',
              desc: 'Ao causar Ataque Furtivo com Lâmina Psíquica: alvo faz SG SAB (CD 8 + DES + BP) ou fica Atordoado por 1 minuto. 1x/Descanso Longo ou 3 dados.'
            }
          ]
        }
      },
      {
        id: 'assassino',
        name: 'Assassino',
        tagline: 'Pratique a Arte Sombria da Morte',
        summary: 'Emboscadas mortais na 1ª rodada, venenos potentes e dano dobrado no nível 17.',
        featuresByLevel: {
          3: [
            {
              name: 'Assassinar',
              desc: 'Vantagem em Iniciativa. Na 1ª rodada, Vantagem contra quem ainda não agiu e, se acertar Ataque Furtivo, causa dano adicional igual ao seu nível de Ladino.'
            },
            {
              name: 'Ferramentas de Assassino',
              desc: 'Adquire Kit de Disfarce e Kit de Veneno, com proficiência em ambos.'
            }
          ],
          9: [
            {
              name: 'Especialista em Infiltração',
              desc: 'Mimetismo Magistral (imita fala/caligrafia após 1h de estudo). Mira Móvel (usar Mira Firme não reduz seu Deslocamento a 0).'
            }
          ],
          13: [
            {
              name: 'Armas Venenosas',
              desc: 'Ao usar Envenenar do Golpe Astuto, alvo que falhar sofre +2d6 Venenoso que ignora Resistência a Veneno.'
            }
          ],
          17: [
            {
              name: 'Golpe Mortal',
              desc: 'Ao acertar Ataque Furtivo na 1ª rodada, alvo faz SG CON (CD 8 + DES + BP) ou o dano do ataque é dobrado.'
            }
          ]
        }
      },
      {
        id: 'ladrao',
        name: 'Ladrão',
        tagline: 'Cace Tesouros como um Clássico Aventureiro',
        summary: 'Mobilidade urbana, uso de objetos/itens mágicos como Ação Bônus e dois turnos na 1ª rodada.',
        featuresByLevel: {
          3: [
            {
              name: 'Andarilho de Telhados',
              desc: 'Deslocamento de Escalada igual ao Deslocamento; usa Destreza em vez de Força para distância de salto.'
            },
            {
              name: 'Mão Leve',
              desc: 'Ação Bônus: teste de Prestidigitação (fechaduras/armadilhas/roubar) ou ação Usar Objeto / Usar Magia para item mágico.'
            }
          ],
          9: [
            {
              name: 'Furtividade Suprema',
              desc: 'Nova opção de Golpe Astuto — Ataque Escondido (1d6): se Invisível por Esconder, o ataque não encerra a invisibilidade se você terminar o turno em Cobertura de 3/4 ou Total.'
            }
          ],
          13: [
            {
              name: 'Usar Dispositivo Mágico',
              desc: 'Sintoniza até 4 itens mágicos; ao gastar cargas de item mágico joga 1d6 (em 6 não gasta); pode usar qualquer Pergaminho Mágico (INT; CD 10 + círculo acima do 1º).'
            }
          ],
          17: [
            {
              name: 'Reflexos de Ladrão',
              desc: 'Realiza dois turnos na primeira rodada de combate: um na sua Iniciativa e outro na sua Iniciativa − 10.'
            }
          ]
        }
      },
      {
        id: 'trapaceiro_arcano',
        name: 'Trapaceiro Arcano',
        tagline: 'Aprimore a Furtividade com Magias Arcanas',
        summary: 'Magias de Mago (Inteligência), Mãos Mágicas invisíveis e roubo de magias inimigas.',
        spellcasting: 'third',
        featuresByLevel: {
          3: [
            {
              name: 'Conjuração',
              desc: 'Conhece Mãos Mágicas + 2 truques de Mago (+1 no nv. 10) e prepara magias de Mago (Inteligência; começa com 3 magias de 1º círculo e 2 espaços de 1º círculo).'
            },
            {
              name: 'Mãos Mágicas Ligeiras',
              desc: 'Conjura e controla Mãos Mágicas como Ação Bônus, pode torná-la Invisível e realizar Prestidigitação através dela.'
            }
          ],
          9: [
            {
              name: 'Emboscada Mágica',
              desc: 'Se estiver Invisível ao conjurar uma magia em uma criatura, ela tem Desvantagem nas salvaguardas contra essa magia no turno.'
            }
          ],
          13: [
            {
              name: 'Trapaceiro Versátil',
              desc: 'Ao usar Golpe Astuto no seu ataque em uma criatura, pode aplicá-lo também em outra criatura a até 1,5 m de sua Mão Mágica.'
            }
          ],
          17: [
            {
              name: 'Ladrão de Magias',
              desc: '1x/Descanso Longo, Reação quando criatura conjura magia contra você: SG INT ou nega o efeito em você e rouba a magia por 8 horas (se for de círculo que você possa conjurar).'
            }
          ]
        }
      }
    ],

    mago: [
      {
        id: 'abjurador',
        name: 'Abjurador',
        tagline: 'Proteja seus Companheiros e Bana Inimigos',
        summary: 'Escudo arcano absorvedor de dano, mestre em Contramagia/Dissipar Magia e resistência mágica.',
        alwaysPreparedSpells: {
          10: ['Contramagia', 'Dissipar Magia']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Proteção Arcana',
              desc: '1x/Descanso Longo ao conjurar Abjuração com espaço, cria escudo com PV = 2× nível de Mago + INT que absorve dano. Recarrega 2× círculo ao conjurar Abjuração ou gastando espaço como Ação Bônus.'
            },
            {
              name: 'Versado em Abjuração',
              desc: 'Adiciona 2 magias de Abjuração (até 2º círculo) grátis ao grimório e +1 grátis sempre que liberar novo círculo de magia.'
            }
          ],
          6: [
            {
              name: 'Proteção Projetada',
              desc: 'Reação quando criatura à vista a até 9 m sofre dano: sua Proteção Arcana absorve o dano por ela.'
            }
          ],
          10: [
            {
              name: 'Rompe-Magia',
              desc: 'Sempre tem Contramagia e Dissipar Magia preparadas; Dissipar Magia pode ser Ação Bônus e soma BP ao teste; se falharem em interromper magia, o espaço não é gasto.'
            }
          ],
          14: [
            {
              name: 'Resistência à Magia',
              desc: 'Vantagem em salvaguardas contra magias e Resistência ao dano proveniente de magias.'
            }
          ]
        }
      },
      {
        id: 'adivinhador',
        name: 'Adivinhador',
        tagline: 'Conheça os Segredos do Multiverso',
        summary: 'Substitui rolagens de d20 com dados de Prodígio, recupera espaços ao conjurar Adivinhação e sentidos ampliados.',
        featuresByLevel: {
          3: [
            {
              name: 'Prodígio',
              desc: 'Após Descanso Longo, joga 2d20 e guarda os resultados. 1x/turno pode substituir qualquer Teste de D20 à vista antes da jogada por um desses números.'
            },
            {
              name: 'Versado em Adivinhação',
              desc: 'Adiciona 2 magias de Adivinhação (até 2º círculo) grátis ao grimório e +1 grátis sempre que liberar novo círculo.'
            }
          ],
          6: [
            {
              name: 'Perito em Adivinhação',
              desc: 'Ao conjurar magia de Adivinhação de 2º círculo+, recupera 1 espaço gasto de círculo inferior (máx. 5º círculo).'
            }
          ],
          10: [
            {
              name: 'O Terceiro Olho',
              desc: '1x/Descanso Curto/Longo, Ação Bônus até o próximo descanso: Compreensão Superior (lê qualquer idioma), Ver o Invisível (sem espaço) ou Visão no Escuro 36 m.'
            }
          ],
          14: [
            {
              name: 'Prodígio Maior',
              desc: 'Você joga três d20s para Prodígio em vez de dois.'
            }
          ]
        }
      },
      {
        id: 'evocador',
        name: 'Evocador',
        tagline: 'Crie Efeitos Elementais Explosivos',
        summary: 'Truques que sempre dão dano, proteção de aliados em áreas de efeito e dano máximo com Sobrecarga.',
        featuresByLevel: {
          3: [
            {
              name: 'Truque Potente',
              desc: 'Seus truques de dano causam metade do dano mesmo quando você erra o ataque ou o alvo passa na salvaguarda.'
            },
            {
              name: 'Versado em Evocação',
              desc: 'Adiciona 2 magias de Evocação (até 2º círculo) grátis ao grimório e +1 grátis sempre que liberar novo círculo.'
            }
          ],
          6: [
            {
              name: 'Esculpir Magias',
              desc: 'Ao conjurar magia de Evocação, até (1 + círculo) criaturas à vista passam automaticamente na salvaguarda e não sofrem dano se sofreriam metade.'
            }
          ],
          10: [
            {
              name: 'Evocação Potencializada',
              desc: 'Adiciona seu mod. Inteligência a uma jogada de dano de qualquer magia de Evocação de Mago.'
            }
          ],
          14: [
            {
              name: 'Sobrecarga',
              desc: 'Causa dano máximo em magia de Mago de 1º a 5º círculo. 1ª vez/Descanso Longo sem custo; usos extras causam 2d12 (+1d12 por uso adicional) Necrótico por círculo (ignora Resistência/Imunidade).'
            }
          ]
        }
      },
      {
        id: 'ilusionista',
        name: 'Ilusionista',
        tagline: 'Teça Magias Sutis de Enganação',
        summary: 'Ilusões sem componente Verbal e com alcance maior, criaturas espectrais e objetos ilusórios reais.',
        alwaysPreparedSpells: {
          6: ['Convocar Feérico', 'Invocar Fera']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Ilusões Aprimoradas',
              desc: 'Magias de Ilusão sem componente Verbal e +18 m de alcance (se tiverem 3 m+). Conhece Ilusão Menor (ou outro truque), cria som e imagem juntos e conjura como Ação Bônus.'
            },
            {
              name: 'Versado em Ilusão',
              desc: 'Adiciona 2 magias de Ilusão (até 2º círculo) grátis ao grimório e +1 grátis sempre que liberar novo círculo.'
            }
          ],
          6: [
            {
              name: 'Criaturas Espectrais',
              desc: 'Sempre tem Convocar Feérico e Invocar Fera preparadas; pode mudar escola para Ilusão e conjurar cada uma 1x/Descanso Longo sem espaço (criatura com metade dos PV).'
            }
          ],
          10: [
            {
              name: 'Autoimagem Ilusória',
              desc: 'Reação ao ser atingido por ataque: o ataque erra automaticamente. 1x/Descanso Curto/Longo ou gaste espaço de 2º círculo+.'
            }
          ],
          14: [
            {
              name: 'Realidade Ilusória',
              desc: 'Ação Bônus: torna real por 1 minuto um objeto inanimado não mágico de uma magia de Ilusão ativa (não pode causar dano nem condições).'
            }
          ]
        }
      }
    ],

    monge: [
      {
        id: 'mao_espalmada',
        name: 'Combatente da Mão Espalmada',
        tagline: 'Domine as Técnicas de Combate Desarmado',
        summary: 'Controle de inimigos na Torrente de Golpes, autocura rápida e Palma Vibrante devastadora.',
        featuresByLevel: {
          3: [
            {
              name: 'Técnica da Mão Espalmada',
              desc: 'Ao acertar com Torrente de Golpes, impõe: Derrubar (SG DES ou Caído), Desorientar (sem AdO até o próximo turno dele) ou Empurrar (SG FOR ou empurrado 4,5 m).'
            }
          ],
          6: [
            {
              name: 'Integridade Corporal',
              desc: 'Ação Bônus: recupera dado de Artes Marciais + mod. SAB PV (mín. 1). Usos = mod. SAB (mín. 1)/Descanso Longo.'
            }
          ],
          11: [
            {
              name: 'Passo Veloz',
              desc: 'Ao executar uma Ação Bônus diferente de Passo do Vento, pode usar Passo do Vento imediatamente após.'
            }
          ],
          17: [
            {
              name: 'Palma Vibrante',
              desc: 'Ao acertar Ataque Desarmado, gasta 4 Pontos de Foco para implantar vibrações (dura nível de Monge dias). Ação (ou 1 ataque) para detonar: SG CON ou 10d12 Energético (metade no sucesso).'
            }
          ]
        }
      },
      {
        id: 'misericordia',
        name: 'Combatente da Misericórdia',
        tagline: 'Manipule as Forças de Vida e da Morte',
        summary: 'Cura aliados, remove condições, inflige dano Necrótico/Envenenado e revive mortos recentes.',
        featuresByLevel: {
          3: [
            {
              name: 'Implementos de Misericórdia',
              desc: 'Adquire proficiência em Intuição, Medicina e Kit de Herbalismo.'
            },
            {
              name: 'Mão de Cura',
              desc: 'Ação Usar Magia + 1 PF (ou substitui 1 ataque da Torrente de Golpes sem custo extra): toca criatura para curar dado de Artes Marciais + mod. SAB PV.'
            },
            {
              name: 'Mão de Dolo',
              desc: '1x/turno ao acertar Ataque Desarmado, gasta 1 PF para causar dado de Artes Marciais + mod. SAB de dano Necrótico adicional.'
            }
          ],
          6: [
            {
              name: 'Toque de Médico',
              desc: 'Mão de Cura também remove Atordoado, Cego, Envenenado, Paralisado ou Surdo. Mão de Dolo também impõe Envenenado até o fim do seu próximo turno.'
            }
          ],
          11: [
            {
              name: 'Torrente de Cura e Dolo',
              desc: 'Substitui cada ataque da Torrente de Golpes por Mão de Cura sem PF extra e aplica Mão de Dolo na Torrente sem gastar PF (mod. SAB vezes/Descanso Longo, mín. 1).'
            }
          ],
          17: [
            {
              name: 'Mão da Misericórdia Final',
              desc: '1x/Descanso Longo, Ação Usar Magia + 5 PF: revive criatura morta há até 24h com 4d10 + mod. SAB PV e sem condições debilitantes.'
            }
          ]
        }
      },
      {
        id: 'sombras',
        name: 'Combatente das Sombras',
        tagline: 'Utilize o Poder das Sombras para Furtividade e Fuga',
        summary: 'Escuridão móvel enxergável, teleporte entre sombras e forma sombria invisível.',
        featuresByLevel: {
          3: [
            {
              name: 'Artes das Sombras',
              desc: '1 PF conjura Escuridão sem componentes (você enxerga dentro e move 18 m no início do turno); conhece Ilusão Menor (SAB); Visão no Escuro 18 m (ou +18 m).'
            }
          ],
          6: [
            {
              name: 'Passo da Sombra',
              desc: 'Em Meia-luz ou Escuridão, Ação Bônus teleporta até 18 m para outro ponto em Meia-luz/Escuridão e ganha Vantagem no próximo ataque corpo a corpo neste turno.'
            }
          ],
          11: [
            {
              name: 'Passo da Sombra Aprimorado',
              desc: 'Gaste 1 PF ao usar Passo da Sombra para ignorar exigência de Meia-luz/Escuridão e fazer 1 Ataque Desarmado imediatamente após teleportar.'
            }
          ],
          17: [
            {
              name: 'Manto da Sombra',
              desc: 'Em Meia-luz/Escuridão, Ação Usar Magia + 3 PF (1 min): fica Invisível, atravessa espaços ocupados e usa Torrente de Golpes sem gastar PF.'
            }
          ]
        }
      },
      {
        id: 'elementos',
        name: 'Combatente dos Elementos',
        tagline: 'Manipule Golpes e Explosões de Poder Elemental',
        summary: 'Ataques desarmados elementais com alcance estendido, explosões em área e voo elemental.',
        featuresByLevel: {
          3: [
            {
              name: 'Manipular Elementos',
              desc: 'Você conhece o truque Elementalismo (Sabedoria é seu atributo de conjuração).'
            },
            {
              name: 'Sintonia Elemental',
              desc: 'Início do turno, 1 PF (10 min): Ataques Desarmados têm +3 m de alcance, causam Ácido, Elétrico, Gélido, Ígneo ou Trovejante e forçam SG FOR para mover o alvo 3 m.'
            }
          ],
          6: [
            {
              name: 'Explosão Elemental',
              desc: 'Ação Usar Magia + 2 PF (alcance 36 m, Esfera 6 m): SG DES ou 3 dados de Artes Marciais de dano elemental escolhido (metade no sucesso).'
            }
          ],
          11: [
            {
              name: 'Passo dos Elementos',
              desc: 'Enquanto Sintonia Elemental estiver ativa, ganha Deslocamento de Natação e Voo iguais ao seu Deslocamento.'
            }
          ],
          17: [
            {
              name: 'Ápice Elemental',
              desc: 'Em Sintonia Elemental: +1 dado de Artes Marciais 1x/turno; Passo do Vento dá +6 m e causa 1 dado elemental ao passar a 1,5 m de inimigos; Resistência elemental trocável no início do turno.'
            }
          ]
        }
      }
    ],

    paladino: [
      {
        id: 'juramento_devocao',
        name: 'Juramento da Devoção',
        tagline: 'Defenda os Ideais da Justiça e da Ordem',
        summary: 'Arma imbuída com Carisma, imunidade a Enfeitiçado em aura e cobertura na Destruição.',
        alwaysPreparedSpells: {
          3: ['Escudo da Fé', 'Proteção Contra o Bem e o Mal'],
          5: ['Auxílio', 'Zona da Verdade'],
          9: ['Dissipar Magia', 'Sinal de Esperança'],
          13: ['Defensor da Fé', 'Movimentação Livre'],
          17: ['Coluna de Chamas', 'Comunhão']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magias do Juramento da Devoção',
              desc: 'Sempre preparadas: Nv.3 Escudo da Fé, Proteção Contra o Bem e o Mal; Nv.5 Auxílio, Zona da Verdade; Nv.9 Dissipar Magia, Sinal de Esperança; Nv.13 Defensor da Fé, Movimentação Livre; Nv.17 Coluna de Chamas, Comunhão.'
            },
            {
              name: 'Arma Sagrada',
              desc: 'Ao usar Atacar, gasta 1 Canalizar Divindade (10 min): soma mod. CAR (mín. +1) nos ataques com a arma, pode causar dano Radiante e emite Luz Plena 6 m + Meia-luz 6 m.'
            }
          ],
          7: [
            {
              name: 'Aura de Devoção',
              desc: 'Você e aliados na Aura de Proteção têm Imunidade à condição Enfeitiçado.'
            }
          ],
          15: [
            {
              name: 'Destruição Protetora',
              desc: 'Ao conjurar Destruição Divina, você e aliados na Aura de Proteção ganham Cobertura Parcial até o início do seu próximo turno.'
            }
          ],
          20: [
            {
              name: 'Resplendor Sagrado',
              desc: 'Ação Bônus (10 min; 1x/Descanso Longo ou espaço 5º): aura vira luz solar, inimigos que iniciam o turno nela sofrem mod. CAR + BP Radiante e você tem Vantagem em salvaguardas contra Ínferos e Mortos-Vivos.'
            }
          ]
        }
      },
      {
        id: 'juramento_gloria',
        name: 'Juramento da Glória',
        tagline: 'Aspire às Alturas do Heroísmo',
        summary: 'Velocidade em aura, PV Temporários ao usar Destruição Divina e defesa com contra-ataque.',
        alwaysPreparedSpells: {
          3: ['Heroísmo', 'Raio Guia'],
          5: ['Aprimorar Atributo', 'Arma Mágica'],
          9: ['Celeridade', 'Proteção contra Energia'],
          13: ['Compulsão', 'Movimentação Livre'],
          17: ['Lendas e Histórias', 'Presença Régia de Yolande']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Atleta Inigualável',
              desc: 'Ação Bônus + Canalizar Divindade (1h): Vantagem em Atletismo e Acrobacia e +3 m nos saltos.'
            },
            {
              name: 'Destruição Inspiradora',
              desc: 'Após Destruição Divina, gaste 1 Canalizar Divindade para distribuir 2d8 + nível de Paladino PV Temporários entre criaturas a até 9 m.'
            },
            {
              name: 'Magias do Juramento da Glória',
              desc: 'Sempre preparadas: Nv.3 Heroísmo, Raio Guia; Nv.5 Aprimorar Atributo, Arma Mágica; Nv.9 Celeridade, Proteção contra Energia; Nv.13 Compulsão, Movimentação Livre; Nv.17 Lendas e Histórias, Presença Régia de Yolande.'
            }
          ],
          7: [
            {
              name: 'Aura de Vivacidade',
              desc: 'Seu Deslocamento aumenta em 3 m; aliados que entram ou iniciam o turno na Aura de Proteção ganham +3 m de Deslocamento até o fim do próximo turno.'
            }
          ],
          15: [
            {
              name: 'Defesa Gloriosa',
              desc: 'Reação quando você ou criatura a até 3 m é atingida: +mod. CAR (mín. +1) na CA; se o ataque errar, você faz 1 ataque com arma no atacante. Usos = mod. CAR (mín. 1)/Descanso Longo.'
            }
          ],
          20: [
            {
              name: 'Lenda Viva',
              desc: 'Ação Bônus (10 min; 1x/Descanso Longo ou espaço 5º): Vantagem em testes de Carisma; 1x/turno transforma 1 ataque errado em acerto; Reação para jogar novamente salvaguarda falha.'
            }
          ]
        }
      },
      {
{
        id: 'juramento_vinganca',
        name: 'Juramento da Vingança',
        tagline: 'Puna os Malfeitores a Qualquer Custo',
        summary: 'Foco letal em alvo único com Vantagem contínua, perseguição implacável e contra-ataques.',
        alwaysPreparedSpells: {
          3: ['Marca do Predador', 'Perdição'],
          5: ['Paralisar Pessoa', 'Passo Nebuloso'],
          9: ['Celeridade', 'Proteção contra Energia'],
          13: ['Banimento', 'Porta Dimensional'],
          17: ['Paralisar Monstro', 'Vidência']
        },
        featuresByLevel: {
          3: [
            {
              name: 'Magias do Juramento da Vingança',
              desc: 'Sempre preparadas: Nv.3 Marca do Predador, Perdição; Nv.5 Paralisar Pessoa, Passo Nebuloso; Nv.9 Celeridade, Proteção contra Energia; Nv.13 Banimento, Porta Dimensional; Nv.17 Paralisar Monstro, Vidência.'
            },
            {
              name: 'Voto de Inimizade',
              desc: 'Ao usar Atacar, gasta 1 Canalizar Divindade (1 min): Vantagem em ataques contra 1 criatura a até 9 m; se ela cair a 0 PV, transfere o voto para outra criatura a até 9 m.'
            }
          ],
          7: [
            {
              name: 'Vingador Implacável',
              desc: 'Ao acertar Ataque de Oportunidade, reduz Deslocamento do alvo a 0 até o fim do turno e pode mover até metade do seu Deslocamento sem provocar AdO.'
            }
          ],
          15: [
            {
              name: 'Alma Vingativa',
              desc: 'Reação quando a criatura sob seu Voto de Inimizade faz uma jogada de ataque: realiza 1 ataque corpo a corpo contra ela se estiver ao alcance.'
            }
          ],
          20: [
            {
              name: 'Anjo Vingador',
              desc: 'Ação Bônus (10 min; 1x/Descanso Longo ou espaço 5º): Aura Amedrontadora (inimigos que iniciam o turno na Aura de Proteção fazem SG SAB ou ficam Amedrontados por 1 min ou até sofrer dano; ataques contra eles têm Vantagem) e Voo (asas espectrais com Deslocamento de Voo de 18 m e pode pairar).'
            }
          ]
        }
      },
      {
        id: 'juramento_ancioes',
        name: 'Juramento dos Anciões',
        tagline: 'Preserve a Vida e a Luz no Mundo',
        summary: 'Videiras espectrais que prendem inimigos, aura de resistência a danos mágicos, imortalidade em combate e conjuração ágil.',
        alwaysPreparedSpells: {
          3: ['Falar com Animais', 'Golpe Constritor'],
          5: ['Passo Nebuloso', 'Raio Lunar'],
          9: ['Crescimento de Plantas', 'Proteção contra Energia'],
          13: ['Pele-Rocha', 'Tempestade Glacial'],
          17: ['Comunhão com a Natureza', 'Passo Arbóreo']
        },
        featuresByLevel: {
          3: [
            {
              name: 'A Ira da Natureza',
              desc: 'Ação Usar Magia + 1 Canalizar Divindade: cada criatura à escolha à vista a até 4,5 m faz salvaguarda de Força ou fica Contida por 1 minuto (repete no fim de cada turno dela).'
            },
            {
              name: 'Magias do Juramento dos Anciões',
              desc: 'Sempre preparadas: Nv.3 Falar com Animais, Golpe Constritor; Nv.5 Passo Nebuloso, Raio Lunar; Nv.9 Crescimento de Plantas, Proteção contra Energia; Nv.13 Pele-Rocha, Tempestade Glacial; Nv.17 Comunhão com a Natureza, Passo Arbóreo.'
            }
          ],
          7: [
            {
              name: 'Aura de Resistência',
              desc: 'Você e aliados na Aura de Proteção têm Resistência a dano Necrótico, Psíquico e Radiante.'
            }
          ],
          15: [
            {
              name: 'Sentinela Imortal',
              desc: '1x/Descanso Longo, ao ser reduzido a 0 PV sem morte instantânea, fica com 1 PV e recupera PV iguais a 3× seu nível de Paladino. Além disso, você não pode envelhecer magicamente e sua aparência não envelhece.'
            }
          ],
          20: [
            {
              name: 'Campeão Ancestral',
              desc: 'Ação Bônus (1 min; 1x/Descanso Longo ou espaço 5º): Aliviar Desafio (inimigos na aura têm Desvantagem em salvaguardas contra suas magias e Canalizar Divindade), Magias Ágeis (magias com tempo de 1 ação podem ser conjuradas como Ação Bônus) e Regeneração (recupera 10 PV no início de cada turno).'
            }
          ]
        }
      }
    ]
  };

  // ================= FUNÇÕES DE CONSULTA =================

  function getSubclassesForClass(classId) {
    return SUBCLASSES[classId] || [];
  }

  function getSubclass(classId, idOrName) {
    if (!classId || !idOrName) return null;
    const list = SUBCLASSES[classId] || [];
    const target = norm(idOrName);
    return (
      list.find((s) => norm(s.id) === target || norm(s.name) === target) ||
      list.find((s) => norm(s.name).includes(target) || target.includes(norm(s.name))) ||
      null
    );
  }

  function getSubclassFeaturesForLevel(classId, idOrName, level) {
    const sub = getSubclass(classId, idOrName);
    if (!sub || !sub.featuresByLevel) return [];
    return sub.featuresByLevel[level] || [];
  }

  function getSubclassFeaturesUpToLevel(classId, idOrName, level) {
    const sub = getSubclass(classId, idOrName);
    if (!sub || !sub.featuresByLevel) return [];
    const out = [];
    for (let lvl = 1; lvl <= level; lvl++) {
      const feats = sub.featuresByLevel[lvl];
      if (Array.isArray(feats)) {
        feats.forEach((f) => out.push({ ...f, level: lvl, subclass: sub.name }));
      }
    }
    return out;
  }

  function getSubclassSpellsUpToLevel(classId, idOrName, level) {
    const sub = getSubclass(classId, idOrName);
    if (!sub || !sub.alwaysPreparedSpells) return [];
    const spells = [];
    Object.keys(sub.alwaysPreparedSpells)
      .map(Number)
      .sort((a, b) => a - b)
      .forEach((lvl) => {
        if (lvl <= level) {
          sub.alwaysPreparedSpells[lvl].forEach((sp) => {
            if (!spells.includes(sp)) spells.push(sp);
          });
        }
      });
    return spells;
  }

  function isSubclassPlaceholder(featureName) {
    const n = norm(featureName);
    return n.startsWith('subclasse') || n.startsWith('caracteristica de subclasse');
  }

  // Integra automaticamente as descrições das subclasses em DND55.getFeatureDescription
  if (window.DND55 && typeof window.DND55.getFeatureDescription === 'function') {
    const baseLookup = window.DND55.getFeatureDescription;
    const flatFeatureMap = new Map();

    Object.values(SUBCLASSES).forEach((list) => {
      list.forEach((sub) => {
        Object.values(sub.featuresByLevel || {}).forEach((feats) => {
          feats.forEach((f) => flatFeatureMap.set(norm(f.name), f.desc));
        });
      });
    });
    METAMAGIC_OPTIONS.forEach((m) => flatFeatureMap.set(norm(m.name), `${m.cost}: ${m.desc}`));
    ELDRITCH_INVOCATIONS.forEach((i) => flatFeatureMap.set(norm(i.name), i.desc));
    BATTLE_MASTER_MANEUVERS.forEach((m) => flatFeatureMap.set(norm(m.name), m.desc));

    window.DND55.getFeatureDescription = function (featureName) {
      const key = norm(featureName);
      if (flatFeatureMap.has(key)) return flatFeatureMap.get(key);
      return baseLookup(featureName);
    };
  }

  return {
    METAMAGIC_OPTIONS,
    ELDRITCH_INVOCATIONS,
    BATTLE_MASTER_MANEUVERS,
    SUBCLASSES,
    getSubclassesForClass,
    getSubclass,
    getSubclassFeaturesForLevel,
    getSubclassFeaturesUpToLevel,
    getSubclassSpellsUpToLevel,
    isSubclassPlaceholder
  };
})();
