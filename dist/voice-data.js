'use strict';
const DIALOGUES = {
  "vovo_intro_01": {
    "file": "AVO_001.mp3",
    "text": "Vem cá, meu amor. Está vendo esta casa? Cada cantinho guarda um pedacinho da nossa história."
  },
  "vovo_intro_02": {
    "file": "AVO_002.mp3",
    "text": "Neste jardim, plantamos flores, contamos segredos e rimos até o sol se pôr."
  },
  "vovo_intro_03": {
    "file": "AVO_003.mp3",
    "text": "Até o velho relógio e a minha xícara têm lembranças que ninguém mais conhece. As coisas simples também guardam amor."
  },
  "vovo_intro_04": {
    "file": "AVO_004.mp3",
    "text": "Um dia, quando você crescer, talvez a casa precise de cuidado. Não precisa ficar perfeita; basta carinho e paciência."
  },
  "vovo_intro_05": {
    "file": "AVO_005.mp3",
    "text": "Promete que, quando você voltar, vai abrir as janelas, deixar o sol entrar e lembrar de mim com um sorriso?"
  },
  "vovo_memoria_banco": {
    "file": "AVO_006.mp3",
    "text": "Eu me sentava neste banco depois de regar as plantas. Os sabiás vinham reclamar se eu esquecesse as migalhas."
  },
  "vovo_memoria_regador": {
    "file": "AVO_007.mp3",
    "text": "Eu conversava com as samambaias durante a rega. Tenho certeza de que uma delas me ouvia, porque cresceu até a janela."
  },
  "vovo_memoria_bicicleta": {
    "file": "AVO_008.mp3",
    "text": "Eu pedalava até a padaria com uma cesta cheia de flores. Voltava com pão quente e metade das flores, porque o resto virava presente."
  },
  "vovo_memoria_varal": {
    "file": "AVO_009.mp3",
    "text": "Eu adorava o cheirinho das roupas secando ao sol. Os lençóis dançavam no vento como bandeiras de festa."
  },
  "vovo_memoria_vaso": {
    "file": "AVO_010.mp3",
    "text": "Eu plantei neste vaso as primeiras margaridas da primavera. Cada flor era uma pequena desculpa para sorrir."
  },
  "vovo_memoria_relogio": {
    "file": "AVO_011.mp3",
    "text": "Eu deixava este relógio cinco minutos atrasado de propósito. Assim sempre sobrava um tempinho para o bolo crescer no forno."
  },
  "vovo_memoria_cadeira": {
    "file": "AVO_012.mp3",
    "text": "Eu sentava aqui para descascar maçãs e ouvir as novidades da rua. Quem chegava ganhava uma fatia, mesmo que dissesse que estava de dieta."
  },
  "vovo_memoria_bule": {
    "file": "AVO_013.mp3",
    "text": "Eu fazia chá de erva-doce sempre que a chuva batia na janela. O bule assobiava baixinho, como se também tivesse histórias para contar."
  },
  "vovo_memoria_radio": {
    "file": "AVO_014.mp3",
    "text": "Eu ligava o rádio aos domingos enquanto abria as cortinas. Às vezes dançava sozinha até a vassoura virar meu par."
  },
  "vovo_memoria_portaretrato": {
    "file": "AVO_015.mp3",
    "text": "Eu guardei a foto do nosso piquenique neste quadro. A gente saiu tremido porque estava rindo demais."
  },
  "vovo_memoria_panela": {
    "file": "AVO_016.mp3",
    "text": "Eu nunca media o feijão com colher, só com o coração. Ainda assim, sempre dava para mais um prato."
  },
  "vovo_memoria_xicara": {
    "file": "AVO_017.mp3",
    "text": "Eu reservava esta xícara para as visitas especiais. No fim, descobri que toda visita era especial."
  },
  "vovo_memoria_fogao": {
    "file": "AVO_018.mp3",
    "text": "Eu assava pão antes de o bairro acordar. Era só abrir a janela que os vizinhos já sabiam que o café estava pronto."
  },
  "vovo_memoria_geladeira": {
    "file": "AVO_019.mp3",
    "text": "Eu colava recadinhos na porta da geladeira para não esquecer das compras. Quase todos terminavam com um desenho de coração."
  },
  "vovo_memoria_batedeira": {
    "file": "AVO_020.mp3",
    "text": "Eu usava esta batedeira em todos os aniversários. O melhor presente era ver alguém raspar a tigela escondido."
  },
  "vovo_memoria_espelho_social": {
    "file": "AVO_021.mp3",
    "text": "Eu sempre conferia o sorriso antes de abrir a porta. Até um espelho antigo merece um bom dia."
  },
  "vovo_memoria_pia_social": {
    "file": "AVO_022.mp3",
    "text": "Eu guardava um sabonete novo para cada visita. Dizia que os pequenos cuidados fazem a casa acolhedora."
  },
  "vovo_memoria_saboneteira": {
    "file": "AVO_023.mp3",
    "text": "Eu comprava sabonetes de lavanda na feira. O perfume ficava nas toalhas por dias."
  },
  "vovo_memoria_cesto_social": {
    "file": "AVO_024.mp3",
    "text": "Eu fazia questão de dobrar as toalhas bem juntinhas. Assim sempre sobrava espaço para as visitas."
  },
  "vovo_memoria_vaso_social": {
    "file": "AVO_025.mp3",
    "text": "Eu punha flores até nos cantinhos mais esquecidos. Uma florzinha muda o dia inteiro."
  },
  "vovo_memoria_colcha": {
    "file": "AVO_026.mp3",
    "text": "Eu costurei esta colcha com sobras de vestidos e camisas. Cada retalho tem um domingo escondido dentro dele."
  },
  "vovo_memoria_abajur": {
    "file": "AVO_027.mp3",
    "text": "Eu deixava este abajur aceso quando esperava alguém chegar tarde. Uma luzinha na janela sempre diz: você está em casa."
  },
  "vovo_memoria_espelho": {
    "file": "AVO_028.mp3",
    "text": "Eu conferia meu cabelo neste espelho antes de ir à feira. Depois fazia uma careta para espantar o mau humor."
  },
  "vovo_memoria_boneca": {
    "file": "AVO_029.mp3",
    "text": "Eu remendei esta boneca tantas vezes que ela ganhou um vestido novo. Achei que todo brinquedo merecia uma segunda infância."
  },
  "vovo_memoria_disqueteira": {
    "file": "AVO_030.mp3",
    "text": "Eu guardei estes disquetes sem saber direito o que faziam. Diziam que cabiam histórias lá dentro, e achei isso maravilhoso."
  },
  "vovo_memoria_banheira": {
    "file": "AVO_031.mp3",
    "text": "Eu enchia a banheira depois de cuidar do jardim. O cheiro de lavanda era o meu descanso de domingo."
  },
  "vovo_memoria_frasco": {
    "file": "AVO_032.mp3",
    "text": "Eu guardava só uma gotinha do meu perfume favorito. Certos cheiros nascem para virar lembrança."
  },
  "vovo_memoria_toalheiro": {
    "file": "AVO_033.mp3",
    "text": "Eu bordava iniciais nas toalhas quando sobrava um tempinho. Ninguém saía daqui sem uma toalha fofinha."
  },
  "vovo_memoria_armario_suite": {
    "file": "AVO_034.mp3",
    "text": "Eu guardava curativos e fitinhas neste armário. Para cada joelho ralado, também tinha um abraço."
  },
  "vovo_memoria_sapatinho": {
    "file": "AVO_035.mp3",
    "text": "Eu usava estas pantufas nas manhãs frias. Diziam que eu fazia barulho de ratinho no corredor."
  },
  "vovo_memoria_boia": {
    "file": "AVO_036.mp3",
    "text": "Eu deixava a boia pronta antes de as crianças chegarem. O verão começava quando a primeira risada pulava na piscina."
  },
  "vovo_memoria_churrasqueira": {
    "file": "AVO_037.mp3",
    "text": "Eu chamava todo mundo para almoçar aos domingos. Nunca faltava alguém querendo provar o tempero antes da hora."
  },
  "vovo_memoria_jarra": {
    "file": "AVO_038.mp3",
    "text": "Eu espremia limões do quintal e colocava muito gelo. A jarra esvaziava antes mesmo de a comida ficar pronta."
  },
  "vovo_memoria_cadeira_piscina": {
    "file": "AVO_039.mp3",
    "text": "Eu tirava uma soneca nesta cadeira depois do almoço. Os pássaros ficavam encarregados de contar as horas."
  },
  "vovo_memoria_lanterna": {
    "file": "AVO_040.mp3",
    "text": "Eu acendia esta lanterna quando o sol ia embora. As conversas continuavam à luzinha da varanda."
  },
  "vovo_memoria_bau": {
    "file": "AVO_041.mp3",
    "text": "Eu escondia fitas, cartões e receitas neste baú. Chamava de cofre porque guardava coisas que dinheiro não compra."
  },
  "vovo_memoria_violino": {
    "file": "AVO_042.mp3",
    "text": "Eu tentei aprender violino aos cinquenta anos. Os gatos fugiam, mas eu ria e tentava de novo no dia seguinte."
  },
  "vovo_memoria_album": {
    "file": "AVO_043.mp3",
    "text": "Eu organizava as fotos em dias de chuva. Deixei algumas páginas vazias, porque sabia que ainda havia muito a viver."
  },
  "vovo_memoria_relogio_cuco": {
    "file": "AVO_044.mp3",
    "text": "Eu imitava o cuco para fazer as crianças rirem. Uma vez ele não cantou e eu cantei por nós dois."
  },
  "vovo_memoria_cartas": {
    "file": "AVO_045.mp3",
    "text": "Eu escrevi estas cartas para que você sempre tenha um pedacinho de casa com você. Que nunca te falte café quente, coragem e alguém para dividir a última fatia de bolo."
  },
  "vovo_secreto_sala": {
    "file": "AVO_046.mp3",
    "text": "Eu guardava uma receita de bolo sem farinha atrás da estante. O ingrediente secreto era uma pitada de paciência."
  },
  "vovo_secreto_cozinha": {
    "file": "AVO_047.mp3",
    "text": "Eu anotava os nomes de todos que vinham tomar café. A cozinha era pequena, mas a mesa sempre crescia."
  },
  "vovo_secreto_jardim": {
    "file": "AVO_048.mp3",
    "text": "Eu plantei sementes de presente para quem passava por aqui. As melhores lembranças também criam raízes."
  },
  "vovo_secreto_quarto": {
    "file": "AVO_049.mp3",
    "text": "Eu deixava um bilhetinho de boa noite debaixo do travesseiro. Mesmo quando você já sabia ler sozinho."
  },
  "vovo_secreto_sotao": {
    "file": "AVO_050.mp3",
    "text": "Eu deixei a chave do baú dentro do coração desta casa. Não foi por acaso que você a encontrou."
  },
  "vovo_secreto_banheiro_social": {
    "file": "AVO_051.mp3",
    "text": "Eu guardava sabonetes embrulhados para as visitas. O papel tinha sempre um laço."
  },
  "vovo_secreto_banheiro_suite": {
    "file": "AVO_052.mp3",
    "text": "Eu cantava baixinho enquanto arrumava as toalhas. Ninguém sabia o quanto eu gostava daquela música."
  },
  "vovo_secreto_piscina_gourmet": {
    "file": "AVO_053.mp3",
    "text": "Eu juntava os amigos para almoçar na varanda. O melhor tempero era a companhia."
  },
  "vovo_final": {
    "file": "AVO_054.mp3",
    "text": "Que nunca te falte um lugar onde você possa ser você mesmo. Obrigado por deixar tudo em ordem. Sempre amarei você."
  },
  "menino_intro_01": {
    "file": "MENINO_01.mp3",
    "text": "Prometo, vovó!"
  },
  "menina_intro_01": {
    "file": "MENINA_01.mp3",
    "text": "Prometo, vovó!"
  },
  "antonio_saudacao": {
    "file": "ANTONIO_001.mp3",
    "text": "A sua avó sempre guardava um pedacinho de bolo pra mim. Vamos deixar a sala um brinco?"
  },
  "antonio_ajuda": {
    "file": "ANTONIO_002.mp3",
    "text": "Hoje trouxe uma pequena ajuda para as suas restaurações. Aceita?"
  },
  "antonio_pedido_mosaico": {
    "file": "ANTONIO_003.mp3",
    "text": "Preciso de uma mão para montar um mosaico. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "antonio_pedido_limpeza": {
    "file": "ANTONIO_004.mp3",
    "text": "Preciso de uma mão para limpar uma peça esquecida. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "antonio_pedido_conserto": {
    "file": "ANTONIO_005.mp3",
    "text": "Preciso de uma mão para ajustar os parafusos de um móvel. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "antonio_obrigado": {
    "file": "ANTONIO_006.mp3",
    "text": "Obrigado pelo carinho de hoje!"
  },
  "antonio_visita": {
    "file": "ANTONIO_007.mp3",
    "text": "Passei só para saber como você está. Boa sorte com a casa!"
  },
  "marta_saudacao": {
    "file": "MARTA_001.mp3",
    "text": "Essa cozinha tem cheiro de café passado. Ainda bem que você veio cuidar dela."
  },
  "marta_ajuda": {
    "file": "MARTA_002.mp3",
    "text": "Hoje trouxe uma pequena ajuda para as suas restaurações. Aceita?"
  },
  "marta_pedido_mosaico": {
    "file": "MARTA_003.mp3",
    "text": "Preciso de uma mão para montar um mosaico. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "marta_pedido_limpeza": {
    "file": "MARTA_004.mp3",
    "text": "Preciso de uma mão para limpar uma peça esquecida. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "marta_pedido_conserto": {
    "file": "MARTA_005.mp3",
    "text": "Preciso de uma mão para ajustar os parafusos de um móvel. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "marta_obrigado": {
    "file": "MARTA_006.mp3",
    "text": "Obrigada pelo carinho de hoje!"
  },
  "marta_visita": {
    "file": "MARTA_007.mp3",
    "text": "Passei só para saber como você está. Boa sorte com a casa!"
  },
  "marta_saudacao_suite": {
    "file": "MARTA_008.mp3",
    "text": "Aqui tinha sempre sabonete de lavanda e toalhas dobradas."
  },
  "teo_saudacao": {
    "file": "TEO_001.mp3",
    "text": "As plantas da sua avó eram as mais bonitas da rua. Vou te dar uma mão!"
  },
  "teo_ajuda": {
    "file": "TEO_002.mp3",
    "text": "Hoje trouxe uma pequena ajuda para as suas restaurações. Aceita?"
  },
  "teo_pedido_mosaico": {
    "file": "TEO_003.mp3",
    "text": "Preciso de uma mão para montar um mosaico. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "teo_pedido_limpeza": {
    "file": "TEO_004.mp3",
    "text": "Preciso de uma mão para limpar uma peça esquecida. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "teo_pedido_conserto": {
    "file": "TEO_005.mp3",
    "text": "Preciso de uma mão para ajustar os parafusos de um móvel. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "teo_obrigado": {
    "file": "TEO_006.mp3",
    "text": "Obrigado pelo carinho de hoje!"
  },
  "teo_visita": {
    "file": "TEO_007.mp3",
    "text": "Passei só para saber como você está. Boa sorte com a casa!"
  },
  "teo_saudacao_piscina": {
    "file": "TEO_008.mp3",
    "text": "A vovó adorava reunir todo mundo para almoçar no jardim."
  },
  "carlos_saudacao": {
    "file": "CARLOS_001.mp3",
    "text": "Ela sempre dizia que uma luzinha acesa espanta qualquer noite comprida."
  },
  "carlos_ajuda": {
    "file": "CARLOS_002.mp3",
    "text": "Hoje trouxe uma pequena ajuda para as suas restaurações. Aceita?"
  },
  "carlos_pedido_mosaico": {
    "file": "CARLOS_003.mp3",
    "text": "Preciso de uma mão para montar um mosaico. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "carlos_pedido_limpeza": {
    "file": "CARLOS_004.mp3",
    "text": "Preciso de uma mão para limpar uma peça esquecida. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "carlos_pedido_conserto": {
    "file": "CARLOS_005.mp3",
    "text": "Preciso de uma mão para ajustar os parafusos de um móvel. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "carlos_visita": {
    "file": "CARLOS_006.mp3",
    "text": "Passei só para saber como você está. Boa sorte com a casa!"
  },
  "carlos_saudacao_banheiro": {
    "file": "CARLOS_007.mp3",
    "text": "A vovó gostava de deixar tudo arrumado para as visitas."
  },
  "carlos_obrigado": {
    "file": null,
    "text": "Obrigado pelo carinho de hoje!"
  },
  "ze_saudacao": {
    "file": "ZE_001.mp3",
    "text": "Aqui em cima estão os tesouros de uma vida. Vamos cuidar de cada um com carinho."
  },
  "ze_ajuda": {
    "file": "ZE_002.mp3",
    "text": "Hoje trouxe uma pequena ajuda para as suas restaurações. Aceita?"
  },
  "ze_pedido_mosaico": {
    "file": "ZE_003.mp3",
    "text": "Preciso de uma mão para montar um mosaico. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "ze_pedido_limpeza": {
    "file": "ZE_004.mp3",
    "text": "Preciso de uma mão para limpar uma peça esquecida. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "ze_pedido_conserto": {
    "file": "ZE_005.mp3",
    "text": "Preciso de uma mão para ajustar os parafusos de um móvel. Se conseguir, eu te dou quatro estrelas pelo favor."
  },
  "ze_obrigado": {
    "file": "ZE_006.mp3",
    "text": "Obrigado pelo carinho de hoje!"
  },
  "ze_visita": {
    "file": "ZE_007.mp3",
    "text": "Passei só para saber como você está. Boa sorte com a casa!"
  }
};
