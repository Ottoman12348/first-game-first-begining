'use strict';
/* ---------- çok dilli arayüz ----------
   Anahtar, oyundaki Türkçe metnin kendisidir; Türkçe tablo bu yüzden ayrıca yazılmaz.
   Her satır: [Türkçe, English, Deutsch, Español, Français, Português].
   - Sayılar {0}, {1} ile yazılır: 'Hafta {0}' satırı 'Hafta 5' metnini de çevirir.
   - Büyük/küçük harf önemsizdir: 'Sezon özeti' satırı 'SEZON ÖZETİ' yazısını da çevirir.
   - '·', '/', '→', '›' ve iki boşlukla ayrılmış parçalar ayrı ayrı aranır.
   Ekrana yazılan her metin (sayfa yazıları, title ve aria-label, maç içi yazılar, toast, confirm)
   bu tablodan otomatik çevrilir. Kod içindeki metinler Türkçe kalır; yeni bir metin eklerken
   buraya bir satır eklemek yeterlidir. Ad içeren cümlelerde tr('{0} satılsın mı?', ad) kullan.
   Oyuncu ve kulüp adları tabloda olmadığı için çevrilmez. */
const LANGS = [
  ['tr', 'Türkçe'],
  ['en', 'English'],
  ['de', 'Deutsch'],
  ['es', 'Español'],
  ['fr', 'Français'],
  ['pt', 'Português'],
];
const I18N_ROWS = [
  // Genel ve menü
  ["Oyun hazırlanıyor", "Getting the game ready", "Spiel wird vorbereitet", "Preparando el juego", "Préparation du jeu", "Preparando o jogo"],
  ["Saha hazır", "Pitch ready", "Platz bereit", "Campo listo", "Terrain prêt", "Campo pronto"],
  ["Sesi kapat", "Mute", "Ton aus", "Silenciar", "Couper le son", "Silenciar"],
  ["Sesi aç", "Unmute", "Ton an", "Activar sonido", "Activer le son", "Ativar som"],
  ["Ayarlar", "Settings", "Einstellungen", "Ajustes", "Paramètres", "Configurações"],
  ["Oyun modları", "Game modes", "Spielmodi", "Modos de juego", "Modes de jeu", "Modos de jogo"],
  ["Santra", "Kick-off", "Anstoß", "Saque inicial", "Coup d’envoi", "Pontapé inicial"],
  ["Oyuncu kariyeri", "Player career", "Spielerkarriere", "Carrera de jugador", "Carrière joueur", "Carreira de jogador"],
  ["Takım kariyeri", "Team career", "Teamkarriere", "Carrera de equipo", "Carrière équipe", "Carreira de equipe"],
  ["Antrenman", "Training", "Training", "Entrenamiento", "Entraînement", "Treino"],
  ["Hareketler", "Moves", "Moves", "Movimientos", "Gestes", "Movimentos"],
  ["Hareket Okulu", "Moves School", "Bewegungsschule", "Escuela de movimientos", "École des gestes", "Escola de movimentos"],
  ["Ana menü", "Main menu", "Hauptmenü", "Menú principal", "Menu principal", "Menu principal"],
  ["Tekrar", "Retry", "Nochmal", "Repetir", "Recommencer", "Repetir"],
  ["Dersler", "Lessons", "Lektionen", "Lecciones", "Leçons", "Lições"],
  ["Geri dön", "Back", "Zurück", "Volver", "Retour", "Voltar"],
  ["Oyun", "Game", "Spiel", "Juego", "Jeu", "Jogo"],
  ["Görüntü", "Display", "Anzeige", "Pantalla", "Affichage", "Imagem"],
  ["Ses", "Sound", "Ton", "Sonido", "Son", "Som"],
  ["Tuşlar", "Controls", "Steuerung", "Controles", "Commandes", "Controles"],
  ["Dil", "Language", "Sprache", "Idioma", "Langue", "Idioma"],
  ["Antrenmanda tuş ipuçları", "Key hints in training", "Tastenhinweise im Training", "Ayuda de teclas en el entrenamiento", "Aide des touches à l’entraînement", "Dicas de teclas no treino"],
  ["Ana menü efektleri", "Main menu effects", "Hauptmenü-Effekte", "Efectos del menú principal", "Effets du menu principal", "Efeitos do menu principal"],
  ["Kariyer kayıtları", "Career saves", "Karriere-Spielstände", "Partidas de carrera", "Sauvegardes de carrière", "Saves da carreira"],
  ["Kayıt", "Save", "Spielstand", "Partida", "Sauvegarde", "Save"],
  ["Yuva {0}", "Slot {0}", "Platz {0}", "Ranura {0}", "Emplacement {0}", "Espaço {0}"],
  ["Yedek türü", "Backup type", "Sicherungstyp", "Tipo de copia", "Type de sauvegarde", "Tipo de backup"],
  ["Oyuncu", "Player", "Spieler", "Jugador", "Joueur", "Jogador"],
  ["Takım", "Team", "Team", "Equipo", "Équipe", "Equipe"],
  ["Önceki kayda dön", "Restore previous save", "Vorherigen Stand laden", "Volver a la partida anterior", "Revenir à la sauvegarde précédente", "Voltar ao save anterior"],
  ["Grafik kalitesi", "Graphics quality", "Grafikqualität", "Calidad gráfica", "Qualité graphique", "Qualidade gráfica"],
  ["Otomatik", "Auto", "Automatisch", "Automática", "Auto", "Automática"],
  ["Yüksek", "High", "Hoch", "Alta", "Élevée", "Alta"],
  ["Performans", "Performance", "Leistung", "Rendimiento", "Performance", "Desempenho"],
  ["Ayrıntı ve çözünürlük maçın akıcılığına göre ayarlanır.", "Detail and resolution adapt to keep the match smooth.", "Details und Auflösung passen sich an, damit das Spiel flüssig läuft.", "El detalle y la resolución se ajustan para que el partido vaya fluido.", "Les détails et la résolution s’adaptent pour garder un match fluide.", "Detalhes e resolução se ajustam para a partida ficar fluida."],
  ["Yüksek çözünürlük, net çim dokusu ve hareketli oyuncu gölgeleri.", "High resolution, crisp grass texture and moving player shadows.", "Hohe Auflösung, scharfe Rasentextur und bewegte Spielerschatten.", "Alta resolución, césped nítido y sombras de jugadores en movimiento.", "Haute résolution, gazon net et ombres des joueurs animées.", "Alta resolução, grama nítida e sombras dos jogadores em movimento."],
  ["Daha düşük çözünürlük ve sade gölgeler.", "Lower resolution and simple shadows.", "Niedrigere Auflösung und einfache Schatten.", "Menor resolución y sombras simples.", "Résolution réduite et ombres simples.", "Resolução menor e sombras simples."],
  ["Kamera açısı", "Camera angle", "Kamerawinkel", "Ángulo de cámara", "Angle de caméra", "Ângulo da câmera"],
  ["Yayın", "Broadcast", "TV", "Televisión", "Télé", "TV"],
  ["Saha kenarı", "Sideline", "Seitenlinie", "Banda", "Bord du terrain", "Lateral"],
  ["Kamera uzaklığı", "Camera distance", "Kameraabstand", "Distancia de cámara", "Distance de caméra", "Distância da câmera"],
  ["Geniş", "Wide", "Weit", "Amplia", "Large", "Ampla"],
  ["Normal", "Normal", "Normal", "Normal", "Normal", "Normal"],
  ["Yakın", "Close", "Nah", "Cerca", "Proche", "Perto"],
  ["Oyun sesleri", "Game sounds", "Spielsounds", "Sonidos del juego", "Sons du jeu", "Sons do jogo"],
  ["Volley müziği", "Volley music", "Volley-Musik", "Música de Volley", "Musique de Volley", "Música do Volley"],
  ["Ses düzeyi", "Volume", "Lautstärke", "Volumen", "Volume", "Volume"],
  ["Değiştireceğin komutu seç ve yeni tuşa bas.", "Pick a command, then press the new key.", "Wähle einen Befehl und drücke die neue Taste.", "Elige un comando y pulsa la nueva tecla.", "Choisis une commande puis appuie sur la nouvelle touche.", "Escolha um comando e aperte a nova tecla."],
  ["Varsayılan tuşlara dön", "Restore default keys", "Standardtasten wiederherstellen", "Restaurar teclas predeterminadas", "Rétablir les touches par défaut", "Restaurar teclas padrão"],
  ["Takımın", "Your team", "Dein Team", "Tu equipo", "Ton équipe", "Seu time"],
  ["Rakip", "Opponent", "Gegner", "Rival", "Adversaire", "Adversário"],
  ["Maç süresi", "Match length", "Spieldauer", "Duración del partido", "Durée du match", "Duração da partida"],
  ["Stadyum", "Stadium", "Stadion", "Estadio", "Stade", "Estádio"],
  ["Dizilişi düzenle", "Edit lineup", "Aufstellung bearbeiten", "Editar alineación", "Modifier la composition", "Editar escalação"],
  ["Maça başla", "Start match", "Spiel starten", "Empezar partido", "Lancer le match", "Começar partida"],
  ["Mola", "Pause", "Pause", "Pausa", "Pause", "Pausa"],
  ["Devam et", "Resume", "Weiter", "Continuar", "Reprendre", "Continuar"],
  ["3D gol tekrarı", "3D goal replay", "3D-Torwiederholung", "Repetición 3D del gol", "Ralenti 3D du but", "Replay 3D do gol"],
  ["Tekrar zamanı", "Replay time", "Wiederholungszeit", "Tiempo de la repetición", "Temps du ralenti", "Tempo do replay"],
  ["Duraklat", "Pause", "Pause", "Pausa", "Pause", "Pausar"],
  ["Kamera değiştir", "Change camera", "Kamera wechseln", "Cambiar cámara", "Changer de caméra", "Trocar câmera"],
  ["Şut kamerası", "Shot camera", "Schusskamera", "Cámara del tiro", "Caméra du tir", "Câmera do chute"],
  ["Sonuçlara dön", "Back to results", "Zurück zu den Ergebnissen", "Volver a los resultados", "Retour aux résultats", "Voltar aos resultados"],
  ["Maç bitti", "Full time", "Spielende", "Final del partido", "Fin du match", "Fim de jogo"],
  ["Rövanş", "Rematch", "Revanche", "Revancha", "Revanche", "Revanche"],
  ["Futbolcunu oluştur", "Create your player", "Erstelle deinen Spieler", "Crea tu jugador", "Crée ton joueur", "Crie seu jogador"],
  ["Kendi futbolcunu oluştur", "Create your own player", "Erstelle deinen eigenen Spieler", "Crea tu propio jugador", "Crée ton propre joueur", "Crie seu próprio jogador"],
  ["Kadro kur ve takımı yönet", "Build a squad and run the team", "Stelle einen Kader auf und führe das Team", "Arma la plantilla y dirige al equipo", "Construis l’effectif et dirige l’équipe", "Monte o elenco e comande o time"],
  ["Ön", "Front", "Vorne", "Frente", "Face", "Frente"],
  ["Yan", "Side", "Seite", "Lado", "Profil", "Lado"],
  ["Arka", "Back", "Hinten", "Espalda", "Dos", "Costas"],
  ["Yüz", "Face", "Gesicht", "Cara", "Visage", "Rosto"],
  ["Futbolcu ayarları", "Player settings", "Spieleroptionen", "Ajustes del jugador", "Réglages du joueur", "Ajustes do jogador"],
  ["Stil", "Style", "Stil", "Estilo", "Style", "Estilo"],
  ["Forma adı", "Shirt name", "Trikotname", "Nombre en la camiseta", "Nom sur le maillot", "Nome na camisa"],
  ["Kulüp seçimine dön", "Back to club choice", "Zurück zur Vereinswahl", "Volver a elegir club", "Retour au choix du club", "Voltar à escolha do clube"],
  ["Rastgele görünüm", "Random look", "Zufälliges Aussehen", "Aspecto aleatorio", "Look aléatoire", "Visual aleatório"],
  ["Kariyere başla", "Start career", "Karriere starten", "Empezar carrera", "Commencer la carrière", "Começar carreira"],
  ["Futbolcu önizlemesi. Sürükleyerek veya yön tuşlarıyla çevir.", "Player preview. Drag or use the arrow keys to rotate.", "Spielervorschau. Zum Drehen ziehen oder Pfeiltasten nutzen.", "Vista previa del jugador. Arrastra o usa las flechas para girarlo.", "Aperçu du joueur. Fais-le pivoter en le glissant ou avec les flèches.", "Prévia do jogador. Arraste ou use as setas para girar."],
  ["İlk yedi ve yedekler", "Starting seven and subs", "Startsieben und Ersatzbank", "Siete inicial y suplentes", "Sept de départ et remplaçants", "Sete inicial e reservas"],
  ["Oyunda bir hata oluştu.", "Something went wrong in the game.", "Im Spiel ist ein Fehler aufgetreten.", "Se produjo un error en el juego.", "Une erreur s’est produite dans le jeu.", "Ocorreu um erro no jogo."],
  ["Bu kutunun ekran görüntüsünü Claude'a gönder.", "Send a screenshot of this box to Claude.", "Schick Claude einen Screenshot dieses Kastens.", "Envía una captura de este cuadro a Claude.", "Envoie une capture de cet encadré à Claude.", "Envie um print desta caixa para o Claude."],
  ["Ayarları sıfırla ve yeniden yükle", "Reset settings and reload", "Einstellungen zurücksetzen und neu laden", "Restablecer ajustes y recargar", "Réinitialiser les réglages et recharger", "Redefinir ajustes e recarregar"],
  ["Kapat", "Close", "Schließen", "Cerrar", "Fermer", "Fechar"],
  ["satır {0}", "line {0}", "Zeile {0}", "línea {0}", "ligne {0}", "linha {0}"],
  // Dokunmatik tuşlar ve kontroller
  ["Makas", "Scissors", "Schere", "Tijera", "Ciseaux", "Tesoura"],
  ["Rulet", "Roulette", "Roulette", "Ruleta", "Roulette", "Roleta"],
  ["Gölge", "Shadow", "Schatten", "Sombra", "Ombre", "Sombra"],
  ["Anka", "Phoenix", "Phönix", "Fénix", "Phénix", "Fênix"],
  ["Çalım", "Dribble", "Dribbling", "Regate", "Dribble", "Drible"],
  ["Değiş", "Switch", "Wechsel", "Cambiar", "Changer", "Trocar"],
  ["Orta", "Cross", "Flanke", "Centro", "Centre", "Cruzamento"],
  ["Havadan", "Lob", "Hoch", "Por alto", "Lobé", "Pelo alto"],
  ["Koş", "Sprint", "Sprint", "Correr", "Sprint", "Correr"],
  ["Pas", "Pass", "Pass", "Pase", "Passe", "Passe"],
  ["Kapan", "Trap", "Falle", "Trampa", "Piège", "Armadilha"],
  ["Şut", "Shot", "Schuss", "Tiro", "Tir", "Chute"],
  ["Roket", "Rocket", "Rakete", "Cohete", "Fusée", "Foguete"],
  ["Yukarı", "Up", "Hoch", "Arriba", "Haut", "Cima"],
  ["Aşağı", "Down", "Runter", "Abajo", "Bas", "Baixo"],
  ["Sol", "Left", "Links", "Izquierda", "Gauche", "Esquerda"],
  ["Sağ", "Right", "Rechts", "Derecha", "Droite", "Direita"],
  ["pres", "press", "Pressing", "presión", "pressing", "pressão"],
  ["Havadan pas", "Lofted pass", "Hoher Pass", "Pase por alto", "Passe lobée", "Passe pelo alto"],
  ["müdahale", "tackle", "Tackling", "entrada", "tacle", "desarme"],
  ["Kafa", "Header", "Kopfball", "Cabeza", "Tête", "Cabeça"],
  ["vole", "volley", "Volley", "volea", "volée", "voleio"],
  ["kayma", "slide", "Grätsche", "barrida", "glissade", "carrinho"],
  ["Oyuncu değiştir", "Switch player", "Spieler wechseln", "Cambiar jugador", "Changer de joueur", "Trocar jogador"],
  ["Pas iste", "Call for pass", "Pass fordern", "Pedir pase", "Demander la passe", "Pedir passe"],
  ["Kamera", "Camera", "Kamera", "Cámara", "Caméra", "Câmera"],
  ["Boşluk", "Space", "Leertaste", "Espacio", "Espace", "Espaço"],
  ["Harf, sayı, yön tuşu, Shift veya Boşluk seç.", "Choose a letter, number, arrow key, Shift or Space.", "Wähle einen Buchstaben, eine Zahl, eine Pfeiltaste, Shift oder Leertaste.", "Elige una letra, un número, una flecha, Shift o Espacio.", "Choisis une lettre, un chiffre, une flèche, Maj ou Espace.", "Escolha uma letra, número, seta, Shift ou Espaço."],
  ["{0} için tuşa bas. Esc ile vazgeçebilirsin.", "Press a key for {0}. Esc cancels.", "Drücke eine Taste für {0}. Esc bricht ab.", "Pulsa una tecla para {0}. Esc cancela.", "Appuie sur une touche pour {0}. Échap annule.", "Aperte uma tecla para {0}. Esc cancela."],
  ["{0} ile {1} tuşları yer değiştirdi.", "{0} and {1} swapped keys.", "{0} und {1} haben die Tasten getauscht.", "{0} y {1} intercambiaron sus teclas.", "{0} et {1} ont échangé leurs touches.", "{0} e {1} trocaram de tecla."],
  ["Tuş kaydedildi.", "Key saved.", "Taste gespeichert.", "Tecla guardada.", "Touche enregistrée.", "Tecla salva."],
  ["Depar", "Sprint", "Sprint", "Sprint", "Sprint", "Arrancada"],
  ["Kafa pası", "Headed pass", "Kopfballpass", "Pase de cabeza", "Passe de la tête", "Passe de cabeça"],
  ["Kay", "Slide", "Grätsche", "Barrida", "Tacle glissé", "Carrinho"],
  ["Değiştir", "Switch", "Wechseln", "Cambiar", "Changer", "Trocar"],
  ["{0} başarılı", "{0} successful", "{0} gelungen", "{0} logrados", "{0} réussis", "{0} certos"],
  ["{0} ile dene", "Try with {0}", "Mit {0} testen", "Prueba con {0}", "Essaie avec {0}", "Teste com {0}"],
  // Özel hareketler (js/specials.js OZEL) ve çalımlar (js/moves.js MOVES): geçici adlar
  ["Roket Şut", "Rocket Shot", "Raketenschuss", "Tiro cohete", "Tir fusée", "Chute foguete"],
  ["Şimşek Duvarı", "Lightning Wall", "Blitzmauer", "Muro relámpago", "Mur éclair", "Muro relâmpago"],
  ["Jilet Orta", "Razor Cross", "Messerflanke", "Centro cuchilla", "Centre rasoir", "Cruzamento navalha"],
  ["Hilal Şut", "Crescent Shot", "Sichelschuss", "Tiro media luna", "Tir croissant", "Chute meia-lua"],
  ["Meteor Şut", "Meteor Shot", "Meteorschuss", "Tiro meteoro", "Tir météore", "Chute meteoro"],
  ["Buz Kapanı", "Ice Trap", "Eisfalle", "Trampa de hielo", "Piège de glace", "Armadilha de gelo"],
  ["Yıldırım Vole", "Thunder Volley", "Donnervolley", "Volea relámpago", "Volée foudre", "Voleio trovão"],
  ["Hayalet Makas", "Ghost Scissors", "Geisterschere", "Tijera fantasma", "Ciseaux fantômes", "Tesoura fantasma"],
  ["Kasırga Ruleti", "Hurricane Roulette", "Hurrikan-Roulette", "Ruleta huracán", "Roulette ouragan", "Roleta furacão"],
  ["Gölge Adımı", "Shadow Step", "Schattenschritt", "Paso sombra", "Pas de l’ombre", "Passo sombra"],
  ["Anka Aşırtması", "Phoenix Flick", "Phönix-Lupfer", "Vaselina fénix", "Coup du phénix", "Lençol fênix"],
  ["Sihirli Pas", "Magic Pass", "Zauberpass", "Pase mágico", "Passe magique", "Passe mágico"],
  ["Hayalet Çalım", "Ghost Dribble", "Geisterdribbling", "Regate fantasma", "Dribble fantôme", "Drible fantasma"],
  ["Süper Lig", "Super League", "Superliga", "Superliga", "Super Ligue", "Superliga"],
  ["Gol gol gol", "Goal goal goal", "Tor Tor Tor", "Gol gol gol", "But but but", "Gol gol gol"],
  ["Gece", "Night", "Nacht", "Noche", "Nuit", "Noite"],
  ["Gündüz", "Day", "Tag", "Día", "Jour", "Dia"],
  // Hareket Okulu
  ["Top ayağındayken çıkış yönünü seç. Ayağını topun üstünden geçirip ters tarafa omuz gösterirsin.", "With the ball at your feet, choose your exit direction. You step over the ball and drop your shoulder the other way.", "Wähle mit dem Ball am Fuß die Richtung. Du führst den Fuß über den Ball und täuschst mit der Schulter zur anderen Seite.", "Con el balón en los pies, elige la salida. Pasas el pie por encima del balón y amagas con el hombro hacia el otro lado.", "Ballon au pied, choisis ta sortie. Tu passes le pied au-dessus du ballon et feintes de l’épaule de l’autre côté.", "Com a bola no pé, escolha a saída. Você passa o pé sobre a bola e finge com o ombro para o outro lado."],
  ["Vücudunla topu koru. Dönüşten çıkmak istediğin yöne bas.", "Shield the ball with your body. Press the direction you want to leave the spin.", "Schirme den Ball mit dem Körper ab. Drücke die Richtung, in die du aus der Drehung willst.", "Protege el balón con el cuerpo. Pulsa hacia donde quieras salir del giro.", "Protège le ballon avec ton corps. Appuie vers la direction de sortie du tour.", "Proteja a bola com o corpo. Aperte a direção para sair do giro."],
  ["Rakibi bir tarafa çekip topu ayağının içiyle diğer tarafa taşı.", "Draw the defender one way, then take the ball the other way with the inside of your foot.", "Zieh den Gegner auf eine Seite und nimm den Ball mit der Innenseite zur anderen.", "Atrae al rival hacia un lado y lleva el balón al otro con el interior del pie.", "Attire l’adversaire d’un côté, puis emmène le ballon de l’autre avec l’intérieur du pied.", "Puxe o rival para um lado e leve a bola para o outro com a parte de dentro do pé."],
  ["Topu topuğunla rakibin üzerinden aşır. Düştüğü yere doğru koş.", "Flick the ball over the defender with your heel. Run to where it lands.", "Lupf den Ball mit der Ferse über den Gegner. Lauf dorthin, wo er landet.", "Levanta el balón con el talón por encima del rival. Corre hacia donde cae.", "Fais passer le ballon au-dessus de l’adversaire avec le talon. Cours là où il retombe.", "Passe a bola por cima do rival com o calcanhar. Corra para onde ela cair."],
  ["4–22 metre uzaktaki arkadaşına yerden pas ver. Otomatik koşuya çıkarsın, arkadaşın tek dokunuşla pası geri verir.", "Play a ground pass to a teammate 4–22 metres away. You make an automatic run and your teammate returns it first time.", "Spiele einen Flachpass zu einem Mitspieler in 4–22 Metern. Du startest automatisch, er spielt direkt zurück.", "Da un pase raso a un compañero a 4–22 metros. Te desmarcas solo y tu compañero te la devuelve al primer toque.", "Fais une passe à ras de terre à un partenaire à 4–22 mètres. Tu pars en course tout seul et il te remet le ballon en une touche.", "Toque rasteiro para um companheiro a 4–22 metros. Você corre sozinho e ele devolve de primeira."],
  ["Kanattan ceza sahasına keskin bir orta gönder. Yön tuşuyla alıcıyı seç.", "Whip a cross from the wing into the box. Pick the receiver with a direction key.", "Schlag eine scharfe Flanke von außen in den Strafraum. Wähle den Empfänger mit einer Richtungstaste.", "Lanza un centro tenso desde la banda al área. Elige al receptor con una dirección.", "Envoie un centre tendu de l’aile dans la surface. Choisis le receveur avec une flèche.", "Mande um cruzamento forte da ponta para a área. Escolha o receptor com uma direção."],
  ["Ceza sahasının dışından vur. Top uzak köşeye doğru kıvrılır.", "Shoot from outside the box. The ball curls toward the far corner.", "Schieße von außerhalb des Strafraums. Der Ball dreht sich ins lange Eck.", "Dispara desde fuera del área. El balón se curva hacia el palo largo.", "Frappe de l’extérieur de la surface. Le ballon s’enroule vers le côté opposé.", "Chute de fora da área. A bola faz curva para o canto oposto."],
  ["En az 14 metre uzaktan vur. Top yükselip aniden düşer. Mesafe arttıkça kaleci geç tepki verir.", "Shoot from at least 14 metres. The ball rises, then drops suddenly. The farther out, the later the keeper reacts.", "Schieße aus mindestens 14 Metern. Der Ball steigt und fällt plötzlich. Je weiter weg, desto später reagiert der Torwart.", "Dispara desde al menos 14 metros. El balón sube y cae de golpe. Cuanto más lejos, más tarde reacciona el portero.", "Frappe à au moins 14 mètres. Le ballon monte puis plonge d’un coup. Plus c’est loin, plus le gardien réagit tard.", "Chute de pelo menos 14 metros. A bola sobe e cai de repente. Quanto mais longe, mais tarde o goleiro reage."],
  ["Bir kez bas. Ayağını gererken yukarı veya aşağı yönüyle köşeyi seç. Vuruş otomatik yapılır.", "Press once. While winding up, choose the corner with up or down. The shot is automatic.", "Einmal drücken. Wähle beim Ausholen mit Hoch oder Runter die Ecke. Der Schuss erfolgt automatisch.", "Pulsa una vez. Mientras armas la pierna, elige la esquina con arriba o abajo. El tiro es automático.", "Appuie une fois. Pendant l’armé, choisis le coin avec haut ou bas. Le tir part tout seul.", "Aperte uma vez. Enquanto arma o chute, escolha o canto com cima ou baixo. O chute é automático."],
  ["Top yerdeyken rakibe doğru kay. Yön vermezsen yakındaki topa doğru kayarsın.", "Slide toward the opponent while the ball is on the ground. With no direction, you slide toward the nearest ball.", "Grätsche zum Gegner, solange der Ball am Boden ist. Ohne Richtung grätschst du zum nächsten Ball.", "Haz una barrida hacia el rival con el balón en el suelo. Sin dirección, vas hacia el balón más cercano.", "Tacle en glissant vers l’adversaire quand le ballon est au sol. Sans direction, tu glisses vers le ballon le plus proche.", "Dê um carrinho no rival com a bola no chão. Sem direção, você desliza para a bola mais próxima."],
  ["Top bel hizasına düşerken yere değmeden şut çek.", "Shoot as the ball drops to waist height, before it touches the ground.", "Schieße, wenn der Ball auf Hüfthöhe fällt, bevor er den Boden berührt.", "Dispara cuando el balón cae a la altura de la cintura, antes de tocar el suelo.", "Frappe quand le ballon redescend à hauteur de taille, avant qu’il touche le sol.", "Chute quando a bola cair na altura da cintura, antes de tocar o chão."],
  ["{0} / {1} tamamlandı", "{0} / {1} completed", "{0} / {1} abgeschlossen", "{0} / {1} completadas", "{0} / {1} terminées", "{0} / {1} concluídas"],
  ["Tamamlandı", "Completed", "Abgeschlossen", "Completada", "Terminée", "Concluída"],
  ["Sahada dene", "Try it on the pitch", "Auf dem Platz testen", "Probar en el campo", "Essayer sur le terrain", "Testar em campo"],
  ["Savunma", "Defence", "Abwehr", "Defensa", "Défense", "Defesa"],
  ["{0} başarılı deneme", "{0} successful tries", "{0} gelungene Versuche", "{0} intentos logrados", "{0} essais réussis", "{0} tentativas certas"],
  // Kariyer merkezi
  ["Yeni kariyer", "New career", "Neue Karriere", "Nueva carrera", "Nouvelle carrière", "Nova carreira"],
  ["Kulübünü seç, ilk 7’yi kur ve tüm takımı yönet.", "Pick your club, set your starting 7 and run the whole team.", "Wähle deinen Verein, stelle die Startsieben auf und führe das ganze Team.", "Elige tu club, arma tu siete inicial y dirige a todo el equipo.", "Choisis ton club, forme ton sept de départ et dirige toute l’équipe.", "Escolha seu clube, monte o sete inicial e comande o time todo."],
  ["Kulübünü seç. Sonraki adımda kendi futbolcunu oluşturacaksın.", "Pick your club. Next, you’ll create your own player.", "Wähle deinen Verein. Danach erstellst du deinen eigenen Spieler.", "Elige tu club. Después crearás tu propio jugador.", "Choisis ton club. Ensuite, tu créeras ton joueur.", "Escolha seu clube. Depois você vai criar seu jogador."],
  ["Sezon {0}", "Season {0}", "Saison {0}", "Temporada {0}", "Saison {0}", "Temporada {0}"],
  ["Hafta {0}", "Week {0}", "Woche {0}", "Semana {0}", "Semaine {0}", "Semana {0}"],
  ["Paket açmak veya transfer yapmak için önce 1 yedek oyuncuyu satmalısın.", "Sell 1 substitute before opening packs or signing players.", "Verkaufe zuerst 1 Ersatzspieler, um Packs zu öffnen oder Spieler zu holen.", "Vende 1 suplente antes de abrir sobres o fichar.", "Vends 1 remplaçant avant d’ouvrir des packs ou de recruter.", "Venda 1 reserva antes de abrir pacotes ou contratar."],
  ["Seviye {0}", "Level {0}", "Level {0}", "Nivel {0}", "Niveau {0}", "Nível {0}"],
  ["Seviye", "Level", "Level", "Nivel", "Niveau", "Nível"],
  ["Maç günü", "Matchday", "Spieltag", "Día de partido", "Jour de match", "Dia de jogo"],
  ["Oyuncular", "Players", "Spieler", "Jugadores", "Joueurs", "Jogadores"],
  ["Lig", "League", "Liga", "Liga", "Ligue", "Liga"],
  ["Market", "Market", "Markt", "Mercado", "Marché", "Mercado"],
  ["Kadro", "Squad", "Kader", "Plantilla", "Effectif", "Elenco"],
  ["Futbolcum", "My player", "Mein Spieler", "Mi jugador", "Mon joueur", "Meu jogador"],
  ["Ekipman", "Gear", "Ausrüstung", "Equipamiento", "Équipement", "Equipamento"],
  ["Altın", "Gold", "Gold", "Oro", "Or", "Ouro"],
  ["{0} altın", "{0} gold", "{0} Gold", "{0} de oro", "{0} or", "{0} de ouro"],
  ["Dayanıklılık", "Stamina", "Ausdauer", "Resistencia", "Endurance", "Resistência"],
  ["Maç puanı {0}", "Match rating {0}", "Spielwert {0}", "Valor en partido {0}", "Note en match {0}", "Valor em jogo {0}"],
  ["{0} puan ver", "Add a point to {0}", "{0}: Punkt vergeben", "Dar un punto a {0}", "Ajouter un point en {0}", "Dar um ponto em {0}"],
  ["Tavan", "Max", "Max.", "Máx.", "Max", "Máx."],
  ["Terfi", "Promotion", "Aufstieg", "Ascenso", "Promotion", "Promoção"],
  ["Stat tavanı {0} → {1}, genel puan en az {2}. Gerekli: seviye {3}.", "Attribute cap {0} → {1}, overall at least {2}. Requires level {3}.", "Attributlimit {0} → {1}, Gesamtwert mindestens {2}. Benötigt Level {3}.", "Tope de atributos {0} → {1}, media mínima {2}. Requiere nivel {3}.", "Plafond d’attributs {0} → {1}, note générale d’au moins {2}. Niveau {3} requis.", "Teto de atributos {0} → {1}, geral de pelo menos {2}. Exige nível {3}."],
  ["Stat tavanı {0} → {1}, genel puan en az {2}. Gerekli: seviye {3} (şu an {4}).", "Attribute cap {0} → {1}, overall at least {2}. Requires level {3} (now {4}).", "Attributlimit {0} → {1}, Gesamtwert mindestens {2}. Benötigt Level {3} (jetzt {4}).", "Tope de atributos {0} → {1}, media mínima {2}. Requiere nivel {3} (ahora {4}).", "Plafond d’attributs {0} → {1}, note générale d’au moins {2}. Niveau {3} requis (actuel {4}).", "Teto de atributos {0} → {1}, geral de pelo menos {2}. Exige nível {3} (agora {4})."],
  ["Terfi ettir", "Promote", "Befördern", "Ascender", "Promouvoir", "Promover"],
  ["En üst kademede.", "At the top tier.", "Auf der höchsten Stufe.", "En el nivel más alto.", "Au plus haut niveau.", "No nível máximo."],
  ["Genel puan tavanı {0}", "Overall cap {0}", "Gesamtwert-Limit {0}", "Tope de media {0}", "Note générale max. {0}", "Teto geral {0}"],
  ["İkonik seri {0} özel futbolcuyla sınırlı.", "The Iconic series is limited to {0} special players.", "Die Ikonen-Serie ist auf {0} besondere Spieler begrenzt.", "La serie Icónica se limita a {0} jugadores especiales.", "La série Icône est limitée à {0} joueurs spéciaux.", "A série Icônica é limitada a {0} jogadores especiais."],
  ["Yedek", "Sub", "Ersatz", "Suplente", "Remplaçant", "Reserva"],
  ["Sakat", "Injured", "Verletzt", "Lesionado", "Blessé", "Lesionado"],
  ["{0} maç dinlenmeli", "needs {0} matches of rest", "muss {0} Spiele pausieren", "debe descansar {0} partidos", "doit se reposer {0} matchs", "precisa descansar {0} jogos"],
  ["Yer değiştir", "Swap", "Tauschen", "Cambiar", "Échanger", "Trocar"],
  ["Vazgeç", "Cancel", "Abbrechen", "Cancelar", "Annuler", "Cancelar"],
  ["Sağlık ürünleri", "Health items", "Gesundheitsartikel", "Artículos de salud", "Articles de soin", "Itens de saúde"],
  ["Sat", "Sell", "Verkaufen", "Vender", "Vendre", "Vender"],
  ["Bir kartı sürükle veya Yer değiştir düğmesini kullan.", "Drag a card or use the Swap button.", "Ziehe eine Karte oder nutze die Schaltfläche Tauschen.", "Arrastra una carta o usa el botón Cambiar.", "Glisse une carte ou utilise le bouton Échanger.", "Arraste uma carta ou use o botão Trocar."],
  ["{0} aç, {1} altın", "Open {0}, {1} gold", "{0} öffnen, {1} Gold", "Abrir {0}, {1} de oro", "Ouvrir {0}, {1} or", "Abrir {0}, {1} de ouro"],
  ["İç saha", "Home", "Heim", "Local", "Domicile", "Casa"],
  ["Deplasman", "Away", "Auswärts", "Visitante", "Extérieur", "Fora"],
  ["Geçen hafta", "Last week", "Letzte Woche", "Semana pasada", "Semaine dernière", "Semana passada"],
  ["Geçen sezon ({0}) {1}. oldun.", "Last season ({0}) you finished in position {1}.", "Letzte Saison ({0}) bist du Platz {1} geworden.", "La temporada pasada ({0}) quedaste en el puesto {1}.", "La saison dernière ({0}), tu as fini {1}e.", "Na temporada passada ({0}) você ficou em {1}º."],
  ["{0} sakat", "{0} injured", "{0} verletzt", "{0} lesionados", "{0} blessés", "{0} lesionados"],
  ["Sakat yok", "No injuries", "Keine Verletzten", "Sin lesionados", "Aucun blessé", "Sem lesionados"],
  ["İlk 7 hazır", "Starting 7 ready", "Startsieben bereit", "Siete inicial listo", "Sept de départ prêt", "Sete inicial pronto"],
  ["Enerji", "Energy", "Energie", "Energía", "Énergie", "Energia"],
  ["1 maç", "1 match", "1 Spiel", "1 partido", "1 match", "1 jogo"],
  ["{0} maç", "{0} matches", "{0} Spiele", "{0} partidos", "{0} matchs", "{0} jogos"],
  ["Tedavi et veya değiştir", "Treat or replace", "Behandeln oder tauschen", "Curar o cambiar", "Soigner ou remplacer", "Tratar ou trocar"],
  ["Enerjiyi kontrol et", "Check energy", "Energie prüfen", "Revisar energía", "Vérifier l’énergie", "Ver energia"],
  ["Güç", "Strength", "Stärke", "Fuerza", "Force", "Força"],
  ["Forma seç", "Choose kit", "Trikot wählen", "Elegir equipación", "Choisir le maillot", "Escolher uniforme"],
  ["Kadroya git", "Go to squad", "Zum Kader", "Ir a la plantilla", "Aller à l’effectif", "Ir ao elenco"],
  ["Maça çık", "Play match", "Zum Spiel", "Jugar partido", "Jouer le match", "Jogar partida"],
  ["Sezon özeti", "Season summary", "Saisonübersicht", "Resumen de temporada", "Bilan de la saison", "Resumo da temporada"],
  ["Sıra", "Rank", "Platz", "Puesto", "Rang", "Posição"],
  ["Puan", "Points", "Punkte", "Puntos", "Points", "Pontos"],
  ["Galibiyet", "Wins", "Siege", "Victorias", "Victoires", "Vitórias"],
  ["Haftanın hedefi", "Weekly goal", "Wochenziel", "Objetivo semanal", "Objectif de la semaine", "Meta da semana"],
  ["Kadroyu düzenle", "Edit squad", "Kader bearbeiten", "Editar plantilla", "Modifier l’effectif", "Editar elenco"],
  ["No {0}", "No. {0}", "Nr. {0}", "N.º {0}", "N° {0}", "Nº {0}"],
  ["{0}/{1} XP", "{0}/{1} XP", "{0}/{1} XP", "{0}/{1} XP", "{0}/{1} XP", "{0}/{1} XP"],
  ["Oyuncu kartını gör", "View player card", "Spielerkarte ansehen", "Ver carta del jugador", "Voir la carte du joueur", "Ver carta do jogador"],
  ["{0} gelişim puanı", "{0} skill points", "{0} Entwicklungspunkte", "{0} puntos de mejora", "{0} points de progression", "{0} pontos de evolução"],
  ["Özellik sınırı {0}", "Attribute cap {0}", "Attributlimit {0}", "Tope de atributo {0}", "Plafond d’attribut {0}", "Limite de atributo {0}"],
  ["Puan durumu", "Standings", "Tabelle", "Clasificación", "Classement", "Classificação"],
  ["Mevcut sezonun puanları korundu. Gelecek sezon lig 10 takıma çıkacak.", "This season’s points are kept. Next season the league grows to 10 teams.", "Die Punkte dieser Saison bleiben erhalten. Nächste Saison hat die Liga 10 Teams.", "Se mantienen los puntos de esta temporada. La próxima, la liga tendrá 10 equipos.", "Les points de la saison sont conservés. La saison prochaine, la ligue passe à 10 équipes.", "Os pontos desta temporada foram mantidos. Na próxima, a liga terá 10 times."],
  ["Son sezonlar", "Recent seasons", "Letzte Saisons", "Últimas temporadas", "Saisons récentes", "Últimas temporadas"],
  ["{0}. sıra", "position {0}", "Platz {0}", "puesto {0}", "{0}e place", "{0}º lugar"],
  ["Şampiyon", "Champion", "Meister", "Campeón", "Champion", "Campeão"],
  ["Kariyer geçmişi ve kayıt", "Career history and save", "Karriereverlauf und Spielstand", "Historial de carrera y partida", "Historique et sauvegarde", "Histórico da carreira e save"],
  ["Şampiyonluk", "Titles", "Titel", "Títulos", "Titres", "Títulos"],
  ["{0} galibiyet", "{0} wins", "{0} Siege", "{0} victorias", "{0} victoires", "{0} vitórias"],
  ["{0} beraberlik", "{0} draws", "{0} Unentschieden", "{0} empates", "{0} nuls", "{0} empates"],
  ["{0} yenilgi", "{0} losses", "{0} Niederlagen", "{0} derrotas", "{0} défaites", "{0} derrotas"],
  ["1 gol", "1 goal", "1 Tor", "1 gol", "1 but", "1 gol"],
  ["{0} gol", "{0} goals", "{0} Tore", "{0} goles", "{0} buts", "{0} gols"],
  ["1 asist", "1 assist", "1 Vorlage", "1 asistencia", "1 passe décisive", "1 assistência"],
  ["{0} asist", "{0} assists", "{0} Vorlagen", "{0} asistencias", "{0} passes déc.", "{0} assistências"],
  ["{0} pas", "{0} passes", "{0} Pässe", "{0} pases", "{0} passes", "{0} passes"],
  ["{0} şut", "{0} shots", "{0} Schüsse", "{0} tiros", "{0} tirs", "{0} chutes"],
  ["{0} müdahale", "{0} tackles", "{0} Tacklings", "{0} entradas", "{0} tacles", "{0} desarmes"],
  ["{0} kurtarış", "{0} saves", "{0} Paraden", "{0} paradas", "{0} arrêts", "{0} defesas"],
  ["{0} top kapma", "{0} interceptions", "{0} Balleroberungen", "{0} recuperaciones", "{0} récupérations", "{0} roubadas"],
  ["{0} isabet", "{0} on target", "{0} aufs Tor", "{0} a puerta", "{0} cadrés", "{0} no gol"],
  ["{0} isabetli şut", "{0} shots on target", "{0} Schüsse aufs Tor", "{0} tiros a puerta", "{0} tirs cadrés", "{0} chutes no gol"],
  ["{0} gol, {1} asist", "{0} goals, {1} assists", "{0} Tore, {1} Vorlagen", "{0} goles, {1} asistencias", "{0} buts, {1} passes déc.", "{0} gols, {1} assistências"],
  ["Kariyeri sıfırla", "Reset career", "Karriere zurücksetzen", "Reiniciar carrera", "Réinitialiser la carrière", "Reiniciar carreira"],
  ["Emin misin? Tüm ilerleme silinir.", "Are you sure? All progress will be deleted.", "Bist du sicher? Der gesamte Fortschritt wird gelöscht.", "¿Seguro? Se borrará todo el progreso.", "Tu es sûr ? Toute la progression sera effacée.", "Tem certeza? Todo o progresso será apagado."],
  ["Evet, sil", "Yes, delete", "Ja, löschen", "Sí, borrar", "Oui, effacer", "Sim, apagar"],
  ["Fikstür", "Fixtures", "Spielplan", "Calendario", "Calendrier", "Calendário"],
  ["Kadro dolu", "Squad full", "Kader voll", "Plantilla llena", "Effectif complet", "Elenco cheio"],
  ["Transfer pazarı", "Transfer market", "Transfermarkt", "Mercado de fichajes", "Marché des transferts", "Mercado de transferências"],
  ["Kadro {0}/{1}", "Squad {0}/{1}", "Kader {0}/{1}", "Plantilla {0}/{1}", "Effectif {0}/{1}", "Elenco {0}/{1}"],
  ["Her hafta yenilenir", "Refreshed every week", "Wird jede Woche erneuert", "Se renueva cada semana", "Renouvelé chaque semaine", "Renovado toda semana"],
  ["Oyuncu paketleri", "Player packs", "Spielerpacks", "Sobres de jugadores", "Packs de joueurs", "Pacotes de jogadores"],
  ["Paketler kilitli", "Packs locked", "Packs gesperrt", "Sobres bloqueados", "Packs verrouillés", "Pacotes bloqueados"],
  ["Oyuncu paketleri denemeye açık", "Player packs are open to try", "Spielerpacks zum Ausprobieren", "Sobres de jugadores disponibles", "Packs de joueurs disponibles", "Pacotes de jogadores liberados"],
  ["Maç", "Matches", "Spiele", "Partidos", "Matchs", "Jogos"],
  ["Gol", "Goals", "Tore", "Goles", "Buts", "Gols"],
  ["Asist", "Assists", "Vorlagen", "Asistencias", "Passes déc.", "Assistências"],
  ["Oyuncumu geliştir", "Improve my player", "Meinen Spieler verbessern", "Mejorar a mi jugador", "Améliorer mon joueur", "Evoluir meu jogador"],
  ["Şimdi ikinci kartı seç.", "Now pick the second card.", "Wähle jetzt die zweite Karte.", "Ahora elige la segunda carta.", "Choisis maintenant la deuxième carte.", "Agora escolha a segunda carta."],
  ["Sakat oyuncuyu değiştir veya tedavi et.", "Replace or treat the injured player.", "Tausche oder behandle den verletzten Spieler.", "Cambia o cura al jugador lesionado.", "Remplace ou soigne le joueur blessé.", "Troque ou trate o jogador lesionado."],
  ["{0} satılsın mı?", "Sell {0}?", "{0} verkaufen?", "¿Vender a {0}?", "Vendre {0} ?", "Vender {0}?"],
  ["Yedek alınamadı veya kayıt değişti. Sıfırlama iptal edildi.", "Backup failed or the save changed. Reset cancelled.", "Sicherung fehlgeschlagen oder Spielstand geändert. Zurücksetzen abgebrochen.", "No se pudo hacer la copia o la partida cambió. Reinicio cancelado.", "Sauvegarde impossible ou fichier modifié. Réinitialisation annulée.", "Falha no backup ou o save mudou. Reinício cancelado."],
  ["O", "P", "Sp", "PJ", "J", "J"],
  ["G", "W", "S", "G", "V", "V"],
  ["B", "D", "U", "E", "N", "E"],
  ["M", "L", "N", "P", "D", "D"],
  ["Av", "GD", "TD", "DG", "Diff", "SG"],
  ["P", "Pts", "Pkt", "Pts", "Pts", "Pts"],
  // Oyuncu tipleri (core.js TYPES)
  ["Süpürücü", "Sweeper Keeper", "Mitspielender Torwart", "Portero líbero", "Gardien libéro", "Goleiro líbero"],
  ["Kaleden hızla çıkar, oyunu pasla başlatır.", "Comes off the line fast and starts play with a pass.", "Kommt schnell aus dem Tor und eröffnet das Spiel mit Pässen.", "Sale rápido de la portería e inicia el juego con pases.", "Sort vite de sa cage et relance au pied.", "Sai rápido do gol e inicia a jogada no passe."],
  ["Çapa", "Anchor", "Anker", "Ancla", "Ancre", "Âncora"],
  ["İkili mücadelede güçlü, uzun süre tempolu.", "Strong in duels and keeps the tempo for long.", "Zweikampfstark und lange temporeich.", "Fuerte en los duelos y mantiene el ritmo mucho tiempo.", "Solide dans les duels, garde le rythme longtemps.", "Forte nas divididas e mantém o ritmo por muito tempo."],
  ["Bağlantı", "Link Player", "Verbinder", "Enlace", "Relayeur", "Elo"],
  ["Kısa paslarla iki hattı birbirine bağlar.", "Links the lines with short passes.", "Verbindet die Mannschaftsteile mit kurzen Pässen.", "Une las líneas con pases cortos.", "Relie les lignes par des passes courtes.", "Liga os setores com passes curtos."],
  ["Ters Kanat", "Inverted Winger", "Inverser Flügel", "Extremo a pierna cambiada", "Ailier inversé", "Ponta invertido"],
  ["İçe kat edip uzaktan şut arar.", "Cuts inside and looks for long shots.", "Zieht nach innen und sucht den Fernschuss.", "Se mete hacia dentro y busca el tiro lejano.", "Rentre dans l’axe et cherche la frappe de loin.", "Corta para dentro e busca o chute de longe."],
  ["Pivot", "Target Man", "Zielspieler", "Pívot", "Pivot", "Pivô"],
  ["Hava topları ve sırtı dönük oyunda etkili.", "Strong in the air and with back to goal.", "Stark in der Luft und mit dem Rücken zum Tor.", "Eficaz por alto y de espaldas a la portería.", "Efficace dans les airs et dos au but.", "Eficaz no jogo aéreo e de costas para o gol."],
  ["Dev Kaleci", "Giant Keeper", "Riesentorwart", "Portero gigante", "Gardien géant", "Goleiro gigante"],
  ["Uzun boyuyla geniş alan kapatır, yüksek toplara uzanır", "Covers a wide area with height and reaches high balls", "Deckt mit seiner Größe viel ab und erreicht hohe Bälle", "Su altura cubre mucho espacio y llega a balones altos", "Sa taille couvre une grande zone et capte les ballons hauts", "A altura cobre muito espaço e alcança bolas altas"],
  ["Kedi Refleks", "Cat Reflexes", "Katzenreflexe", "Reflejos felinos", "Réflexes de chat", "Reflexo felino"],
  ["Çok hızlı tepki verir, yakın şutlarda atik", "Reacts very fast, sharp on close shots", "Reagiert sehr schnell, flink bei Nahschüssen", "Reacciona muy rápido, ágil en tiros cercanos", "Réagit très vite, vif sur les tirs proches", "Reage muito rápido, ágil em chutes de perto"],
  ["Oyun Kurucu Kaleci", "Playmaking Keeper", "Spielmacher-Torwart", "Portero organizador", "Gardien relanceur", "Goleiro armador"],
  ["Topu ayağıyla iyi dağıtır", "Distributes well with the feet", "Verteilt den Ball gut mit dem Fuß", "Distribuye bien con los pies", "Relance bien au pied", "Distribui bem com os pés"],
  ["Kule Stoper", "Tower Defender", "Turm-Verteidiger", "Central torre", "Défenseur tour", "Zagueiro torre"],
  ["Hava toplarında rakipsiz", "Unbeatable in the air", "In der Luft unschlagbar", "Imbatible por alto", "Imbattable dans les airs", "Imbatível pelo alto"],
  ["Buldozer", "Bulldozer", "Bulldozer", "Excavadora", "Bulldozer", "Trator"],
  ["Güçlü gövdesiyle topu söker", "Wins the ball with a strong frame", "Erobert den Ball mit kräftigem Körper", "Roba el balón con su fuerza física", "Récupère le ballon grâce à son physique", "Rouba a bola com o físico forte"],
  ["Fırtına Bek", "Storm Fullback", "Sturm-Außenverteidiger", "Lateral tormenta", "Latéral tempête", "Lateral tempestade"],
  ["Hızıyla kanadı tek başına kapatır", "Covers the whole flank alone with pace", "Sichert die Seite allein mit Tempo", "Cierra la banda solo con su velocidad", "Ferme le couloir seul grâce à sa vitesse", "Fecha o lado sozinho com velocidade"],
  ["Oyun Okuyan", "Reader", "Spielleser", "Lector del juego", "Liseur de jeu", "Leitor de jogo"],
  ["Doğru yerde durur, topu pasla çıkarır", "Stands in the right place and plays out with passes", "Steht richtig und spielt den Ball sauber heraus", "Se coloca bien y saca el balón jugado", "Bien placé, relance proprement", "Posiciona-se bem e sai jogando"],
  ["Rüzgâr Kanat", "Wind Winger", "Wind-Flügel", "Extremo viento", "Ailier vent", "Ponta vento"],
  ["Kanatta çok hızlı", "Very fast on the wing", "Sehr schnell auf dem Flügel", "Muy rápido por la banda", "Très rapide sur l’aile", "Muito rápido pela ponta"],
  ["Cambaz", "Acrobat", "Akrobat", "Acróbata", "Acrobate", "Acrobata"],
  ["Dar alanda çalım atmayı sever", "Loves dribbling in tight spaces", "Dribbelt gern auf engem Raum", "Le encanta regatear en espacios reducidos", "Adore dribbler dans les petits espaces", "Adora driblar em espaço curto"],
  ["Ortacı", "Crosser", "Flankengeber", "Centrador", "Centreur", "Cruzador"],
  ["Ceza sahasına ölçülü orta açar", "Sends accurate crosses into the box", "Schlägt präzise Flanken in den Strafraum", "Pone centros precisos al área", "Délivre des centres précis dans la surface", "Cruza com precisão na área"],
  ["Piston", "Piston", "Kolben", "Pistón", "Piston", "Pistão"],
  ["Maç boyu yorulmaz", "Never tires all match", "Wird das ganze Spiel nicht müde", "No se cansa en todo el partido", "Infatigable tout le match", "Não cansa o jogo todo"],
  ["Orkestra Şefi", "Conductor", "Dirigent", "Director de orquesta", "Chef d’orchestre", "Maestro"],
  ["Oyunu yönetir, pas ustası", "Runs the game, a passing master", "Lenkt das Spiel, ein Passmeister", "Dirige el juego, maestro del pase", "Dirige le jeu, maître de la passe", "Comanda o jogo, mestre do passe"],
  ["Motor", "Engine", "Motor", "Motor", "Moteur", "Motor"],
  ["Sahanın her yerine yetişir", "Gets to every part of the pitch", "Ist überall auf dem Platz", "Llega a todas partes del campo", "Présent partout sur le terrain", "Chega a todo canto do campo"],
  ["Top Kesici", "Ball Winner", "Balleroberer", "Recuperador", "Récupérateur", "Ladrão de bolas"],
  ["Rakip atakları ortada keser", "Breaks up attacks in midfield", "Stoppt gegnerische Angriffe im Mittelfeld", "Corta los ataques rivales en el medio", "Coupe les attaques adverses au milieu", "Corta os ataques no meio"],
  ["Uzaktan Topçu", "Long-Range Gunner", "Fernschütze", "Cañonero lejano", "Canonnier", "Canhoneiro"],
  ["Ceza sahası dışından sert vurur", "Strikes hard from outside the box", "Schießt hart von außerhalb des Strafraums", "Dispara fuerte desde fuera del área", "Frappe fort de l’extérieur de la surface", "Chuta forte de fora da área"],
  ["Tank Forvet", "Tank Striker", "Panzer-Stürmer", "Delantero tanque", "Attaquant tank", "Centroavante tanque"],
  ["Topu gövdesiyle saklar, sert vurur", "Shields the ball with the body and strikes hard", "Schirmt den Ball mit dem Körper ab und schießt hart", "Protege el balón con el cuerpo y dispara fuerte", "Protège le ballon du corps et frappe fort", "Protege a bola com o corpo e chuta forte"],
  ["Fırsatçı Tilki", "Fox in the Box", "Strafraumfuchs", "Zorro del área", "Renard des surfaces", "Raposa da área"],
  ["Küçük ve çevik, ceza sahasında boşluğu bulur", "Small and agile, finds space in the box", "Klein und wendig, findet Lücken im Strafraum", "Pequeño y ágil, encuentra espacios en el área", "Petit et vif, trouve l’espace dans la surface", "Pequeno e ágil, acha espaço na área"],
  ["Hava Hakimi", "Air Master", "Luftherrscher", "Dueño del aire", "Maître des airs", "Dono do alto"],
  ["Kafa vuruşlarında çok tehlikeli", "Very dangerous with headers", "Sehr gefährlich per Kopf", "Muy peligroso de cabeza", "Très dangereux de la tête", "Muito perigoso de cabeça"],
  ["On Numara", "Number Ten", "Zehner", "Número diez", "Numéro dix", "Camisa dez"],
  ["Çalım ve pasla fark yaratır", "Makes the difference with dribbles and passes", "Macht mit Dribblings und Pässen den Unterschied", "Marca la diferencia con regates y pases", "Fait la différence en dribble et à la passe", "Faz a diferença com dribles e passes"],
  // Mevkiler, statlar, enderlik, paketler
  ["Kaleci", "Goalkeeper", "Torwart", "Portero", "Gardien", "Goleiro"],
  ["Defans", "Defender", "Abwehr", "Defensa", "Défenseur", "Defensor"],
  ["Kanat", "Winger", "Flügel", "Extremo", "Ailier", "Ponta"],
  ["Orta saha", "Midfielder", "Mittelfeld", "Centrocampista", "Milieu", "Meio-campo"],
  ["Forvet", "Forward", "Sturm", "Delantero", "Attaquant", "Atacante"],
  ["Sol bek", "Left back", "Linksverteidiger", "Lateral izquierdo", "Latéral gauche", "Lateral esquerdo"],
  ["Sağ bek", "Right back", "Rechtsverteidiger", "Lateral derecho", "Latéral droit", "Lateral direito"],
  ["Sol kanat", "Left wing", "Linksaußen", "Extremo izquierdo", "Ailier gauche", "Ponta esquerda"],
  ["Sağ kanat", "Right wing", "Rechtsaußen", "Extremo derecho", "Ailier droit", "Ponta direita"],
  ["KL", "GK", "TW", "POR", "G", "GOL"],
  ["KAN", "WNG", "FLÜ", "EXT", "AIL", "PNT"],
  ["MO", "MID", "MIT", "MED", "MIL", "MEI"],
  ["FV", "FWD", "ST", "DEL", "ATT", "ATA"],
  ["SLB", "LB", "LV", "LI", "DG", "LE"],
  ["SĞB", "RB", "RV", "LD", "DD", "LD"],
  ["SLK", "LW", "LA", "EI", "AG", "PE"],
  ["SĞK", "RW", "RA", "ED", "AD", "PD"],
  ["Kolay", "Easy", "Leicht", "Fácil", "Facile", "Fácil"],
  ["Zor", "Hard", "Schwer", "Difícil", "Difficile", "Difícil"],
  ["{0} dk", "{0} min", "{0} Min.", "{0} min", "{0} min", "{0} min"],
  ["{0} sn", "{0} s", "{0} s", "{0} s", "{0} s", "{0} s"],
  ["Hız", "Pace", "Tempo", "Velocidad", "Vitesse", "Velocidade"],
  ["Kondisyon", "Fitness", "Kondition", "Forma física", "Condition", "Condição"],
  ["Refleks", "Reflexes", "Reflexe", "Reflejos", "Réflexes", "Reflexos"],
  ["Sıradan", "Common", "Gewöhnlich", "Común", "Commun", "Comum"],
  ["Ender", "Rare", "Selten", "Raro", "Rare", "Raro"],
  ["Destansı", "Epic", "Episch", "Épico", "Épique", "Épico"],
  ["Efsane", "Legend", "Legende", "Leyenda", "Légende", "Lenda"],
  ["İkonik", "Iconic", "Ikone", "Icónico", "Icône", "Icônico"],
  ["Standart Paket", "Standard Pack", "Standard-Pack", "Sobre estándar", "Pack standard", "Pacote padrão"],
  ["Altın Paket", "Gold Pack", "Gold-Pack", "Sobre de oro", "Pack or", "Pacote ouro"],
  ["Elmas Paket", "Diamond Pack", "Diamant-Pack", "Sobre diamante", "Pack diamant", "Pacote diamante"],
  ["Oyuncu kartı", "Player card", "Spielerkarte", "Carta de jugador", "Carte joueur", "Carta do jogador"],
  ["Yeni transfer", "New signing", "Neuzugang", "Nuevo fichaje", "Nouvelle recrue", "Novo reforço"],
  ["Atla", "Skip", "Überspringen", "Saltar", "Passer", "Pular"],
  ["Markete dön", "Back to market", "Zurück zum Markt", "Volver al mercado", "Retour au marché", "Voltar ao mercado"],
  // Kadro tahtası ve taktik
  ["İlk 7", "Starting 7", "Startsieben", "Siete inicial", "Sept de départ", "Sete inicial"],
  ["Kaydet", "Save", "Speichern", "Guardar", "Enregistrer", "Salvar"],
  ["En iyi 7", "Best 7", "Beste 7", "Mejores 7", "Meilleur 7", "Melhores 7"],
  ["Geri al", "Undo", "Rückgängig", "Deshacer", "Annuler", "Desfazer"],
  ["Yedekler", "Subs", "Ersatzbank", "Suplentes", "Remplaçants", "Reservas"],
  ["Vurgulanan bir kartı seçerek değiştir.", "Pick a highlighted card to swap.", "Wähle eine markierte Karte zum Tauschen.", "Elige una carta resaltada para cambiar.", "Choisis une carte en surbrillance pour échanger.", "Escolha uma carta destacada para trocar."],
  ["Karşılaştırmak için bir kart seç. Sürükleyerek de değiştirebilirsin.", "Pick a card to compare. You can also drag to swap.", "Wähle eine Karte zum Vergleichen. Du kannst auch ziehen.", "Elige una carta para comparar. También puedes arrastrarla.", "Choisis une carte à comparer. Tu peux aussi la glisser.", "Escolha uma carta para comparar. Também dá para arrastar."],
  ["Sakat oyuncu sahaya giremez.", "An injured player can’t play.", "Verletzte Spieler dürfen nicht spielen.", "Un lesionado no puede jugar.", "Un joueur blessé ne peut pas jouer.", "Jogador lesionado não pode jogar."],
  ["Aynı mevkiden bir saha oyuncusu seç.", "Pick an outfield player from the same position.", "Wähle einen Feldspieler derselben Position.", "Elige un jugador de campo de la misma posición.", "Choisis un joueur de champ au même poste.", "Escolha um jogador de linha da mesma posição."],
  ["İki yedek değişemez. Kaleciler kendi aralarında değişir.", "Two subs can’t swap. Keepers only swap with keepers.", "Zwei Ersatzspieler können nicht tauschen. Torhüter tauschen nur untereinander.", "Dos suplentes no pueden cambiarse. Los porteros solo entre sí.", "Deux remplaçants ne peuvent pas échanger. Les gardiens échangent entre eux.", "Duas reservas não trocam. Goleiros só trocam entre si."],
  ["Kadro değişti. Onaylamak için Kaydet düğmesine bas.", "Squad changed. Press Save to confirm.", "Kader geändert. Zum Bestätigen Speichern drücken.", "Plantilla cambiada. Pulsa Guardar para confirmar.", "Effectif modifié. Appuie sur Enregistrer pour confirmer.", "Elenco alterado. Toque em Salvar para confirmar."],
  ["Kanatlar geriye döner, savunma derinde kalır.", "Wingers track back and the defence sits deep.", "Die Flügel arbeiten zurück, die Abwehr steht tief.", "Los extremos repliegan y la defensa se queda atrás.", "Les ailiers replient, la défense reste basse.", "Os pontas recuam e a defesa fica baixa."],
  ["Kanatlar orta sahaya destek verir.", "Wingers support the midfield.", "Die Flügel unterstützen das Mittelfeld.", "Los extremos ayudan en el centro del campo.", "Les ailiers soutiennent le milieu.", "Os pontas apoiam o meio-campo."],
  ["Kanatlar ileri çıkar, savunma çizgisi yükselir.", "Wingers push up and the defensive line rises.", "Die Flügel rücken vor, die Abwehrlinie steht höher.", "Los extremos suben y la defensa adelanta su línea.", "Les ailiers montent, la ligne défensive remonte.", "Os pontas sobem e a linha defensiva avança."],
  ["Kaydedilmemiş değişiklikler silinsin mi?", "Discard unsaved changes?", "Ungespeicherte Änderungen verwerfen?", "¿Descartar los cambios sin guardar?", "Abandonner les modifications non enregistrées ?", "Descartar as alterações não salvas?"],
  ["Kayıt başarısız. Kadro değiştirilmedi.", "Save failed. Squad unchanged.", "Speichern fehlgeschlagen. Kader unverändert.", "Error al guardar. La plantilla no cambió.", "Échec de l’enregistrement. Effectif inchangé.", "Falha ao salvar. Elenco não alterado."],
  ["Son değişiklik geri alındı.", "Last change undone.", "Letzte Änderung rückgängig gemacht.", "Último cambio deshecho.", "Dernière modification annulée.", "Última alteração desfeita."],
  ["Yeterli sağlıklı oyuncu yok. Marketten tedavi paketi aç.", "Not enough fit players. Open a treatment pack from the market.", "Nicht genug fitte Spieler. Öffne im Markt ein Behandlungspaket.", "No hay suficientes jugadores sanos. Abre un paquete de curación en el mercado.", "Pas assez de joueurs valides. Ouvre un pack de soins au marché.", "Jogadores saudáveis insuficientes. Abra um pacote de tratamento no mercado."],
  ["İlk 7 hazır. Kaydet ile onayla.", "Starting 7 ready. Confirm with Save.", "Startsieben bereit. Mit Speichern bestätigen.", "Siete inicial listo. Confirma con Guardar.", "Sept de départ prêt. Valide avec Enregistrer.", "Sete inicial pronto. Confirme em Salvar."],
  ["Kaleci yalnızca başka bir kaleciyle değişebilir.", "A keeper can only swap with another keeper.", "Ein Torwart kann nur mit einem Torwart tauschen.", "Un portero solo puede cambiarse por otro portero.", "Un gardien ne peut échanger qu’avec un gardien.", "Goleiro só troca com outro goleiro."],
  ["Bir saha oyuncusu seç.", "Pick a player on the pitch.", "Wähle einen Spieler auf dem Platz.", "Elige un jugador del campo.", "Choisis un joueur sur le terrain.", "Escolha um jogador em campo."],
  ["Değişiklik kaydedilemedi.", "The change could not be saved.", "Die Änderung konnte nicht gespeichert werden.", "No se pudo guardar el cambio.", "Impossible d’enregistrer la modification.", "Não foi possível salvar a alteração."],
  ["Kaydedildi", "Saved", "Gespeichert", "Guardado", "Enregistré", "Salvo"],
  ["Oyun planı", "Game plan", "Spielplan", "Plan de juego", "Plan de jeu", "Plano de jogo"],
  ["Dengeli", "Balanced", "Ausgewogen", "Equilibrado", "Équilibré", "Equilibrado"],
  ["Hücum", "Attack", "Angriff", "Ataque", "Attaque", "Ataque"],
  ["Dikey oyun", "Direct play", "Vertikalspiel", "Juego vertical", "Jeu vertical", "Jogo vertical"],
  ["Önde baskı", "Front press", "Angriffspressing", "Presión adelantada", "Pressing avancé", "Pressão na frente"],
  ["Kısa pas", "Short passing", "Kurzpassspiel", "Pase corto", "Passes courtes", "Passe curto"],
  ["Yüksek pres", "High press", "Hohes Pressing", "Presión alta", "Pressing haut", "Pressão alta"],
  ["Kontratak", "Counter-attack", "Konter", "Contraataque", "Contre-attaque", "Contra-ataque"],
  ["Bire bir", "One-on-one", "Eins gegen eins", "Uno contra uno", "Un contre un", "Um contra um"],
  ["Top kontrolü", "Possession", "Ballbesitz", "Posesión", "Possession", "Posse de bola"],
  ["Derin savunma", "Deep defence", "Tiefe Abwehr", "Defensa baja", "Bloc bas", "Defesa recuada"],
  ["Hızlı kanatlar", "Fast wings", "Schnelle Flügel", "Bandas rápidas", "Ailes rapides", "Pontas rápidos"],
  ["Topa sahip olma", "Possession", "Ballbesitz", "Posesión", "Possession", "Posse de bola"],
  ["İsabetli şut", "Shots on target", "Schüsse aufs Tor", "Tiros a puerta", "Tirs cadrés", "Chutes no gol"],
  ["Başarılı pas", "Completed passes", "Angekommene Pässe", "Pases completados", "Passes réussies", "Passes certos"],
  ["Pas isabeti", "Pass accuracy", "Passquote", "Precisión de pase", "Précision des passes", "Precisão de passe"],
  ["Faul", "Foul", "Foul", "Falta", "Faute", "Falta"],
  ["Maç istatistikleri", "Match stats", "Spielstatistik", "Estadísticas del partido", "Statistiques du match", "Estatísticas da partida"],
  ["Devre arası", "Half-time", "Halbzeit", "Descanso", "Mi-temps", "Intervalo"],
  ["İkinci yarı", "Second half", "Zweite Halbzeit", "Segunda parte", "Seconde période", "Segundo tempo"],
  ["Girecek", "Coming on", "Kommt rein", "Entrará", "Entrera", "Vai entrar"],
  ["İlk duraklamada {0} girecek", "{0} comes on at the next stoppage", "{0} kommt bei der nächsten Unterbrechung", "{0} entrará en la próxima pausa", "{0} entrera au prochain arrêt", "{0} entra na próxima parada"],
  ["Değişiklik hakkı doldu", "No substitutions left", "Keine Wechsel mehr", "Sin cambios disponibles", "Plus de changements", "Sem substituições"],
  ["Oyuna yeni girdi", "Just came on", "Gerade eingewechselt", "Recién entrado", "Vient d’entrer", "Acabou de entrar"],
  ["Sahadan bir oyuncu ve yedek seç", "Pick a player on the pitch and a sub", "Wähle einen Feldspieler und einen Ersatz", "Elige un jugador en el campo y un suplente", "Choisis un joueur sur le terrain et un remplaçant", "Escolha um jogador em campo e uma reserva"],
  ["Bekleyen değişikliği iptal et", "Cancel pending sub", "Geplanten Wechsel abbrechen", "Cancelar el cambio pendiente", "Annuler le changement prévu", "Cancelar substituição pendente"],
  ["Oyuncuyu değiştir", "Make substitution", "Spieler wechseln", "Hacer el cambio", "Effectuer le changement", "Substituir jogador"],
  ["İlk duraklamada değiştir", "Sub at next stoppage", "Bei nächster Unterbrechung wechseln", "Cambiar en la próxima pausa", "Changer au prochain arrêt", "Trocar na próxima parada"],
  ["İstatistik", "Stats", "Statistik", "Estadísticas", "Stats", "Estatísticas"],
  ["Değişiklik {0}/{1}", "Subs {0}/{1}", "Wechsel {0}/{1}", "Cambios {0}/{1}", "Changements {0}/{1}", "Substituições {0}/{1}"],
  // Maç sonu ve kariyer sonuçları
  ["Maçın oyuncusu", "Player of the match", "Spieler des Spiels", "Jugador del partido", "Joueur du match", "Craque do jogo"],
  ["Kazandın! {0} puan", "You won! {0} points", "Gewonnen! {0} Punkte", "¡Has ganado! {0} puntos", "Victoire ! {0} points", "Você venceu! {0} pontos"],
  ["Berabere. {0} puan", "Draw. {0} point", "Unentschieden. {0} Punkt", "Empate. {0} punto", "Match nul. {0} point", "Empate. {0} ponto"],
  ["Kaybettin. Oyuncularını geliştirip sonraki haftaya hazırlan", "You lost. Improve your players and get ready for next week", "Verloren. Verbessere deine Spieler für nächste Woche", "Has perdido. Mejora a tus jugadores para la próxima semana", "Perdu. Améliore tes joueurs pour la semaine prochaine", "Você perdeu. Evolua seus jogadores para a próxima semana"],
  ["ŞAMPİYONSUN! Sezon {0} ligin zirvesinde bitti", "CHAMPIONS! Season {0} ends top of the league", "MEISTER! Saison {0} an der Tabellenspitze beendet", "¡CAMPEÓN! Temporada {0} terminada en lo más alto", "CHAMPION ! Saison {0} terminée en tête", "CAMPEÃO! Temporada {0} terminada no topo"],
  ["Sezon bitti: ligi {0}. sırada tamamladın", "Season over: you finished the league in position {0}", "Saison vorbei: Liga auf Platz {0} beendet", "Temporada terminada: acabaste la liga en el puesto {0}", "Saison terminée : tu as fini la ligue à la place {0}", "Temporada encerrada: você terminou a liga em {0}º"],
  ["Ödül: {0} {1}", "Reward: {0} {1}", "Belohnung: {0} {1}", "Premio: {0} {1}", "Récompense : {0} {1}", "Prêmio: {0} {1}"],
  ["Sezon {0} daha güçlü rakiplerle başlıyor", "Season {0} starts with stronger opponents", "Saison {0} beginnt mit stärkeren Gegnern", "La temporada {0} empieza con rivales más fuertes", "La saison {0} commence avec des adversaires plus forts", "A temporada {0} começa com rivais mais fortes"],
  ["Ligde {0}. sıradasın", "You’re in position {0} in the league", "Du bist Platz {0} in der Liga", "Vas en el puesto {0} de la liga", "Tu es {0}e au classement", "Você está em {0}º na liga"],
  ["Hedef tamamlandı ({0} altın)", "Goal completed ({0} gold)", "Ziel erreicht ({0} Gold)", "Objetivo cumplido ({0} de oro)", "Objectif atteint ({0} or)", "Meta cumprida ({0} de ouro)"],
  ["Kazanılan altın", "Gold earned", "Verdientes Gold", "Oro ganado", "Or gagné", "Ouro ganho"],
  ["Seviye {0}! {1} puan", "Level {0}! {1} points", "Level {0}! {1} Punkte", "¡Nivel {0}! {1} puntos", "Niveau {0} ! {1} points", "Nível {0}! {1} pontos"],
  ["Kazandın", "You won", "Gewonnen", "Has ganado", "Victoire", "Você venceu"],
  ["Kaybettin, rövanş zamanı", "You lost, time for a rematch", "Verloren, Zeit für eine Revanche", "Has perdido, hora de la revancha", "Perdu, place à la revanche", "Você perdeu, hora da revanche"],
  ["Berabere", "Draw", "Unentschieden", "Empate", "Match nul", "Empate"],
  ["Kariyere dön", "Back to career", "Zurück zur Karriere", "Volver a la carrera", "Retour à la carrière", "Voltar à carreira"],
  ["Tekrar çalış", "Practise again", "Nochmal üben", "Practicar de nuevo", "Rejouer l’exercice", "Treinar de novo"],
  ["{0} / {1} hedef", "{0} / {1} objectives", "{0} / {1} Ziele", "{0} / {1} objetivos", "{0} / {1} objectifs", "{0} / {1} metas"],
  ["Bu maçtaki ilerlemen kaybolacak. Ana menüye dönülsün mü?", "Your progress in this match will be lost. Return to the main menu?", "Dein Fortschritt in diesem Spiel geht verloren. Zum Hauptmenü zurück?", "Perderás el progreso de este partido. ¿Volver al menú principal?", "Ta progression dans ce match sera perdue. Revenir au menu principal ?", "Seu progresso nesta partida será perdido. Voltar ao menu principal?"],
  ["Yayın kamerası", "Broadcast camera", "TV-Kamera", "Cámara de televisión", "Caméra télé", "Câmera de TV"],
  ["Ses kapalı", "Sound off", "Ton aus", "Sonido desactivado", "Son coupé", "Som desligado"],
  ["Ses açık", "Sound on", "Ton an", "Sonido activado", "Son activé", "Som ligado"],
  ["Başla", "Kick off", "Anpfiff", "Comienza", "C’est parti", "Começou"],
  ["1. yarı", "1st half", "1. Halbzeit", "1.ª parte", "1re période", "1º tempo"],
  ["2. yarı", "2nd half", "2. Halbzeit", "2.ª parte", "2e période", "2º tempo"],
  ["{0}/{1} pas", "{0}/{1} passes", "{0}/{1} Pässe", "{0}/{1} pases", "{0}/{1} passes", "{0}/{1} passes"],
  ["{0}/{1} isabet", "{0}/{1} on target", "{0}/{1} aufs Tor", "{0}/{1} a puerta", "{0}/{1} cadrés", "{0}/{1} no gol"],
  ["{0}/{1} gol", "{0}/{1} goals", "{0}/{1} Tore", "{0}/{1} goles", "{0}/{1} buts", "{0}/{1} gols"],
  ["Penaltı", "Penalty", "Elfmeter", "Penalti", "Penalty", "Pênalti"],
  ["Serbest vuruş", "Free kick", "Freistoß", "Tiro libre", "Coup franc", "Tiro livre"],
  ["İkinci yarı birazdan", "Second half coming up", "Gleich geht die zweite Halbzeit los", "La segunda parte, en breve", "Seconde période dans un instant", "Segundo tempo em instantes"],
  ["Gol seç", "Choose goal", "Tor wählen", "Elegir gol", "Choisir un but", "Escolher gol"],
  ["Golü izle", "Watch goal", "Tor ansehen", "Ver gol", "Voir le but", "Ver gol"],
  ["Kuş bakışı", "Bird’s-eye view", "Vogelperspektive", "Vista aérea", "Vue aérienne", "Visão aérea"],
  ["Baştan", "From the start", "Von vorn", "Desde el inicio", "Depuis le début", "Do início"],
  ["Oynat", "Play", "Abspielen", "Reproducir", "Lire", "Reproduzir"],
  ["Kale arkası", "Behind the goal", "Hinter dem Tor", "Detrás de la portería", "Derrière le but", "Atrás do gol"],
  // Maç içi yazılar
  ["Kalecinin özel hareketi yok", "Keepers have no special move", "Torhüter haben keinen Spezialmove", "Los porteros no tienen movimiento especial", "Les gardiens n’ont pas de geste spécial", "Goleiros não têm movimento especial"],
  ["Özel hareket yalnızca Ender ve üstü oyuncularda", "Special moves are for Rare players and above", "Spezialmoves nur für Spieler ab Selten", "Movimientos especiales solo para jugadores Raros o mejores", "Gestes spéciaux réservés aux joueurs Rares et plus", "Movimentos especiais só para jogadores Raros ou acima"],
  ["Enerji yetersiz", "Not enough energy", "Nicht genug Energie", "Energía insuficiente", "Énergie insuffisante", "Energia insuficiente"],
  ["Kaleye çok uzak", "Too far from goal", "Zu weit vom Tor", "Demasiado lejos de la portería", "Trop loin du but", "Longe demais do gol"],
  ["Uygun arkadaş yok", "No teammate available", "Kein freier Mitspieler", "Ningún compañero disponible", "Aucun partenaire disponible", "Nenhum companheiro disponível"],
  ["Direk", "Post", "Pfosten", "Poste", "Poteau", "Trave"],
  ["Üst direk", "Crossbar", "Latte", "Larguero", "Transversale", "Travessão"],
  ["Taç", "Throw-in", "Einwurf", "Saque de banda", "Touche", "Lateral"],
  ["Korner", "Corner", "Ecke", "Córner", "Corner", "Escanteio"],
  ["Kale vuruşu", "Goal kick", "Abstoß", "Saque de puerta", "Sortie de but", "Tiro de meta"],
  ["Kurtarış", "Save", "Parade", "Parada", "Arrêt", "Defesa"],
  ["Çeldi", "Parried", "Abgewehrt", "Despejada", "Repoussé", "Espalmou"],
  ["Kafa vuruşu", "Header", "Kopfball", "Cabezazo", "Tête", "Cabeçada"],
  ["Barajdan döndü", "Blocked by the wall", "Von der Mauer geblockt", "Rechazado por la barrera", "Contré par le mur", "Bateu na barreira"],
  // Ekipman ve sağlık
  ["Alındı", "Bought", "Gekauft", "Comprado", "Acheté", "Comprado"],
  ["{0} için {1} altın", "{1} gold for {0}", "{1} Gold für {0}", "{1} de oro por {0}", "{1} or pour {0}", "{1} de ouro por {0}"],
  ["Ücretsiz transfer edilsin mi?", "Sign as a free transfer?", "Ablösefrei verpflichten?", "¿Fichar gratis?", "Recruter gratuitement ?", "Contratar de graça?"],
  ["{0} başarılı pas yap", "Complete {0} passes", "Spiele {0} angekommene Pässe", "Completa {0} pases", "Réussis {0} passes", "Acerte {0} passes"],
  ["En az {0} gol at", "Score at least {0} goals", "Erziele mindestens {0} Tore", "Marca al menos {0} goles", "Marque au moins {0} buts", "Marque pelo menos {0} gols"],
  ["Gol yemeden bitir", "Keep a clean sheet", "Spiele zu null", "Termina sin encajar", "Garde ta cage inviolée", "Termine sem sofrer gol"],
  ["{0} isabetli şut çek", "Hit {0} shots on target", "Gib {0} Schüsse aufs Tor ab", "Haz {0} tiros a puerta", "Cadre {0} tirs", "Acerte {0} chutes no gol"],
  ["Maçı kazan", "Win the match", "Gewinne das Spiel", "Gana el partido", "Gagne le match", "Vença a partida"],
  ["Krampon", "Boots", "Schuhe", "Botas", "Crampons", "Chuteiras"],
  ["Saç bandı", "Headband", "Haarband", "Cinta", "Bandeau", "Faixa de cabelo"],
  ["Bileklik", "Wristband", "Schweißband", "Muñequera", "Poignet", "Munhequeira"],
  ["Alev", "Flame", "Flamme", "Llama", "Flamme", "Chama"],
  ["Buz", "Ice", "Eis", "Hielo", "Glace", "Gelo"],
  ["Neon", "Neon", "Neon", "Neón", "Néon", "Neon"],
  ["Orkide", "Orchid", "Orchidee", "Orquídea", "Orchidée", "Orquídea"],
  ["Mercan", "Coral", "Koralle", "Coral", "Corail", "Coral"],
  ["Standart", "Standard", "Standard", "Estándar", "Standard", "Padrão"],
  ["Takılı", "Equipped", "Angelegt", "Equipado", "Équipé", "Equipado"],
  ["Çıkar", "Remove", "Ablegen", "Quitar", "Retirer", "Remover"],
  ["Kuşan", "Equip", "Anlegen", "Equipar", "Équiper", "Equipar"],
  ["Satın aldığın ürünü tekrar takmak ücretsiz. Her özellik en çok 100 olabilir.", "Re-equipping items you bought is free. Each attribute can be at most 100.", "Gekaufte Artikel erneut anzulegen ist kostenlos. Jedes Attribut kann höchstens 100 sein.", "Volver a equipar lo que compraste es gratis. Cada atributo llega como máximo a 100.", "Rééquiper un article acheté est gratuit. Chaque attribut est plafonné à 100.", "Reequipar itens comprados é grátis. Cada atributo vai até 100."],
  ["Ekipman mağazası", "Gear shop", "Ausrüstungsladen", "Tienda de equipamiento", "Boutique d’équipement", "Loja de equipamentos"],
  ["Tedavi", "Treatment", "Behandlung", "Curación", "Soins", "Tratamento"],
  ["Tedavi kiti", "Treatment kit", "Behandlungsset", "Kit de curación", "Kit de soins", "Kit de tratamento"],
  ["Sakatlığı gider", "Heals the injury", "Heilt die Verletzung", "Cura la lesión", "Soigne la blessure", "Cura a lesão"],
  ["Enerji içeceği", "Energy drink", "Energydrink", "Bebida energética", "Boisson énergétique", "Energético"],
  ["Kondisyonu %100 yap", "Restore fitness to 100%", "Kondition auf 100 % bringen", "Recupera la forma al 100 %", "Remet la condition à 100 %", "Recupera a condição para 100%"],
  ["Tedavi paketi", "Treatment pack", "Behandlungspaket", "Paquete de curación", "Pack de soins", "Pacote de tratamento"],
  ["Enerji paketi", "Energy pack", "Energiepaket", "Paquete de energía", "Pack d’énergie", "Pacote de energia"],
  ["Stok {0}", "Stock {0}", "Vorrat {0}", "Stock {0}", "Stock {0}", "Estoque {0}"],
  ["Paket içeriğini Kadro’da seçtiğin futbolcuya uygulayabilirsin.", "You can use pack items on the player you pick in Squad.", "Du kannst den Inhalt beim Spieler anwenden, den du im Kader wählst.", "Puedes usar el contenido con el jugador que elijas en Plantilla.", "Tu peux utiliser le contenu sur le joueur choisi dans Effectif.", "Você pode usar o conteúdo no jogador escolhido no Elenco."],
  ["Sağlık paketleri", "Health packs", "Gesundheitspakete", "Paquetes de salud", "Packs santé", "Pacotes de saúde"],
  ["Kondisyon tam", "Fully fit", "Voll fit", "En plena forma", "En pleine forme", "Condição total"],
  ["Önce paket aç", "Open a pack first", "Öffne zuerst ein Paket", "Abre primero un paquete", "Ouvre d’abord un pack", "Abra um pacote antes"],
  ["Çantana {0} adet {1} eklendi.", "Added {0} × {1} to your bag.", "{0} × {1} zur Tasche hinzugefügt.", "Se añadieron {0} × {1} a tu bolsa.", "{0} × {1} ajouté(s) à ton sac.", "{0} × {1} adicionados à sua bolsa."],
  ["{0} tekrar oynayabilir.", "{0} can play again.", "{0} kann wieder spielen.", "{0} puede volver a jugar.", "{0} peut rejouer.", "{0} pode jogar de novo."],
  ["Çantanda {0} adet var", "You have {0} in your bag", "Du hast {0} in der Tasche", "Tienes {0} en tu bolsa", "Tu en as {0} dans ton sac", "Você tem {0} na bolsa"],
  ["Tamam", "OK", "OK", "Vale", "OK", "OK"],
  // Kayıt uyarıları
  ["Kayıt başka sekmede değişti. Sayfayı yenile.", "The save changed in another tab. Reload the page.", "Der Spielstand wurde in einem anderen Tab geändert. Lade die Seite neu.", "La partida cambió en otra pestaña. Recarga la página.", "La sauvegarde a changé dans un autre onglet. Recharge la page.", "O save mudou em outra aba. Recarregue a página."],
  ["Önceki sürüm yedeklenemedi. Tarayıcıda alan aç.", "Couldn’t back up the previous version. Free up browser storage.", "Die vorherige Version konnte nicht gesichert werden. Gib Browserspeicher frei.", "No se pudo copiar la versión anterior. Libera espacio en el navegador.", "Impossible de sauvegarder la version précédente. Libère de l’espace dans le navigateur.", "Não foi possível salvar a versão anterior. Libere espaço no navegador."],
  ["Kaydedilemedi. Tarayıcıda alan aç ve tekrar dene.", "Couldn’t save. Free up browser storage and try again.", "Speichern nicht möglich. Gib Browserspeicher frei und versuche es erneut.", "No se pudo guardar. Libera espacio en el navegador e inténtalo de nuevo.", "Échec de l’enregistrement. Libère de l’espace et réessaie.", "Não foi possível salvar. Libere espaço e tente de novo."],
  ["Kaydedilemedi", "Couldn’t save", "Speichern fehlgeschlagen", "No se pudo guardar", "Échec de l’enregistrement", "Não foi possível salvar"],
  ["Bu yuvada henüz yedek yok.", "No backup in this slot yet.", "In diesem Platz gibt es noch keine Sicherung.", "Aún no hay copia en esta ranura.", "Pas encore de sauvegarde dans cet emplacement.", "Ainda não há backup neste espaço."],
  ["{0} maç. Bu yedeğe dönülsün mü?", "{0} matches. Restore this backup?", "{0} Spiele. Diese Sicherung laden?", "{0} partidos. ¿Volver a esta copia?", "{0} matchs. Revenir à cette sauvegarde ?", "{0} jogos. Voltar a este backup?"],
  ["Yedek yüklenemedi. Kaydı kontrol et.", "Couldn’t load the backup. Check the save.", "Sicherung konnte nicht geladen werden. Prüfe den Spielstand.", "No se pudo cargar la copia. Revisa la partida.", "Impossible de charger la sauvegarde. Vérifie le fichier.", "Não foi possível carregar o backup. Verifique o save."],
  ["Kayıt okunamadı. Yeni kariyer açmadan önce önceki kaydı dene.", "Couldn’t read the save. Try the previous save before starting a new career.", "Spielstand nicht lesbar. Versuche den vorherigen Stand, bevor du eine neue Karriere startest.", "No se pudo leer la partida. Prueba la anterior antes de empezar otra carrera.", "Sauvegarde illisible. Essaie la précédente avant une nouvelle carrière.", "Não foi possível ler o save. Tente o anterior antes de começar outra carreira."],
  ["Kariyer okunamadı. Önceki kaydı dene.", "Couldn’t read the career. Try the previous save.", "Karriere nicht lesbar. Versuche den vorherigen Stand.", "No se pudo leer la carrera. Prueba la partida anterior.", "Carrière illisible. Essaie la sauvegarde précédente.", "Não foi possível ler a carreira. Tente o save anterior."],
  // Futbolcu stüdyosu
  ["Çevik", "Agile", "Wendig", "Ágil", "Agile", "Ágil"],
  ["Güçlü", "Strong", "Kräftig", "Fuerte", "Puissant", "Forte"],
  ["Uzun", "Tall", "Groß", "Alto", "Grand", "Alto"],
  ["Dikenli", "Spiky", "Stachelig", "De punta", "Hérissés", "Espetado"],
  ["Örgü", "Braids", "Zöpfe", "Trenzas", "Tresses", "Tranças"],
  ["Kıvırcık", "Curly", "Lockig", "Rizado", "Bouclés", "Cacheado"],
  ["Yana taralı", "Side part", "Seitenscheitel", "Raya al lado", "Raie sur le côté", "Repartido de lado"],
  ["Kısa", "Short", "Kurz", "Corto", "Courts", "Curto"],
  ["Topuz", "Bun", "Dutt", "Moño", "Chignon", "Coque"],
  ["İbik", "Mohawk", "Irokese", "Cresta", "Crête", "Moicano"],
  ["Saçsız", "Bald", "Glatze", "Calvo", "Chauve", "Careca"],
  ["Mevki ve forma", "Position and number", "Position und Trikot", "Posición y dorsal", "Poste et numéro", "Posição e camisa"],
  ["Başlangıç özellikleri", "Starting attributes", "Startwerte", "Atributos iniciales", "Attributs de départ", "Atributos iniciais"],
  ["Öne çıkan yüzler", "Featured faces", "Empfohlene Gesichter", "Caras destacadas", "Visages en vedette", "Rostos em destaque"],
  ["Yıldız {0}", "Star {0}", "Star {0}", "Estrella {0}", "Étoile {0}", "Estrela {0}"],
  ["Yüz profili", "Face profile", "Gesichtsprofil", "Perfil facial", "Profil du visage", "Perfil do rosto"],
  ["Ten tonu", "Skin tone", "Hautton", "Tono de piel", "Teint", "Tom de pele"],
  ["Vücut", "Body", "Körper", "Cuerpo", "Corps", "Corpo"],
  ["Saç modeli", "Hairstyle", "Frisur", "Peinado", "Coiffure", "Penteado"],
  ["Saç ve sakal rengi", "Hair and beard colour", "Haar- und Bartfarbe", "Color de pelo y barba", "Couleur des cheveux et de la barbe", "Cor do cabelo e da barba"],
  ["İlk görünüme dön", "Reset look", "Aussehen zurücksetzen", "Restaurar aspecto", "Revenir au look initial", "Voltar ao visual inicial"],
  ["Yüz ve stil için tam 3D önizleme WebGL gerektirir.", "Full 3D preview of face and style needs WebGL.", "Die volle 3D-Vorschau von Gesicht und Stil braucht WebGL.", "La vista 3D completa de cara y estilo requiere WebGL.", "L’aperçu 3D complet du visage et du style nécessite WebGL.", "A prévia 3D completa de rosto e estilo exige WebGL."],
  ["Sahada kayıtlı özel model etkin.", "A saved custom model is active on the pitch.", "Ein gespeichertes eigenes Modell ist auf dem Platz aktiv.", "Hay un modelo personalizado guardado activo en el campo.", "Un modèle personnalisé enregistré est actif sur le terrain.", "Um modelo personalizado salvo está ativo em campo."],
  ["Çevirmek için futbolcuyu sürükle", "Drag the player to rotate", "Ziehe den Spieler zum Drehen", "Arrastra al jugador para girarlo", "Glisse le joueur pour le faire pivoter", "Arraste o jogador para girar"],
  ["Sakatlık yok", "No injury", "Keine Verletzung", "Sin lesión", "Pas de blessure", "Sem lesão"],
  ["Profil {0}", "Profile {0}", "Profil {0}", "Perfil {0}", "Profil {0}", "Perfil {0}"],
  ["{0} yeteneği: {1}", "{0}'s skill: {1}", "Fähigkeit von {0}: {1}", "Habilidad de {0}: {1}", "Compétence de {0} : {1}", "Habilidade de {0}: {1}"],
  ["Bu oyuncunun özel yeteneği yok", "This player has no special skill", "Dieser Spieler hat keine Spezialfähigkeit", "Este jugador no tiene habilidad especial", "Ce joueur n'a pas de compétence spéciale", "Este jogador não tem habilidade especial"],
  ["Telefonu yan çevir", "Turn your phone sideways", "Drehe dein Handy quer", "Gira el teléfono", "Tourne ton téléphone", "Vire o celular"],
  ["Volley yatay ekranda oynanır.", "Volley is played in landscape.", "Volley wird im Querformat gespielt.", "Volley se juega en horizontal.", "Volley se joue en paysage.", "Volley é jogado na horizontal."],
  ["Pres", "Press", "Pressing", "Presión", "Presse", "Pressão"],
  ["Özel yetenek", "Special skill", "Spezialfähigkeit", "Habilidad especial", "Compétence spéciale", "Habilidade especial"],
  // Tekil biçimler
  ["1 galibiyet", "1 win", "1 Sieg", "1 victoria", "1 victoire", "1 vitória"],
  ["1 beraberlik", "1 draw", "1 Unentschieden", "1 empate", "1 nul", "1 empate"],
  ["1 yenilgi", "1 loss", "1 Niederlage", "1 derrota", "1 défaite", "1 derrota"],
  ["1 pas", "1 pass", "1 Pass", "1 pase", "1 passe", "1 passe"],
  ["1 şut", "1 shot", "1 Schuss", "1 tiro", "1 tir", "1 chute"],
  ["1 kurtarış", "1 save", "1 Parade", "1 parada", "1 arrêt", "1 defesa"],
  ["1 müdahale", "1 tackle", "1 Tackling", "1 entrada", "1 tacle", "1 desarme"],
];

let LANG = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem('superayak') || '{}').lang;
    if (LANGS.some(([code]) => code === saved)) return saved;
  } catch (e) {}
  // İlk açılış: tarayıcı Türkçe değilse İngilizce.
  return /^tr\b/i.test(navigator.language || '') ? 'tr' : 'en';
})();
const I18N = {},
  I18N_IDX = Object.fromEntries(LANGS.map(([code], i) => [code, i]));
const i18nNorm = (s) => s.toLocaleLowerCase('tr').replace(/\s+/g, ' ');
function i18nBuild() {
  LANGS.forEach(([code], i) => {
    if (!i) return;
    const map = (I18N[code] = new Map());
    for (const row of I18N_ROWS) if (row[i]) map.set(i18nNorm(row[0]), { key: row[0], text: row[i] });
  });
}
i18nBuild();
const i18nCache = new Map(),
  i18nMiss = new Set();
const i18nUpper = (s) => s.toLocaleUpperCase(LANG);
function i18nCase(src, out) {
  const letters = src.replace(/[^\p{L}]/gu, '');
  if (letters.length > 1 && letters === letters.toLocaleUpperCase('tr') && letters !== letters.toLocaleLowerCase('tr'))
    return i18nUpper(out);
  const first = src.match(/\p{L}/u)?.[0],
    at = out.search(/\p{L}/u);
  if (!first || at < 0) return out;
  const head = out[at];
  const cased =
    first === first.toLocaleUpperCase('tr')
      ? head.toLocaleUpperCase(LANG)
      : LANG === 'de'
        ? head
        : head.toLocaleLowerCase(LANG);
  return out.slice(0, at) + cased + out.slice(at + 1);
}
const i18nFill = (s, args) => s.replace(/\{(\d)\}/g, (m, i) => (args[i] ?? m));
const I18N_NUM = /[+-]?%?\d+(?:[.,]\d+)?/g;
// Tek parçanın çevirisi: tam eşleşme, sayılı kalıp, sondaki noktalama ya da baştaki/sondaki sayı ayrılarak.
function i18nPiece(t) {
  const map = I18N[LANG];
  if (!map || !/\p{L}{2}/u.test(t)) return t;
  let v = map.get(i18nNorm(t));
  if (v) return v.key === t ? v.text : i18nCase(t, v.text);
  const nums = [];
  const key = t.replace(I18N_NUM, (n) => '{' + (nums.push(n) - 1) + '}');
  if (nums.length && (v = map.get(i18nNorm(key)))) return i18nFill(v.key === key ? v.text : i18nCase(key, v.text), nums);
  const end = t.match(/^(.*?)([!?.…:]+)$/s);
  if (end && /\p{L}/u.test(end[1])) {
    const inner = i18nPiece(end[1]);
    if (inner != null) return inner + end[2];
  }
  const edge = t.match(/^([+-]?%?\d+(?:[.,]\d+)?\.?\s+)?(.*?)(\s+[+-]?%?\d+(?:[.,]\d+)?)?$/s);
  if (edge && (edge[1] || edge[3]) && edge[2]) {
    const inner = i18nPiece(edge[2]);
    if (inner != null) return (edge[1] || '') + inner + (edge[3] || '');
  }
  return null;
}
// Önce güçlü ayraçlar ('·', satır sonu, geniş boşluk), parça bulunamazsa zayıf ayraçlar (':', '/', '→', '›' ...).
const I18N_SEP = [/(\s*[·•|]\s*|\u3000+|\s{2,}|\s*\n\s*)/, /(\s*[›»→↗▶←↻✓★✚]\s*|\s+[\/×]\s+|:\s+|\s+[–—-]\s+|,\s+)/];
function i18nSplit(text, level) {
  const got = i18nPiece(text);
  if (got != null) return got;
  if (level >= I18N_SEP.length) {
    if (/\p{L}{2}/u.test(text)) i18nMiss.add(text);
    return text;
  }
  const parts = text.split(I18N_SEP[level]);
  if (parts.length === 1) return i18nSplit(text, level + 1);
  return parts.map((part, i) => (i % 2 || !part ? part : i18nSplit(part, level ? level + 1 : 0))).join('');
}
const i18nPct = (s) => s.replace(/%(\d+(?:[.,]\d+)?)/g, LANG === 'en' || LANG === 'pt' ? '$1%' : '$1 %');
function trText(s) {
  if (LANG === 'tr' || s == null) return s;
  s = String(s);
  let out = i18nCache.get(s);
  if (out != null) return out;
  if (!/\p{L}/u.test(s)) out = i18nPct(s);
  else {
    const lead = s.match(/^\s*/)[0],
      body = s.trim(),
      tail = s.slice(lead.length + body.length);
    // Türkçe '%57' yazımını dile göre çevir.
    out = i18nPct(lead + i18nSplit(body, 0) + tail);
  }
  if (i18nCache.size > 4000) i18nCache.clear();
  i18nCache.set(s, out);
  return out;
}
// Koddan açıkça çeviri: tr('Hafta {0}', 5). Tabloda yoksa Türkçe kalıp kullanılır.
function tr(key, ...args) {
  if (LANG === 'tr') return i18nFill(key, args);
  const v = I18N[LANG]?.get(i18nNorm(key));
  if (v) return i18nFill(v.key === key ? v.text : i18nCase(key, v.text), args);
  return args.length ? i18nFill(key, args) : trText(key);
}

/* ---------- sayfadaki yazılar ---------- */
const I18N_ATTRS = ['title', 'aria-label', 'alt', 'placeholder'];
const i18nSrc = new WeakMap();
function i18nTextNode(n) {
  const p = n.parentNode;
  if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'NOSCRIPT' || p.closest?.('[translate=no]')) return;
  const keyed = p.closest?.('[data-i18n]');
  if (keyed) return i18nKeyed(keyed);
  const rec = i18nSrc.get(n),
    data = n.data;
  if (rec && rec.out === data && rec.lang === LANG) return;
  const src = rec && rec.out === data ? rec.src : data;
  const out = trText(src);
  i18nSrc.set(n, { src, out, lang: LANG });
  if (out !== data) n.data = out;
}
function i18nAttr(el, name) {
  if (!el.hasAttribute(name) || el.closest('[translate=no]')) return;
  let recs = i18nSrc.get(el);
  if (!recs) i18nSrc.set(el, (recs = {}));
  const rec = recs[name],
    val = el.getAttribute(name);
  if (rec && rec.out === val && rec.lang === LANG) return;
  const src = rec && rec.out === val ? rec.src : val;
  const out = trText(src);
  recs[name] = { src, out, lang: LANG };
  if (out !== val) el.setAttribute(name, out);
}
// index.html: data-i18n taşıyan öğenin yazısı anahtardır. Kod yazıyı değiştirirse öğe otomatik çeviriye geçer.
const i18nKeyOut = new WeakMap();
function i18nKeyed(el) {
  const now = el.textContent.trim(),
    key = el.dataset.i18n || (el.dataset.i18n = now);
  if (now !== key && now !== i18nKeyOut.get(el)) {
    el.removeAttribute('data-i18n');
    for (const n of el.childNodes) if (n.nodeType === 3) i18nTextNode(n);
    return;
  }
  const out = tr(key);
  i18nKeyOut.set(el, out);
  if (now !== out) el.textContent = out;
}
function i18nWalk(root) {
  if (!root) return;
  if (root.nodeType === 3) return i18nTextNode(root);
  if (root.nodeType !== 1 && root.nodeType !== 11) return;
  if (root.nodeType === 1) {
    if (root.matches('[data-i18n]')) i18nKeyed(root);
    for (const a of I18N_ATTRS) i18nAttr(root, a);
  }
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeType === 3) i18nTextNode(n);
    else {
      if (n.hasAttribute('data-i18n')) i18nKeyed(n);
      for (const a of I18N_ATTRS) if (n.hasAttribute(a)) i18nAttr(n, a);
    }
  }
}
const i18nObserver = new MutationObserver((list) => {
  if (LANG === 'tr') return;
  for (const m of list) {
    if (m.type === 'characterData') i18nTextNode(m.target);
    else if (m.type === 'attributes') i18nAttr(m.target, m.attributeName);
    else for (const n of m.addedNodes) i18nWalk(n);
  }
});
// Dil değişince ekranı yeniden çizecek fonksiyonlar (ör. menü, ayarlar, kariyer).
const i18nRedraw = [];
function setLang(code) {
  if (!LANGS.some(([c]) => c === code)) code = 'tr';
  LANG = code;
  i18nCache.clear();
  document.documentElement.lang = code;
  if (typeof CFG === 'object') CFG.lang = code;
  i18nWalk(document.body);
  for (const redraw of i18nRedraw)
    try {
      redraw();
    } catch (e) {
      console.warn('Dil değişiminde yeniden çizim', e);
    }
}
for (const name of ['alert', 'confirm', 'prompt']) {
  const native = window[name];
  window[name] = (msg, ...rest) => native.call(window, trText(String(msg ?? '')), ...rest);
}
document.documentElement.lang = LANG;
i18nWalk(document.body);
i18nObserver.observe(document.body, {
  subtree: true,
  childList: true,
  characterData: true,
  attributes: true,
  attributeFilter: I18N_ATTRS,
});
