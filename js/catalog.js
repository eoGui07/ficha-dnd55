window.ItemCatalog = (() => {
  const CATEGORIES = [
    { id: 'weapons', label: 'Armas', icon: '⚔️' },
    { id: 'armor', label: 'Armaduras', icon: '🛡️' },
    { id: 'tools', label: 'Ferramentas', icon: '🧰' },
    { id: 'consumables', label: 'Poções & Alq.', icon: '🧪' },
    { id: 'ammo_focus', label: 'Munição & Focos', icon: '🏹' },
    { id: 'gear', label: 'Aventura', icon: '🎒' },
    { id: 'packs', label: 'Kits Prontos', icon: '📦' },
    { id: 'mounts', label: 'Montaria & Veículos', icon: '🐎' }
  ];

  const QUICK_EMOJIS = [
    '⚔️', '🗡️', '🏹', '🪓', '🔨', '🔱', '🔫',
    '🛡️', '🔰', '🧥', '🦺', '💍', '👑', '🥾',
    '🧪', '☠️', '💊', '🔥', '💣', '💨', '✨',
    '🎒', '🧰', '🔑', '🪢', '🔦', '📜', '📖',
    '💎', '🪙', '🐎', '📦', '🏕️', '🔮', '🪄',
    '🚢', '🛒', '🫏', '🐘', '🐕', '🐪'
  ];

  // Catálogo D&D 5.5e (2024) — Alinhado ao Livro do Jogador PT-BR (Cap. 6, pp. 213–233)
  // Compatibilidade: IDs de categorias, chaves de objetos, pesos unitários de munição e
  // slugs internos de maestria foram preservados para não quebrar os demais arquivos do app:
  // irritar = Afligir | rapidez = Ágil | derrubar = Derrubar | seiva = Drenar
  // empurrar = Empurrar | passar_de_raspao = Garantido | atrasar = Lentidão | fenda = Trespassar
  const ITEMS = [
    // ==================== ARMAS SIMPLES CORPO A CORPO (10) ====================
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🗡️', name: 'Adaga', type: 'weapon', weight: 0.5, price: '2 PO', damageDice: '1d4', damageType: 'Perfurante', ability: 'finesse', mastery: 'rapidez', isLight: true, isThrown: true, properties: 'Acuidade, Arremesso (Alcance 6/18m), Leve' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🔱', name: 'Azagaia', type: 'weapon', weight: 1, price: '5 PP', damageDice: '1d6', damageType: 'Perfurante', ability: 'str', mastery: 'atrasar', isLight: false, isThrown: true, properties: 'Arremesso (Alcance 9/36m)' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🪄', name: 'Cajado', type: 'weapon', weight: 2, price: '2 PP', damageDice: '1d6', damageType: 'Contundente', ability: 'str', mastery: 'derrubar', isLight: false, isThrown: false, properties: 'Versátil (1d8)' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🏏', name: 'Clava', type: 'weapon', weight: 1, price: '1 PP', damageDice: '1d4', damageType: 'Contundente', ability: 'str', mastery: 'atrasar', isLight: true, isThrown: false, properties: 'Leve' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🪵', name: 'Clava Grande', type: 'weapon', weight: 5, price: '2 PP', damageDice: '1d8', damageType: 'Contundente', ability: 'str', mastery: 'empurrar', isLight: false, isThrown: false, properties: 'Duas Mãos' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🌙', name: 'Foice', type: 'weapon', weight: 1, price: '1 PO', damageDice: '1d4', damageType: 'Cortante', ability: 'str', mastery: 'rapidez', isLight: true, isThrown: false, properties: 'Leve' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🔱', name: 'Lança', type: 'weapon', weight: 1.5, price: '1 PO', damageDice: '1d6', damageType: 'Perfurante', ability: 'str', mastery: 'seiva', isLight: false, isThrown: true, properties: 'Arremesso (Alcance 6/18m), Versátil (1d8)' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🔨', name: 'Maça', type: 'weapon', weight: 2, price: '5 PO', damageDice: '1d6', damageType: 'Contundente', ability: 'str', mastery: 'seiva', isLight: false, isThrown: false, properties: '' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🪓', name: 'Machadinha', type: 'weapon', weight: 1, price: '5 PO', damageDice: '1d6', damageType: 'Cortante', ability: 'str', mastery: 'irritar', isLight: true, isThrown: true, properties: 'Arremesso (Alcance 6/18m), Leve' },
    { cat: 'weapons', sub: 'Simples Corpo a Corpo', icon: '🔨', name: 'Martelo Leve', type: 'weapon', weight: 1, price: '2 PO', damageDice: '1d4', damageType: 'Contundente', ability: 'str', mastery: 'rapidez', isLight: true, isThrown: true, properties: 'Arremesso (Alcance 6/18m), Leve' },

    // ==================== ARMAS SIMPLES À DISTÂNCIA (4) ====================
    { cat: 'weapons', sub: 'Simples à Distância', icon: '🏹', name: 'Arco Curto', type: 'weapon', weight: 1, price: '25 PO', damageDice: '1d6', damageType: 'Perfurante', ability: 'dex', mastery: 'irritar', isLight: false, isThrown: false, properties: 'Duas Mãos, Munição (Alcance 24/96m; Flecha)' },
    { cat: 'weapons', sub: 'Simples à Distância', icon: '🏹', name: 'Besta Leve', type: 'weapon', weight: 2.5, price: '25 PO', damageDice: '1d8', damageType: 'Perfurante', ability: 'dex', mastery: 'atrasar', isLight: false, isThrown: false, properties: 'Duas Mãos, Munição (Alcance 24/96m; Virote), Recarga' },
    { cat: 'weapons', sub: 'Simples à Distância', icon: '🎯', name: 'Dardo', type: 'weapon', weight: 0.15, price: '5 PC', damageDice: '1d4', damageType: 'Perfurante', ability: 'finesse', mastery: 'irritar', isLight: false, isThrown: true, properties: 'Acuidade, Arremesso (Alcance 6/18m)' },
    { cat: 'weapons', sub: 'Simples à Distância', icon: '🪨', name: 'Funda', type: 'weapon', weight: 0, price: '1 PP', damageDice: '1d4', damageType: 'Contundente', ability: 'dex', mastery: 'atrasar', isLight: false, isThrown: false, properties: 'Munição (Alcance 9/36m; Bala)' },

    // ==================== ARMAS MARCIAIS CORPO A CORPO (18) ====================
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🪓', name: 'Alabarda', type: 'weapon', weight: 3, price: '20 PO', damageDice: '1d10', damageType: 'Cortante', ability: 'str', mastery: 'fenda', isLight: false, isThrown: false, properties: 'Duas Mãos, Extensão, Pesada' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '〰️', name: 'Chicote', type: 'weapon', weight: 1.5, price: '2 PO', damageDice: '1d4', damageType: 'Cortante', ability: 'finesse', mastery: 'atrasar', isLight: false, isThrown: false, properties: 'Acuidade, Extensão' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '⚔️', name: 'Cimitarra', type: 'weapon', weight: 1.5, price: '25 PO', damageDice: '1d6', damageType: 'Cortante', ability: 'finesse', mastery: 'rapidez', isLight: true, isThrown: false, properties: 'Acuidade, Leve' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🗡️', name: 'Espada Curta', type: 'weapon', weight: 1, price: '10 PO', damageDice: '1d6', damageType: 'Perfurante', ability: 'finesse', mastery: 'irritar', isLight: true, isThrown: false, properties: 'Acuidade, Leve' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '⚔️', name: 'Espada Grande', type: 'weapon', weight: 3, price: '50 PO', damageDice: '2d6', damageType: 'Cortante', ability: 'str', mastery: 'passar_de_raspao', isLight: false, isThrown: false, properties: 'Duas Mãos, Pesada' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '⚔️', name: 'Espada Longa', type: 'weapon', weight: 1.5, price: '15 PO', damageDice: '1d8', damageType: 'Cortante', ability: 'str', mastery: 'seiva', isLight: false, isThrown: false, properties: 'Versátil (1d10)' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🔱', name: 'Glaive', type: 'weapon', weight: 3, price: '20 PO', damageDice: '1d10', damageType: 'Cortante', ability: 'str', mastery: 'passar_de_raspao', isLight: false, isThrown: false, properties: 'Duas Mãos, Extensão, Pesada' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🔱', name: 'Lança de Montaria', type: 'weapon', weight: 3, price: '10 PO', damageDice: '1d10', damageType: 'Perfurante', ability: 'str', mastery: 'derrubar', isLight: false, isThrown: false, properties: 'Duas Mãos (a menos que montado), Extensão, Pesada' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🔱', name: 'Lança Longa', type: 'weapon', weight: 9, price: '5 PO', damageDice: '1d10', damageType: 'Perfurante', ability: 'str', mastery: 'empurrar', isLight: false, isThrown: false, properties: 'Duas Mãos, Extensão, Pesada' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '⛓️', name: 'Maça Estrela', type: 'weapon', weight: 2, price: '15 PO', damageDice: '1d8', damageType: 'Perfurante', ability: 'str', mastery: 'seiva', isLight: false, isThrown: false, properties: '' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🪓', name: 'Machado de Batalha', type: 'weapon', weight: 2.5, price: '10 PO', damageDice: '1d8', damageType: 'Cortante', ability: 'str', mastery: 'derrubar', isLight: false, isThrown: false, properties: 'Versátil (1d10)', notes: 'PDF PT-BR p. 215 lista 2,5 kg (no original EN 2024: 4 lb / ~2 kg).' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🪓', name: 'Machado Grande', type: 'weapon', weight: 3.5, price: '30 PO', damageDice: '1d12', damageType: 'Cortante', ability: 'str', mastery: 'fenda', isLight: false, isThrown: false, properties: 'Duas Mãos, Pesada' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🔨', name: 'Malho', type: 'weapon', weight: 5, price: '10 PO', damageDice: '2d6', damageType: 'Contundente', ability: 'str', mastery: 'derrubar', isLight: false, isThrown: false, properties: 'Duas Mãos, Pesada' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '⛓️', name: 'Mangual', type: 'weapon', weight: 1, price: '10 PO', damageDice: '1d8', damageType: 'Contundente', ability: 'str', mastery: 'seiva', isLight: false, isThrown: false, properties: '' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🔨', name: 'Martelo de Guerra', type: 'weapon', weight: 1, price: '15 PO', damageDice: '1d8', damageType: 'Contundente', ability: 'str', mastery: 'empurrar', isLight: false, isThrown: false, properties: 'Versátil (1d10)', notes: 'PDF PT-BR p. 215 lista 1 kg (no original EN 2024: 5 lb / ~2,5 kg).' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '⛏️', name: 'Picareta de Guerra', type: 'weapon', weight: 1, price: '5 PO', damageDice: '1d8', damageType: 'Perfurante', ability: 'str', mastery: 'seiva', isLight: false, isThrown: false, properties: 'Versátil (1d10)' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🤺', name: 'Rapieira', type: 'weapon', weight: 1, price: '25 PO', damageDice: '1d8', damageType: 'Perfurante', ability: 'finesse', mastery: 'irritar', isLight: false, isThrown: false, properties: 'Acuidade' },
    { cat: 'weapons', sub: 'Marcial Corpo a Corpo', icon: '🔱', name: 'Tridente', type: 'weapon', weight: 2, price: '5 PO', damageDice: '1d8', damageType: 'Perfurante', ability: 'str', mastery: 'derrubar', isLight: false, isThrown: true, properties: 'Arremesso (Alcance 6/18m), Versátil (1d10)' },

    // ==================== ARMAS MARCIAIS À DISTÂNCIA (6) ====================
    { cat: 'weapons', sub: 'Marcial à Distância', icon: '🏹', name: 'Arco Longo', type: 'weapon', weight: 1, price: '50 PO', damageDice: '1d8', damageType: 'Perfurante', ability: 'dex', mastery: 'atrasar', isLight: false, isThrown: false, properties: 'Duas Mãos, Munição (Alcance 45/180m; Flecha), Pesada' },
    { cat: 'weapons', sub: 'Marcial à Distância', icon: '🏹', name: 'Besta de Mão', type: 'weapon', weight: 1.5, price: '75 PO', damageDice: '1d6', damageType: 'Perfurante', ability: 'dex', mastery: 'irritar', isLight: true, isThrown: false, properties: 'Leve, Munição (Alcance 9/36m; Virote), Recarga' },
    { cat: 'weapons', sub: 'Marcial à Distância', icon: '🏹', name: 'Besta Pesada', type: 'weapon', weight: 9, price: '50 PO', damageDice: '1d10', damageType: 'Perfurante', ability: 'dex', mastery: 'empurrar', isLight: false, isThrown: false, properties: 'Duas Mãos, Munição (Alcance 30/120m; Virote), Pesada, Recarga' },
    { cat: 'weapons', sub: 'Marcial à Distância', icon: '🔫', name: 'Mosquete', type: 'weapon', weight: 5, price: '500 PO', damageDice: '1d12', damageType: 'Perfurante', ability: 'dex', mastery: 'atrasar', isLight: false, isThrown: false, properties: 'Duas Mãos, Munição (Alcance 12/36m; Bala), Recarga' },
    { cat: 'weapons', sub: 'Marcial à Distância', icon: '🔫', name: 'Pistola', type: 'weapon', weight: 1.5, price: '250 PO', damageDice: '1d10', damageType: 'Perfurante', ability: 'dex', mastery: 'irritar', isLight: false, isThrown: false, properties: 'Munição (Alcance 9/27m; Bala), Recarga' },
    { cat: 'weapons', sub: 'Marcial à Distância', icon: '💨', name: 'Zarabatana', type: 'weapon', weight: 0.5, price: '10 PO', damageDice: '1', damageType: 'Perfurante', ability: 'dex', mastery: 'irritar', isLight: false, isThrown: false, properties: 'Munição (Alcance 7,5/30m; Agulha), Recarga' },

    // ==================== ARMADURAS & ESCUDO (13) ====================
    { cat: 'armor', sub: 'Leve', icon: '🧥', name: 'Armadura Acolchoada', type: 'armor', weight: 4, price: '5 PO', armorClass: 11, armorType: 'light', properties: 'CA 11 + DES • Desv. Furtividade', notes: '1 minuto para vestir ou despir.' },
    { cat: 'armor', sub: 'Leve', icon: '🧥', name: 'Armadura de Couro', type: 'armor', weight: 5, price: '10 PO', armorClass: 11, armorType: 'light', properties: 'CA 11 + DES', notes: '1 minuto para vestir ou despir.' },
    { cat: 'armor', sub: 'Leve', icon: '🧥', name: 'Armadura de Couro Batido', type: 'armor', weight: 6.5, price: '45 PO', armorClass: 12, armorType: 'light', properties: 'CA 12 + DES', notes: '1 minuto para vestir ou despir.' },
    { cat: 'armor', sub: 'Média', icon: '🦺', name: 'Gibão de Peles', type: 'armor', weight: 6, price: '10 PO', armorClass: 12, armorType: 'medium', properties: 'CA 12 + DES (máx +2)', notes: '5 minutos para vestir e 1 minuto para despir.' },
    { cat: 'armor', sub: 'Média', icon: '🦺', name: 'Cota de Malha Parcial', type: 'armor', weight: 10, price: '50 PO', armorClass: 13, armorType: 'medium', properties: 'CA 13 + DES (máx +2)', notes: '5 minutos para vestir e 1 minuto para despir.' },
    { cat: 'armor', sub: 'Média', icon: '🦺', name: 'Loriga de Escamas', type: 'armor', weight: 22, price: '50 PO', armorClass: 14, armorType: 'medium', properties: 'CA 14 + DES (máx +2) • Desv. Furtividade', notes: '5 minutos para vestir e 1 minuto para despir.' },
    { cat: 'armor', sub: 'Média', icon: '🛡️', name: 'Couraça Peitoral', type: 'armor', weight: 10, price: '400 PO', armorClass: 14, armorType: 'medium', properties: 'CA 14 + DES (máx +2)', notes: '5 minutos para vestir e 1 minuto para despir.' },
    { cat: 'armor', sub: 'Média', icon: '🛡️', name: 'Armadura de Placas Parcial', type: 'armor', weight: 20, price: '750 PO', armorClass: 15, armorType: 'medium', properties: 'CA 15 + DES (máx +2) • Desv. Furtividade', notes: '5 minutos para vestir e 1 minuto para despir. (Abreviada como "Placas Parcial" na tabela da p. 219.)' },
    { cat: 'armor', sub: 'Pesada', icon: '🛡️', name: 'Cota de Anéis', type: 'armor', weight: 20, price: '30 PO', armorClass: 14, armorType: 'heavy', properties: 'CA 14 • Desv. Furtividade', notes: '10 minutos para vestir e 5 minutos para despir.' },
    { cat: 'armor', sub: 'Pesada', icon: '🛡️', name: 'Cota de Malha', type: 'armor', weight: 27, price: '75 PO', armorClass: 16, armorType: 'heavy', properties: 'CA 16 • FOR 13 • Desv. Furtividade', notes: '10 minutos para vestir e 5 minutos para despir. Reduz deslocamento em 3 m se FOR < 13.' },
    { cat: 'armor', sub: 'Pesada', icon: '🛡️', name: 'Armadura de Talas', type: 'armor', weight: 30, price: '200 PO', armorClass: 17, armorType: 'heavy', properties: 'CA 17 • FOR 15 • Desv. Furtividade', notes: '10 minutos para vestir e 5 minutos para despir. Reduz deslocamento em 3 m se FOR < 15.' },
    { cat: 'armor', sub: 'Pesada', icon: '🛡️', name: 'Armadura de Placas', type: 'armor', weight: 32, price: '1.500 PO', armorClass: 18, armorType: 'heavy', properties: 'CA 18 • FOR 15 • Desv. Furtividade', notes: '10 minutos para vestir e 5 minutos para despir. Reduz deslocamento em 3 m se FOR < 15.' },
    { cat: 'armor', sub: 'Escudo', icon: '🔰', name: 'Escudo', type: 'shield', weight: 3, price: '10 PO', acBonus: 2, properties: '+2 na CA quando empunhado', notes: 'Ação Usar Objeto para equipar ou desequipar. Requer treinamento com Escudo.' },

    // ==================== FERRAMENTAS, KITS, JOGOS & INSTRUMENTOS ====================
    // Outras Ferramentas (6 + 4 jogos + 10 instrumentos)
    { cat: 'tools', sub: 'Especializadas', icon: '🔓', name: 'Ferramentas de Ladrão', type: 'gear', weight: 0.5, price: '25 PO', properties: 'Ferramenta (DES)', notes: 'Usar Objeto: abrir fechadura (CD 15) ou desarmar armadilha (CD 15).' },
    { cat: 'tools', sub: 'Especializadas', icon: '🧭', name: 'Ferramentas de Navegador', type: 'gear', weight: 1, price: '25 PO', properties: 'Ferramenta (SAB)', notes: 'Usar Objeto: traçar uma rota (CD 10) ou determinar posição observando as estrelas (CD 15).' },
    { cat: 'tools', sub: 'Especializadas', icon: '🎭', name: 'Kit de Disfarce', type: 'gear', weight: 1.5, price: '25 PO', properties: 'Ferramenta (CAR)', notes: 'Usar Objeto: aplicar maquiagem (CD 10). Fabricação: Fantasia.' },
    { cat: 'tools', sub: 'Especializadas', icon: '🖋️', name: 'Kit de Falsificação', type: 'gear', weight: 2.5, price: '15 PO', properties: 'Ferramenta (DES)', notes: 'Usar Objeto: imitar 10 ou menos palavras escritas de outra pessoa (CD 15) ou duplicar selo de cera (CD 20).' },
    { cat: 'tools', sub: 'Especializadas', icon: '🌿', name: 'Kit de Herbalismo', type: 'gear', weight: 1.5, price: '5 PO', properties: 'Ferramenta (INT)', notes: 'Usar Objeto: identificar uma planta (CD 10). Fabricação: Antitoxina, Kit de Curandeiro, Poção de Cura, Vela.' },
    { cat: 'tools', sub: 'Especializadas', icon: '☠️', name: 'Kit de Veneno', type: 'gear', weight: 1, price: '50 PO', properties: 'Ferramenta (INT)', notes: 'Usar Objeto: detectar um objeto envenenado (CD 10). Fabricação: Veneno Básico.' },

    // Ferramentas de Artesão (17)
    { cat: 'tools', sub: 'Artesão', icon: '🪚', name: 'Ferramentas de Carpinteiro', type: 'gear', weight: 3, price: '8 PO', properties: 'Artesão (FOR)', notes: 'Usar Objeto: selar ou abrir porta/recipiente (CD 20). Fabricação: Aríete Portável, Baliza, Barril, Baú, Cajado, Clava, Clava Grande, Escada, Tocha.' },
    { cat: 'tools', sub: 'Artesão', icon: '🗺️', name: 'Ferramentas de Cartógrafo', type: 'gear', weight: 3, price: '15 PO', properties: 'Artesão (SAB)', notes: 'Usar Objeto: elaborar o mapa de uma pequena área (CD 15). Fabricação: Mapa.' },
    { cat: 'tools', sub: 'Artesão', icon: '🧵', name: 'Ferramentas de Coureiro', type: 'gear', weight: 2.5, price: '5 PO', properties: 'Artesão (DES)', notes: 'Usar Objeto: moldar estética de item de couro (CD 10). Fabricação: Algibeira, Aljava, Armadura de Couro, Armadura de Couro Batido, Cantil, Chicote, Estojo de Mapa/Pergaminho, Estojo de Virotes de Besta, Funda, Gibão de Peles, Mochila, Pergaminho.' },
    { cat: 'tools', sub: 'Artesão', icon: '🪵', name: 'Ferramentas de Entalhador', type: 'gear', weight: 2.5, price: '1 PO', properties: 'Artesão (DES)', notes: 'Usar Objeto: entalhar padrão em madeira (CD 10). Fabricação: Armas à Distância (exceto Funda, Mosquete e Pistola), Cajado, Caneta Tinteiro, Clava, Clava Grande, Dardos, Flechas, Foco Arcano, Foco Druídico, Virotes.' },
    { cat: 'tools', sub: 'Artesão', icon: '⚒️', name: 'Ferramentas de Ferreiro', type: 'gear', weight: 4, price: '20 PO', properties: 'Artesão (FOR)', notes: 'Usar Objeto: forçar abertura de porta/recipiente (CD 20). Fabricação: armas Corpo a Corpo (exceto Cajado, Chicote, Clava, Clava Grande), armadura Média (exceto Gibão de Peles), armadura Pesada, Arpéu, Balas de Arma de Fogo, Balas de Funda, Balde, Corrente, Esferas de Metal, Estacas de Ferro, Estrepes, Pote de Ferro, Pé de Cabra.' },
    { cat: 'tools', sub: 'Artesão', icon: '🔧', name: 'Ferramentas de Funileiro', type: 'gear', weight: 5, price: '50 PO', properties: 'Artesão (DES)', notes: 'Usar Objeto: montar item Minúsculo de sucata que se desfaz em 1 min (CD 20). Fabricação: Apito Sinalizador, Armadilha de Caça, Cadeado, Caixa para Fogo, Espelho, Grilhões, Lanterna Coberta, Lanterna Foca-facho, Mosquete, Pá, Pistola, Pote, Sino.' },
    { cat: 'tools', sub: 'Artesão', icon: '💎', name: 'Ferramentas de Joalheiro', type: 'gear', weight: 1, price: '25 PO', properties: 'Artesão (INT)', notes: 'Usar Objeto: discernir o valor de uma gema (CD 15). Fabricação: Foco Arcano, Símbolo Sagrado.' },
    { cat: 'tools', sub: 'Artesão', icon: '🏺', name: 'Ferramentas de Oleiro', type: 'gear', weight: 1.5, price: '10 PO', properties: 'Artesão (INT)', notes: 'Usar Objeto: discernir como um objeto de cerâmica foi manuseado nas últimas 24 h (CD 15). Fabricação: Jarro, Lâmpada.' },
    { cat: 'tools', sub: 'Artesão', icon: '🧱', name: 'Ferramentas de Pedreiro', type: 'gear', weight: 4, price: '10 PO', properties: 'Artesão (FOR)', notes: 'Usar Objeto: cinzelar um símbolo ou buraco na pedra (CD 10). Fabricação: Roldana e Polias.' },
    { cat: 'tools', sub: 'Artesão', icon: '🥾', name: 'Ferramentas de Sapateiro', type: 'gear', weight: 2.5, price: '5 PO', properties: 'Artesão (DES)', notes: 'Usar Objeto: modificar calçado para conceder Vantagem no próximo teste de Destreza (Acrobacia) do usuário (CD 10). Fabricação: Kit de Escalada.' },
    { cat: 'tools', sub: 'Artesão', icon: '🧶', name: 'Ferramentas de Tecelão', type: 'gear', weight: 2.5, price: '1 PO', properties: 'Artesão (DES)', notes: 'Usar Objeto: reparar rasgo em roupa ou costurar ornamento Minúsculo (CD 10). Fabricação: Armadura Acolchoada, Cesta, Cobertor, Corda, Cordão, Rede, Roupas Finas, Roupas de Viagem, Saca, Saco de Dormir, Tenda, Túnica.' },
    { cat: 'tools', sub: 'Artesão', icon: '🥃', name: 'Ferramentas de Vidreiro', type: 'gear', weight: 2.5, price: '30 PO', properties: 'Artesão (INT)', notes: 'Usar Objeto: discernir como um objeto de vidro foi manuseado nas últimas 24 h (CD 15). Fabricação: Frasco, Jarro, Luneta, Lupa.' },
    { cat: 'tools', sub: 'Artesão', icon: '⚗️', name: 'Suprimentos de Alquimista', type: 'gear', weight: 4, price: '50 PO', properties: 'Artesão (INT)', notes: 'Usar Objeto: identificar substância (CD 15) ou iniciar incêndio (CD 15). Fabricação: Ácido, Bolsa de Componentes, Fogo Alquímico, Óleo, Papel, Perfume.' },
    { cat: 'tools', sub: 'Artesão', icon: '✒️', name: 'Suprimentos de Calígrafo', type: 'gear', weight: 2.5, price: '10 PO', properties: 'Artesão (DES)', notes: 'Usar Objeto: escrever texto com caligrafia que protege contra falsificação (CD 15). Fabricação: Pergaminho Mágico, Tinta.' },
    { cat: 'tools', sub: 'Artesão', icon: '🍺', name: 'Suprimentos de Cervejeiro', type: 'gear', weight: 4.5, price: '20 PO', properties: 'Artesão (INT)', notes: 'Usar Objeto: detectar bebida envenenada (CD 15) ou identificar álcool (CD 10). Fabricação: Antitoxina.' },
    { cat: 'tools', sub: 'Artesão', icon: '🎨', name: 'Suprimentos de Pintor', type: 'gear', weight: 2.5, price: '10 PO', properties: 'Artesão (SAB)', notes: 'Usar Objeto: fazer pintura reconhecível de algo que você viu (CD 10). Fabricação: Foco Druídico, Símbolo Sagrado.' },
    { cat: 'tools', sub: 'Artesão', icon: '🍳', name: 'Utensílios de Cozinheiro', type: 'gear', weight: 4, price: '1 PO', properties: 'Artesão (SAB)', notes: 'Usar Objeto: melhorar sabor dos alimentos (CD 10) ou detectar alimentos estragados/envenenados (CD 15). Fabricação: Rações.' },

    // Kits de Jogos (4)
    { cat: 'tools', sub: 'Jogos', icon: '🃏', name: 'Baralho', type: 'gear', weight: 0, price: '5 PP', properties: 'Kit de Jogos (SAB)', notes: 'Usar Objeto: discernir se alguém está trapaceando (CD 10) ou ganhar o jogo (CD 20).' },
    { cat: 'tools', sub: 'Jogos', icon: '🎴', name: 'Conjunto do Jogo dos Três Dragões', type: 'gear', weight: 0, price: '1 PO', properties: 'Kit de Jogos (SAB)', notes: 'Usar Objeto: discernir se alguém está trapaceando (CD 10) ou ganhar o jogo (CD 20).' },
    { cat: 'tools', sub: 'Jogos', icon: '🎲', name: 'Dados', type: 'gear', weight: 0, price: '1 PP', properties: 'Kit de Jogos (SAB)', notes: 'Usar Objeto: discernir se alguém está trapaceando (CD 10) ou ganhar o jogo (CD 20).' },
    { cat: 'tools', sub: 'Jogos', icon: '♟️', name: 'Xadrez-do-Dragão', type: 'gear', weight: 0, price: '1 PO', properties: 'Kit de Jogos (SAB)', notes: 'Usar Objeto: discernir se alguém está trapaceando (CD 10) ou ganhar o jogo (CD 20).' },

    // Instrumentos Musicais (10)
    { cat: 'tools', sub: 'Instrumentos', icon: '🎸', name: 'Alaúde', type: 'gear', weight: 1, price: '35 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '🪈', name: 'Flauta', type: 'gear', weight: 0.5, price: '2 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '🪈', name: 'Flauta de Pan', type: 'gear', weight: 1, price: '12 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '🎵', name: 'Gaita de Foles', type: 'gear', weight: 3, price: '30 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '🪕', name: 'Lira', type: 'gear', weight: 1, price: '30 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '🎺', name: 'Oboé', type: 'gear', weight: 0.5, price: '2 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '🥁', name: 'Tambor', type: 'gear', weight: 1.5, price: '6 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '📯', name: 'Trombeta', type: 'gear', weight: 1, price: '3 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '🎻', name: 'Violino', type: 'gear', weight: 0.5, price: '30 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },
    { cat: 'tools', sub: 'Instrumentos', icon: '🎶', name: 'Xilofone', type: 'gear', weight: 5, price: '25 PO', properties: 'Instrumento Musical (CAR)', notes: 'Usar Objeto: tocar música conhecida (CD 10) ou improvisar música (CD 15).' },

    // ==================== POÇÕES, ALQUIMIA & CONSUMÍVEIS (13) ====================
    { cat: 'consumables', sub: 'Poções & Saúde', icon: '🧪', name: 'Poção de Cura', type: 'consumable', weight: 0.25, price: '50 PO', useFormula: '2d4 + 2', properties: 'Ação Bônus (5.5e) • Mágico', notes: 'Beba ou administre em criatura a até 1,5 m para restaurar 2d4 + 2 PV.' },
    { cat: 'consumables', sub: 'Poções & Saúde', icon: '💊', name: 'Antitoxina', type: 'consumable', weight: 0, price: '50 PO', properties: 'Ação Bônus (5.5e)', notes: 'Vantagem nas salvaguardas para evitar ou encerrar a condição Envenenado por 1 hora.' },
    { cat: 'consumables', sub: 'Alquimia & Venenos', icon: '☠️', name: 'Veneno Básico', type: 'consumable', weight: 0, price: '100 PO', useFormula: '1d4', properties: 'Ação Bônus • +1d4 Venenoso', notes: 'Reveste uma arma ou até 3 peças de munição. Causar dano Perfurante ou Cortante adiciona 1d4 de dano Venenoso. Dura 1 min ou até causar o dano.' },
    { cat: 'consumables', sub: 'Alquimia & Venenos', icon: '🧪', name: 'Ácido', type: 'consumable', weight: 0.5, price: '25 PO', useFormula: '2d6', properties: 'Substitui ataque (6m) • Salv. DES', notes: 'Criatura ou objeto à vista a até 6 m: salvaguarda de DES (CD 8 + DES + BP) ou sofre 2d6 de dano Ácido.' },
    { cat: 'consumables', sub: 'Alquimia & Venenos', icon: '🔥', name: 'Fogo Alquímico', type: 'consumable', weight: 0.5, price: '50 PO', useFormula: '1d4', properties: 'Substitui ataque (6m) • Salv. DES', notes: 'Criatura ou objeto à vista a até 6 m: salvaguarda de DES (CD 8 + DES + BP) ou sofre 1d4 de dano Ígneo e entra em combustão.' },
    { cat: 'consumables', sub: 'Alquimia & Venenos', icon: '✨', name: 'Água Benta', type: 'consumable', weight: 0.5, price: '25 PO', useFormula: '2d8', properties: 'Substitui ataque (6m) • Radiante', notes: 'Criatura à vista a até 6 m: salvaguarda de DES (CD 8 + DES + BP) ou sofre 2d8 de dano Radiante se for Ínfero ou Morto-vivo.' },
    { cat: 'consumables', sub: 'Alquimia & Venenos', icon: '🛢️', name: 'Óleo', type: 'consumable', weight: 0.5, price: '1 PP', properties: 'Combustível 6h / Substitui ataque (6m)', notes: 'Arremesso (CD 8 + DES + BP): +5 de dano Ígneo se alvo sofrer dano Ígneo em 1 min. Área 1,5×1,5 m (Usar Objeto): aceso queima 2 rodadas (12 s), 5 de dano Ígneo (1×/turno). Queima 6 h em Lâmpada/Lanterna.' },
    { cat: 'consumables', sub: 'Sobrevivência', icon: '🍖', name: 'Rações', type: 'consumable', weight: 1, price: '5 PP', properties: 'Alimento de viagem (1 dia)', notes: 'Biscoito duro, carne seca, frutas secas e nozes.' },
    { cat: 'consumables', sub: 'Sobrevivência', icon: '🔥', name: 'Tocha', type: 'consumable', weight: 0.5, price: '1 PC', properties: 'Luz Plena 6m / Meia-luz +6m', notes: 'Queima por 1 hora; pode ser usada como arma Simples Corpo a Corpo (1 de dano Ígneo).' },
    { cat: 'consumables', sub: 'Sobrevivência', icon: '🕯️', name: 'Vela', type: 'consumable', weight: 0, price: '1 PC', properties: 'Luz Plena 1,5m / Meia-luz +1,5m', notes: 'Queima por 1 hora.' },
    { cat: 'consumables', sub: 'Mágicos', icon: '📜', name: 'Pergaminho Mágico (Truque)', type: 'consumable', weight: 0, price: '30 PO', properties: 'CD 13 • Ataque +5', notes: 'Conjura o truque (se estiver na lista da sua classe) sem componente Material; desintegra após o uso.' },
    { cat: 'consumables', sub: 'Mágicos', icon: '📜', name: 'Pergaminho Mágico (1º Círculo)', type: 'consumable', weight: 0, price: '50 PO', properties: 'CD 13 • Ataque +5', notes: 'Conjura a magia de 1º círculo (se estiver na lista da sua classe) sem componente Material; desintegra após o uso.' },
    { cat: 'consumables', sub: 'Diversos', icon: '🌸', name: 'Perfume', type: 'consumable', weight: 0, price: '5 PO', properties: 'Frasco de 120 ml', notes: 'Por 1 h, Vantagem em Carisma (Persuasão) ao usar a ação Influenciar em Humanoide Indiferente a até 1,5 m.' },

    // ==================== MUNIÇÕES & FOCOS DE CONJURAÇÃO (17) ====================
    { cat: 'ammo_focus', sub: 'Munição', icon: '📍', name: 'Agulhas', type: 'consumable', qty: 50, weight: 0.01, price: '1 PO (50 un.)', properties: 'Munição (Zarabatana) • Algibeira', notes: '50 agulhas pesam 0,5 kg no total (0,01 kg cada).' },
    { cat: 'ammo_focus', sub: 'Munição', icon: '⚪', name: 'Balas, Arma de Fogo', type: 'consumable', qty: 10, weight: 0.1, price: '3 PO (10 un.)', properties: 'Munição (Pistola/Mosquete) • Algibeira', notes: '10 balas pesam 1 kg no total (0,1 kg cada).' },
    { cat: 'ammo_focus', sub: 'Munição', icon: '🪨', name: 'Balas, Funda', type: 'consumable', qty: 20, weight: 0.0375, price: '4 PC (20 un.)', properties: 'Munição (Funda) • Algibeira', notes: '20 balas pesam 750 g no total (0,0375 kg cada).' },
    { cat: 'ammo_focus', sub: 'Munição', icon: '🏹', name: 'Flechas', type: 'consumable', qty: 20, weight: 0.025, price: '1 PO (20 un.)', properties: 'Munição (Arcos) • Aljava', notes: '20 flechas pesam 0,5 kg no total (0,025 kg cada).' },
    { cat: 'ammo_focus', sub: 'Munição', icon: '🏹', name: 'Virotes', type: 'consumable', qty: 20, weight: 0.0375, price: '1 PO (20 un.)', properties: 'Munição (Bestas) • Estojo', notes: '20 virotes pesam 750 g no total (0,0375 kg cada).' },

    { cat: 'ammo_focus', sub: 'Foco de Conjuração', icon: '👝', name: 'Bolsa de Componentes', type: 'gear', weight: 1, price: '25 PO', properties: 'Substitui componentes sem custo', notes: 'À prova d’água; compartimentos com todos os componentes Materiais sem custo.' },
    { cat: 'ammo_focus', sub: 'Foco Arcano', icon: '🪄', name: 'Foco Arcano (Cajado)', type: 'gear', weight: 2, price: '5 PO', properties: 'Também um Bastão (Cajado)', notes: 'Foco de conjuração para Bruxo, Feiticeiro ou Mago.' },
    { cat: 'ammo_focus', sub: 'Foco Arcano', icon: '🪄', name: 'Foco Arcano (Cetro)', type: 'gear', weight: 1, price: '10 PO', properties: 'Foco Arcano', notes: 'Foco de conjuração para Bruxo, Feiticeiro ou Mago.' },
    { cat: 'ammo_focus', sub: 'Foco Arcano', icon: '🔮', name: 'Foco Arcano (Cristal)', type: 'gear', weight: 0.5, price: '10 PO', properties: 'Foco Arcano', notes: 'Foco de conjuração para Bruxo, Feiticeiro ou Mago.' },
    { cat: 'ammo_focus', sub: 'Foco Arcano', icon: '🔮', name: 'Foco Arcano (Orbe)', type: 'gear', weight: 1.5, price: '20 PO', properties: 'Foco Arcano', notes: 'Foco de conjuração para Bruxo, Feiticeiro ou Mago.' },
    { cat: 'ammo_focus', sub: 'Foco Arcano', icon: '🪄', name: 'Foco Arcano (Varinha)', type: 'gear', weight: 0.5, price: '10 PO', properties: 'Foco Arcano', notes: 'Foco de conjuração para Bruxo, Feiticeiro ou Mago.' },
    { cat: 'ammo_focus', sub: 'Foco Druídico', icon: '🌿', name: 'Foco Druídico (Cajado de madeira)', type: 'gear', weight: 2, price: '5 PO', properties: 'Também um Bastão (Cajado)', notes: 'Foco de conjuração para Druida ou Guardião.' },
    { cat: 'ammo_focus', sub: 'Foco Druídico', icon: '🌿', name: 'Foco Druídico (Ramo de visco)', type: 'gear', weight: 0, price: '1 PO', properties: 'Foco Druídico', notes: 'Foco de conjuração para Druida ou Guardião.' },
    { cat: 'ammo_focus', sub: 'Foco Druídico', icon: '🌿', name: 'Foco Druídico (Varinha de teixo)', type: 'gear', weight: 0.5, price: '10 PO', properties: 'Foco Druídico', notes: 'Foco de conjuração para Druida ou Guardião.' },
    { cat: 'ammo_focus', sub: 'Símbolo Sagrado', icon: '✝️', name: 'Símbolo Sagrado (Amuleto)', type: 'gear', weight: 0.5, price: '5 PO', properties: 'Usado ou segurado', notes: 'Foco de conjuração para Clérigo ou Paladino.' },
    { cat: 'ammo_focus', sub: 'Símbolo Sagrado', icon: '✝️', name: 'Símbolo Sagrado (Emblema)', type: 'gear', weight: 0, price: '5 PO', properties: 'Exibido em tecido ou Escudo', notes: 'Foco de conjuração para Clérigo ou Paladino.' },
    { cat: 'ammo_focus', sub: 'Símbolo Sagrado', icon: '✝️', name: 'Símbolo Sagrado (Relicário)', type: 'gear', weight: 1, price: '5 PO', properties: 'Segurado', notes: 'Foco de conjuração para Clérigo ou Paladino.' },

    // ==================== EQUIPAMENTOS DE AVENTURA (57) ====================
    { cat: 'gear', sub: 'Transporte', icon: '👝', name: 'Algibeira', type: 'gear', weight: 0.5, price: '5 PP', notes: 'Comporta até 3 kg em um volume de 6 litros.' },
    { cat: 'gear', sub: 'Transporte', icon: '🏹', name: 'Aljava', type: 'gear', weight: 0.5, price: '1 PO', notes: 'Armazena até 20 Flechas.' },
    { cat: 'gear', sub: 'Transporte', icon: '🛢️', name: 'Barril', type: 'gear', weight: 35, price: '2 PO', notes: 'Armazena até 160 litros de líquido ou 0,16 m³ de produtos secos.' },
    { cat: 'gear', sub: 'Transporte', icon: '📦', name: 'Baú', type: 'gear', weight: 12.5, price: '5 PO', notes: 'Armazena até 0,35 m³ (350 litros) de conteúdo.' },
    { cat: 'gear', sub: 'Transporte', icon: '🧺', name: 'Cesta', type: 'gear', weight: 1, price: '4 PP', notes: 'Armazena até 20 kg dentro de 60 cm³.' },
    { cat: 'gear', sub: 'Transporte', icon: '📜', name: 'Estojo, Mapa ou Pergaminho', type: 'gear', weight: 0.5, price: '1 PO', notes: 'Armazena até 10 folhas de papel ou 5 folhas de pergaminho.' },
    { cat: 'gear', sub: 'Transporte', icon: '🏹', name: 'Estojo, Virote de Besta', type: 'gear', weight: 0.5, price: '1 PO', notes: 'Armazena até 20 Virotes.' },
    { cat: 'gear', sub: 'Transporte', icon: '🎒', name: 'Mochila', type: 'gear', weight: 2.5, price: '2 PO', notes: 'Armazena até 15 kg dentro de 30 cm³. Também pode servir como alforje.' },
    { cat: 'gear', sub: 'Transporte', icon: '🛍️', name: 'Saca', type: 'gear', weight: 0.25, price: '1 PC', notes: 'Armazena até 15 kg em 30 cm³. (Tabela p. 222: 1 PC; texto p. 228: 1 PP.)' },

    { cat: 'gear', sub: 'Iluminação', icon: '🔥', name: 'Caixa para Fogo', type: 'gear', weight: 0.5, price: '5 PP', notes: 'Ação Bônus para acender Lâmpada, Lanterna, Tocha, Vela ou combustível exposto; 1 minuto para outros fogos.' },
    { cat: 'gear', sub: 'Iluminação', icon: '🪔', name: 'Lâmpada', type: 'gear', weight: 0.5, price: '5 PP', notes: 'Usa Óleo (6 h): Luz Plena em raio de 4,5 m e Meia-luz por mais 9 m.' },
    { cat: 'gear', sub: 'Iluminação', icon: '🔦', name: 'Lanterna Coberta', type: 'gear', weight: 1, price: '5 PO', notes: 'Usa Óleo (6 h): Luz Plena em raio de 9 m e Meia-luz por mais 9 m. Ação Bônus baixa/levanta capuz (Meia-luz 1,5 m).' },
    { cat: 'gear', sub: 'Iluminação', icon: '🔦', name: 'Lanterna Foca-facho', type: 'gear', weight: 1, price: '10 PO', notes: 'Usa Óleo (6 h): Luz Plena em Cone de 18 m e Meia-luz por mais 18 m.' },

    { cat: 'gear', sub: 'Exploração & Tática', icon: '🪵', name: 'Aríete Portável', type: 'gear', weight: 16.5, price: '4 PO', notes: '+4 em testes de Força para arrombar portas; ajuda de outro personagem concede Vantagem.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🪤', name: 'Armadilha de Caça', type: 'gear', weight: 12.5, price: '5 PO', notes: 'Usar Objeto. Salvaguarda DES CD 13 ou 1d4 Perfurante e Deslocamento 0 (corrente 1 m). Soltar: ação FOR (Atletismo) CD 13; falha causa 1 Perfurante.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🪝', name: 'Arpéu', type: 'gear', weight: 2, price: '2 PO', notes: 'Usar Objeto: arremessa até 15 m; Destreza (Acrobacia) CD 13 para ancorar.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🦯', name: 'Baliza', type: 'gear', weight: 3.5, price: '5 PC', notes: '3 m de comprimento. Vantagem em Força (Atletismo) para Salto em Altura ou Salto em Distância ao usá-la para se impulsionar.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🔒', name: 'Cadeado', type: 'gear', weight: 0.5, price: '10 PO', notes: 'Vem com chave; abrir sem chave exige Ferramentas de Ladrão e Destreza (Prestidigitação) CD 15.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🪢', name: 'Corda', type: 'gear', weight: 2.5, price: '1 PO', notes: 'Dar nó: DES (Prestidigitação) CD 10. Romper: FOR (Atletismo) CD 20. Escapar: DES (Acrobacia) CD 15. Amarra criatura Contida, Imobilizada ou Incapacitada.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '⛓️', name: 'Corrente', type: 'gear', weight: 5, price: '5 PO', notes: 'Enrolar criatura (Contida/Imobilizada/Incapacitada, 1,5 m): FOR (Atletismo) CD 13. Escapar: DES (Acrobacia) CD 18. Estourar: FOR (Atletismo) CD 20.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🪜', name: 'Escada', type: 'gear', weight: 12.5, price: '1 PP', notes: '3 metros de altura; exige escalar para subir ou descer.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '⚪', name: 'Esferas de Metal', type: 'gear', weight: 1, price: '1 PO', notes: 'Usar Objeto: cobre quadrado de 3×3 m a até 3 m. Salvaguarda DES CD 10 ou Caído. Leva 10 min para recolher.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🔩', name: 'Estacas de Ferro', type: 'gear', weight: 2.5, price: '1 PO', notes: 'Pacote de 10. Usar Objeto com item contundente para cravar em madeira/terra, travar portas ou prender corda/corrente.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '✴️', name: 'Estrepes', type: 'gear', weight: 1, price: '1 PO', notes: 'Usar Objeto: cobre 1,5×1,5 m a até 1,5 m. Salvaguarda DES CD 15 ou 1 Perfurante e Deslocamento 0 até início do próximo turno. 10 min para recolher.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '⛓️', name: 'Grilhões', type: 'gear', weight: 3, price: '2 PO', notes: 'Prender (Pequena/Média Contida/Imobilizada/Incapacitada, 1,5 m): DES (Prestidigitação) CD 13. Escapar: DES (Prestidigitação) CD 20. Estourar: FOR (Atletismo) CD 25. Fechadura: CD 15 (Ladrão).' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🩹', name: 'Kit de Curandeiro', type: 'gear', weight: 1.5, price: '5 PO', notes: '10 usos. Usar Objeto: estabiliza criatura Inconsciente com 0 PV sem teste de Sabedoria (Medicina).' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🧗', name: 'Kit de Escalada', type: 'gear', weight: 6, price: '25 PO', notes: 'Arnês, luvas, pítons e ponteiras. Usar Objeto para ancorar: impede queda/movimento além de 7,5 m da âncora (soltar: Ação Bônus).' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '⛏️', name: 'Pá', type: 'gear', weight: 2.5, price: '2 PO', notes: 'Em 1 hora cava um buraco de 1,5 m de cada lado no solo ou material similar.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🔧', name: 'Pé de Cabra', type: 'gear', weight: 2.5, price: '2 PO', notes: 'Vantagem em testes de Força onde a alavancagem pode ser aplicada.' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '🕸️', name: 'Rede', type: 'gear', weight: 1.5, price: '1 PO', notes: 'Substitui ataque (4,5 m): salvaguarda DES (CD 8 + DES + BP) ou Contido (imune: Enorme+). Escapar: ação FOR (Atletismo) CD 10. CA 10, 5 PV (imune: Contundente, Psíquico, Venenoso).' },
    { cat: 'gear', sub: 'Exploração & Tática', icon: '⚙️', name: 'Roldana e Polias', type: 'gear', weight: 2.5, price: '1 PO', notes: 'Permite içar até 4× o peso que você normalmente pode levantar.' },

    { cat: 'gear', sub: 'Acampamento', icon: '🪣', name: 'Balde', type: 'gear', weight: 1, price: '5 PC', notes: 'Armazena até 0,3 m³ de conteúdo.' },
    { cat: 'gear', sub: 'Acampamento', icon: '💧', name: 'Cantil (cheio)', type: 'gear', weight: 2.5, price: '2 PP', notes: 'Comporta até 2 litros.' },
    { cat: 'gear', sub: 'Acampamento', icon: '🧣', name: 'Cobertor', type: 'gear', weight: 1.5, price: '5 PP', notes: 'Envolto: Vantagem em salvaguardas contra frio extremo.' },
    { cat: 'gear', sub: 'Acampamento', icon: '🧪', name: 'Frasco', type: 'gear', weight: 0, price: '1 PO', notes: 'Armazena até 150 mililitros.' },
    { cat: 'gear', sub: 'Acampamento', icon: '🍾', name: 'Garrafa de Vidro (1 litro)', type: 'gear', weight: 1, price: '2 PO', notes: 'Armazena até 1 litro.' },
    { cat: 'gear', sub: 'Acampamento', icon: '🏺', name: 'Jarro (4 litros)', type: 'gear', weight: 2, price: '2 PC', notes: 'Armazena até 4 litros.' },
    { cat: 'gear', sub: 'Acampamento', icon: '🍶', name: 'Pote', type: 'gear', weight: 0.5, price: '2 PC', notes: 'Armazena até meio litro. (PDF p. 228 troca o nome para "Frasco" na descrição.)' },
    { cat: 'gear', sub: 'Acampamento', icon: '🍲', name: 'Pote de Ferro', type: 'gear', weight: 5, price: '2 PO', notes: 'Comporta até 4 litros.' },
    { cat: 'gear', sub: 'Acampamento', icon: '🛏️', name: 'Saco de Dormir', type: 'gear', weight: 3.5, price: '1 PO', notes: 'Criatura Pequena/Média; sucesso automático em salvaguardas contra frio extremo.' },
    { cat: 'gear', sub: 'Acampamento', icon: '⛺', name: 'Tenda', type: 'gear', weight: 10, price: '2 PO', notes: 'Acomoda até duas criaturas Pequenas ou Médias para dormir.' },

    { cat: 'gear', sub: 'Observação & Escrita', icon: '📯', name: 'Apito Sinalizador', type: 'gear', weight: 0, price: '5 PC', notes: 'Usar Objeto: som ouvido a até 180 metros.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '✒️', name: 'Caneta Tinteiro', type: 'gear', weight: 0, price: '2 PC', notes: 'Usada com Tinta para escrever ou desenhar.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '🧵', name: 'Cordão', type: 'gear', weight: 0, price: '1 PP', notes: '3 metros de comprimento; dar nó como ação Usar Objeto.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '🪞', name: 'Espelho', type: 'gear', weight: 0.25, price: '5 PO', notes: 'Espelho de aço portátil; uso pessoal, espiar cantos e refletir luz.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '📖', name: 'Livro', type: 'gear', weight: 2.5, price: '25 PO', notes: 'Não-ficção especializado: +5 em INT (Arcanismo, História, Natureza ou Religião) ao consultar sobre o tema.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '🔭', name: 'Luneta', type: 'gear', weight: 0.5, price: '1.000 PO', notes: 'Objetos vistos através da Luneta são ampliados até o dobro do tamanho.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '🔍', name: 'Lupa', type: 'gear', weight: 0, price: '100 PO', notes: 'Vantagem para avaliar/inspecionar item detalhado; acender fogueira exige luz solar, lenha e ~5 min.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '🗺️', name: 'Mapa', type: 'gear', weight: 0, price: '1 PO', notes: 'Detalhado: +5 em Sabedoria (Sobrevivência) para encontrar caminho no local representado.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '📄', name: 'Papel', type: 'gear', weight: 0, price: '2 PP', notes: '1 folha comporta cerca de 250 palavras manuscritas.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '📜', name: 'Pergaminho', type: 'gear', weight: 0, price: '1 PP', notes: '1 folha comporta cerca de 250 palavras manuscritas.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '🔔', name: 'Sino', type: 'gear', weight: 0, price: '1 PO', notes: 'Usar Objeto: som ouvido a até 18 metros.' },
    { cat: 'gear', sub: 'Observação & Escrita', icon: '🖋️', name: 'Tinta', type: 'gear', weight: 0, price: '10 PO', notes: 'Garrafa de 30 ml (suficiente para cerca de 500 páginas).' },

    { cat: 'gear', sub: 'Vestuário', icon: '🎭', name: 'Roupas, Fantasia', type: 'gear', weight: 2, price: '5 PO', notes: 'Vantagem em qualquer teste de atributo para se passar pela pessoa ou tipo de pessoa que a Fantasia representa.' },
    { cat: 'gear', sub: 'Vestuário', icon: '🎩', name: 'Roupas, Finas', type: 'gear', weight: 3, price: '15 PO', notes: 'Tecidos caros e detalhes trabalhados; exigidas em alguns eventos e locais.' },
    { cat: 'gear', sub: 'Vestuário', icon: '👕', name: 'Roupas, Viagem', type: 'gear', weight: 2, price: '2 PO', notes: 'Roupas resistentes projetadas para viagens em vários ambientes.' },
    { cat: 'gear', sub: 'Vestuário', icon: '👘', name: 'Túnica', type: 'gear', weight: 2, price: '1 PO', notes: 'Significado vocacional ou cerimonial; alguns locais exigem cores ou símbolos específicos.' },

    // ==================== KITS PRONTOS / PACOTES 5.5e (7) ====================
    { cat: 'packs', sub: 'Kit Completo', icon: '🎭', name: 'Kit de Artista', type: 'gear', weight: 29, price: '40 PO', notes: 'Caixa para Fogo, Cantil, Espelho, 3 Fantasias, Lanterna Foca-facho, Mochila, 8 Óleos, 9 Rações, Saco de Dormir, Sino. (Soma real dos itens: 29,25 kg.)' },
    { cat: 'packs', sub: 'Kit Completo', icon: '🎒', name: 'Kit de Assaltante', type: 'gear', weight: 21, price: '16 PO', notes: 'Caixa para Fogo, Cantil, Corda, Esferas de Metal, Lanterna Coberta, Mochila, 7 Óleos, Pé de Cabra, 5 Rações, Sino, 10 Velas.' },
    { cat: 'packs', sub: 'Kit Completo', icon: '🧭', name: 'Kit de Aventureiro', type: 'gear', weight: 27.5, price: '10 PO', notes: 'Caixa para Fogo, Cantil, Corda, Mochila, 2 Óleos, 10 Rações, Saco de Dormir, 10 Tochas.' },
    { cat: 'packs', sub: 'Kit Completo', icon: '📜', name: 'Kit de Diplomata', type: 'gear', weight: 19.5, price: '39 PO', notes: 'Baú, Caixa para Fogo, 5 Canetas Tinteiro, 2 Estojos de Mapa ou Pergaminho, Lâmpada, 4 Óleos, Perfume, 5 Papéis, 5 Pergaminhos, Roupas Finas, Tinta.' },
    { cat: 'packs', sub: 'Kit Completo', icon: '📚', name: 'Kit de Erudito', type: 'gear', weight: 11, price: '40 PO', notes: 'Caixa para Fogo, Caneta Tinteiro, Lâmpada, Livro, Mochila, 10 Óleos, 10 Pergaminhos, Tinta.' },
    { cat: 'packs', sub: 'Kit Completo', icon: '🔦', name: 'Kit de Explorador de Masmorras', type: 'gear', weight: 27.5, price: '12 PO', notes: 'Caixa para Fogo, Cantil, Corda, Estrepes, Mochila, 2 Óleos, Pé de Cabra, 10 Rações, 10 Tochas.' },
    { cat: 'packs', sub: 'Kit Completo', icon: '✝️', name: 'Kit de Sacerdote', type: 'gear', weight: 14.5, price: '33 PO', notes: 'Água Benta, Caixa para Fogo, Cobertor, Lâmpada, Mochila, 7 Rações, Túnica.' },

    // ==================== MONTARIAS, ARREIOS & VEÍCULOS (25) ====================
    // Montarias e Outros Animais (8) — weight: 0 para não somar na carga pessoal
    { cat: 'mounts', sub: 'Animais', icon: '🐪', name: 'Camelo', type: 'gear', weight: 0, price: '50 PO', properties: 'Cap. de carga: 225 kg', notes: 'Puxando veículo, move até 5× a carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Animais', icon: '🐎', name: 'Cavalo de Carga', type: 'gear', weight: 0, price: '50 PO', properties: 'Cap. de carga: 270 kg', notes: 'Puxando veículo, move até 5× a carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Animais', icon: '🐎', name: 'Cavalo de Guerra', type: 'gear', weight: 0, price: '400 PO', properties: 'Cap. de carga: 270 kg', notes: 'Puxando veículo, move até 5× a carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Animais', icon: '🐎', name: 'Cavalo de Montaria', type: 'gear', weight: 0, price: '75 PO', properties: 'Cap. de carga: 240 kg', notes: 'Puxando veículo, move até 5× a carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Animais', icon: '🐘', name: 'Elefante', type: 'gear', weight: 0, price: '200 PO', properties: 'Cap. de carga: 660 kg', notes: 'Puxando veículo, move até 5× a carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Animais', icon: '🐕', name: 'Mastim', type: 'gear', weight: 0, price: '25 PO', properties: 'Cap. de carga: 93 kg', notes: 'Puxando veículo, move até 5× a carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Animais', icon: '🫏', name: 'Mula', type: 'gear', weight: 0, price: '8 PO', properties: 'Cap. de carga: 210 kg', notes: 'Puxando veículo, move até 5× a carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Animais', icon: '🐎', name: 'Pônei', type: 'gear', weight: 0, price: '30 PO', properties: 'Cap. de carga: 112 kg', notes: 'Puxando veículo, move até 5× a carga básica (incluindo o peso do veículo).' },

    // Arreios, Apetrechos e Veículos de Tração (10)
    { cat: 'mounts', sub: 'Suprimento', icon: '🌾', name: 'Alimentação por dia', type: 'consumable', weight: 5, price: '5 PC', notes: 'Alimento diário para montaria ou animal de carga.' },
    { cat: 'mounts', sub: 'Suprimento', icon: '🏚️', name: 'Estábulo por dia', type: 'consumable', weight: 0, price: '5 PP', notes: 'Estadia diária para montaria.' },
    { cat: 'mounts', sub: 'Arreios', icon: '🐎', name: 'Sela Exótica', type: 'gear', weight: 20, price: '60 PO', notes: 'Inclui bridão, freio e rédea. Necessária para montar criatura aquática ou voadora.' },
    { cat: 'mounts', sub: 'Arreios', icon: '🐎', name: 'Sela Militar', type: 'gear', weight: 15, price: '20 PO', notes: 'Inclui bridão, freio e rédea. Vantagem em testes de atributo para permanecer montado.' },
    { cat: 'mounts', sub: 'Arreios', icon: '🐎', name: 'Sela de Viagem', type: 'gear', weight: 12.5, price: '10 PO', notes: 'Inclui bridão, freio e rédea.' },
    { cat: 'mounts', sub: 'Tração', icon: '🛒', name: 'Biga', type: 'gear', weight: 50, price: '250 PO', properties: 'Veículo de tração', notes: 'Animal puxando move até 5× sua carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Tração', icon: '🛒', name: 'Carroça', type: 'gear', weight: 100, price: '15 PO', properties: 'Veículo de tração', notes: 'Animal puxando move até 5× sua carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Tração', icon: '🛒', name: 'Carruagem', type: 'gear', weight: 300, price: '100 PO', properties: 'Veículo de tração', notes: 'Animal puxando move até 5× sua carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Tração', icon: '🛷', name: 'Trenó', type: 'gear', weight: 150, price: '20 PO', properties: 'Veículo de tração', notes: 'Animal puxando move até 5× sua carga básica (incluindo o peso do veículo).' },
    { cat: 'mounts', sub: 'Tração', icon: '🛒', name: 'Vagão', type: 'gear', weight: 200, price: '35 PO', properties: 'Veículo de tração', notes: 'Animal puxando move até 5× sua carga básica (incluindo o peso do veículo).' },

    // Veículos Aéreos e Aquáticos (7) — apenas Barco a Remo tem peso carregável (45 kg)
    { cat: 'mounts', sub: 'Veículos', icon: '🎈', name: 'Aeronau', type: 'gear', weight: 0, price: '40.000 PO', properties: '13 km/h • CA 13 • PV 300', notes: 'Tripulação: 10 • Passageiros: 20 • Carga: 1 t • Sem limiar de dano. Reparo: 20 PO e 1 dia por PV (metade em estaleiro).' },
    { cat: 'mounts', sub: 'Veículos', icon: '🚣', name: 'Barco a Remo', type: 'gear', weight: 45, price: '50 PO', properties: '2,4 km/h • CA 11 • PV 50', notes: 'Tripulação: 1 • Passageiros: 3 • Pode ser carregado (45 kg). Reparo: 20 PO e 1 dia por PV (metade em estaleiro).' },
    { cat: 'mounts', sub: 'Veículos', icon: '⛵', name: 'Barco de Quilha', type: 'gear', weight: 0, price: '3.000 PO', properties: '1,6 km/h • CA 15 • PV 100 • Limiar 10', notes: 'Tripulação: 1 • Passageiros: 6 • Carga: 0,5 t. Reparo: 20 PO e 1 dia por PV (metade em estaleiro).' },
    { cat: 'mounts', sub: 'Veículos', icon: '🚢', name: 'Dracar', type: 'gear', weight: 0, price: '10.000 PO', properties: '4,8 km/h • CA 15 • PV 300 • Limiar 15', notes: 'Tripulação: 40 • Passageiros: 150 • Carga: 10 t. Reparo: 20 PO e 1 dia por PV (metade em estaleiro).' },
    { cat: 'mounts', sub: 'Veículos', icon: '🚢', name: 'Galera', type: 'gear', weight: 0, price: '30.000 PO', properties: '6,5 km/h • CA 15 • PV 500 • Limiar 20', notes: 'Tripulação: 80 • Carga: 150 t. Reparo: 20 PO e 1 dia por PV (metade em estaleiro).' },
    { cat: 'mounts', sub: 'Veículos', icon: '🚢', name: 'Navio de Guerra', type: 'gear', weight: 0, price: '25.000 PO', properties: '4 km/h • CA 15 • PV 500 • Limiar 20', notes: 'Tripulação: 60 • Passageiros: 60 • Carga: 200 t. Reparo: 20 PO e 1 dia por PV (metade em estaleiro).' },
    { cat: 'mounts', sub: 'Veículos', icon: '⛵', name: 'Veleiro', type: 'gear', weight: 0, price: '10.000 PO', properties: '3,2 km/h • CA 15 • PV 300 • Limiar 15', notes: 'Tripulação: 20 • Passageiros: 20 • Carga: 100 t. Reparo: 20 PO e 1 dia por PV (metade em estaleiro).' }
  ];

  function getItemIcon(item) {
    if (item?.icon) return item.icon;
    const n = String(item?.name || '').toLowerCase();
    if (/adaga|faca|punhal/.test(n)) return '🗡️';
    if (/espada|cimitarra|rapieira/.test(n)) return '⚔️';
    if (/arco|besta|flecha|virote|aljava/.test(n)) return '🏹';
    if (/machad|alabarda/.test(n)) return '🪓';
    if (/martel|maça|malho/.test(n)) return '🔨';
    if (/lança|tridente|azagaia|glaive/.test(n)) return '🔱';
    if (/pistola|mosquete/.test(n)) return '🔫';
    if (/escudo/.test(n)) return '🔰';
    if (/manto|capa|couro|roupa|túnica/.test(n)) return '🧥';
    if (/armadura|couraça|cota|placas|loriga|gibão/.test(n)) return '🛡️';
    if (/anel|aliança/.test(n)) return '💍';
    if (/amuleto|colar|símbolo/.test(n)) return '✝️';
    if (/poção|elixir|frasco|ácido/.test(n)) return '🧪';
    if (/veneno|sangue|toxina/.test(n)) return '☠️';
    if (/antitoxina|antídoto|remédio|curativo|curandeiro/.test(n)) return '💊';
    if (/bomba|fumaça/.test(n)) return '💨';
    if (/fogo|tocha|lanterna|vela/.test(n)) return '🔥';
    if (/incenso|erva|planta/.test(n)) return '🌿';
    if (/âmbar|gema|rubi|diamante|ouro|joia/.test(n)) return '💎';
    if (/chave|cadeado|fechadura|ladrão/.test(n)) return '🔑';
    if (/corda|arpéu/.test(n)) return '🪢';
    if (/livro|grimório|diário/.test(n)) return '📖';
    if (/pergaminho|mapa|carta/.test(n)) return '📜';
    if (/ferramenta|kit|suprimento/.test(n)) return '🧰';
    if (/camelo/.test(n)) return '🐪';
    if (/elefante/.test(n)) return '🐘';
    if (/mastim/.test(n)) return '🐕';
    if (/mula/.test(n)) return '🫏';
    if (/aeronau/.test(n)) return '🎈';
    if (/barco a remo/.test(n)) return '🚣';
    if (/barco de quilha|veleiro/.test(n)) return '⛵';
    if (/dracar|galera|navio/.test(n)) return '🚢';
    if (/biga|carroça|carruagem|vagão/.test(n)) return '🛒';
    if (/trenó/.test(n)) return '🛷';
    if (/cavalo|pônei|sela|montaria/.test(n)) return '🐎';
    if (/ração|rações|comida|pão/.test(n)) return '🍖';
    if (/mochila|algibeira|saca|baú/.test(n)) return '🎒';

    if (item?.type === 'weapon') return '⚔️';
    if (item?.type === 'armor') return '🛡️';
    if (item?.type === 'shield') return '🔰';
    if (item?.type === 'consumable') return '🧪';
    return '🎒';
  }

  return {
    CATEGORIES,
    QUICK_EMOJIS,
    ITEMS,
    getItemIcon
  };
})();
