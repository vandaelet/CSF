/* =====================================================================
   Schaakatelier · lessen
   niveau 0 = startcursus ‘Van de zetten naar je eerste plan’ (voor wie enkel de zetten kent)
   niveau 1–6 = lessen per niveau
   Soorten oefeningen:
     puzzel      puzzels uit puzzels.js met dit thema en niveau (de site kiest ze)
     keuze       meerkeuzevraag bij een stelling
     dreiging    ‘Wat dreigt je tegenstander?’ (de schaakcomputer zoekt het antwoord)
     onbeschermd ‘Klik op al je stukken die onbeschermd staan’ (de site rekent het uit)
     eindspel    speel de stelling uit tegen de computer en zet mat
     zet         vind de beste zet (gecontroleerd met de schaakcomputer in test/schaak.js)
   ===================================================================== */
window.SCHAAK_LESSEN = [
  /* ---------------- startcursus ---------------- */
  { id: "s0", niveau: 0, titel: "De zetten: wat kan elk stuk?",
    tekst: "<p><b>Zo zet je het bord klaar.</b> Leg het bord zo dat er <b>rechtsonder een licht veld</b> ligt. Op de eerste rij staan van links naar rechts: toren, paard, loper, dame, koning, loper, paard, toren. Op de tweede rij staan de pionnen. Zwart staat er precies tegenover: <b>dame tegenover dame en koning tegenover koning</b>.</p><p>Ezelsbruggetje: <b>de dame staat op haar eigen kleur</b>. De witte dame staat op een licht veld (d1), de zwarte dame op een donker veld (d8).</p><p>Elk stuk zet op zijn eigen manier. Probeer ze hier één voor één uit: pak met het stuk alle ★ sterren, in zo weinig mogelijk zetten.</p><ul><li><b>Toren</b>: rechtdoor, zo ver als hij wil (horizontaal of verticaal).</li><li><b>Loper</b>: schuin, zo ver als hij wil. Hij blijft altijd op dezelfde kleur.</li><li><b>Dame</b>: zoals een toren én een loper samen. Het sterkste stuk.</li><li><b>Koning</b>: één veld in elke richting.</li><li><b>Paard</b>: een ‘L’: twee velden rechtdoor en één opzij. Het paard mag over andere stukken springen.</li><li><b>Pion</b>: één veld vooruit (vanaf de beginrij mag hij twee). Hij slaat schuin vooruit.</li></ul><p>Daarna oefen je de drie <b>speciale zetten</b>: de rokade (koning en toren tegelijk), en passant en promotie.</p>",
    oefeningen: [
      { soort: "keuze", fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", vraag: "Dit is de beginopstelling. Op welk veld staat de witte dame?", opties: ["d1: op een licht veld, haar eigen kleur", "e1: naast de toren", "d8"], juist: 0, uitleg: "De witte dame staat op d1, een licht veld. De koning staat ernaast op e1." },
      { soort: "keuze", fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", vraag: "Wat staat er tegenover de witte koning (e1)?", opties: ["De zwarte koning (e8)", "De zwarte dame", "Een zwarte toren"], juist: 0, uitleg: "Koning staat tegenover koning, dame tegenover dame." },
      { soort: "keuze", vraag: "Hoe leg je het bord voor je neer?", opties: ["Met een licht veld rechtsonder", "Met een donker veld rechtsonder", "Dat maakt niet uit"], juist: 0, uitleg: "Onthoud: ‘licht rechts’. Dan staat alles goed." },
      { soort: "sterren", stuk: "r", van: "a1", sterren: ["a5", "e5", "e8"], best: 3, vraag: "De toren: pak alle sterren.", uitleg: "De toren gaat rechtdoor, zo ver als hij wil." },
      { soort: "sterren", stuk: "b", van: "c1", sterren: ["e3", "g5", "d8"], best: 3, vraag: "De loper: pak alle sterren.", uitleg: "De loper gaat schuin en blijft op zijn kleur." },
      { soort: "sterren", stuk: "q", van: "d1", sterren: ["d5", "h5", "h1", "a8"], best: 4, vraag: "De dame: pak alle sterren.", uitleg: "De dame gaat rechtdoor én schuin." },
      { soort: "sterren", stuk: "k", van: "e1", sterren: ["e3", "f4", "g3"], best: 4, vraag: "De koning: pak alle sterren.", uitleg: "De koning zet één veld in elke richting." },
      { soort: "sterren", stuk: "n", van: "g1", sterren: ["f3", "e5", "c6"], best: 3, vraag: "Het paard: pak alle sterren.", uitleg: "Het paard springt in een L: twee rechtdoor, één opzij." },
      { soort: "sterren", stuk: "p", van: "e2", sterren: ["e4", "e5", "e6"], best: 3, vraag: "De pion: pak alle sterren.", uitleg: "Vanaf zijn beginrij mag de pion twee velden vooruit, daarna één." },
      { soort: "zet", fen: "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1", oplossing: ["e1g1"], vraag: "Rokeer kort: zet je koning twee velden naar de toren op h1.", uitleg: "Zo rokeer je: de koning gaat twee velden opzij en de toren springt over hem heen. Dat mag alleen als koning en toren nog niet bewogen hebben, er niets tussen staat en je koning niet schaak staat of door een aangevallen veld moet.", fout: "Klik op je koning (e1) en dan op g1." },
      { soort: "zet", fen: "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1", oplossing: ["e1c1"], vraag: "Rokeer nu lang: naar de kant van de dame.", uitleg: "Lange rokade: de koning gaat naar c1, de toren van a1 naar d1.", fout: "Klik op je koning (e1) en dan op c1." },
      { soort: "keuze", fen: "r3k2r/pppp1ppp/8/8/1b6/8/PPP2PPP/R3K2R w KQkq - 0 1", vraag: "Wit staat schaak door de loper op b4. Mag wit nu rokeren?", opties: ["Ja", "Nee: wie schaak staat, mag niet rokeren"], juist: 1, uitleg: "Je mag niet rokeren als je schaak staat. Los eerst het schaak op." },
      { soort: "zet", fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", vorige: "d7d5", oplossing: ["e5d6"], vraag: "Zwart speelde net d7–d5, naast jouw pion. Sla hem ‘en passant’.", uitleg: "En passant: je pion slaat schuin naar d6, alsof de zwarte pion maar één veld had gezet. Dat mag alleen meteen, in de zet erna.", fout: "Klik op je pion (e5) en dan schuin op d6." },
      { soort: "zet", fen: "4k3/P7/8/8/8/8/8/4K3 w - - 0 1", oplossing: ["a7a8q"], vraag: "Je pion staat bijna aan de overkant. Laat hem promoveren tot een dame.", uitleg: "Promotie: je pion wordt een dame (of toren, loper, paard). Meestal kies je de dame.", fout: "Zet de pion naar a8 en kies de dame." },
      { soort: "keuze", fen: "3R2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 1 1", vraag: "Zwart is aan zet. Wat is dit?", opties: ["Schaak: de koning kan nog weg", "Mat: de koning staat schaak en kan nergens heen", "Pat"], juist: 1, uitleg: "De koning staat schaak en kan niet weg, niets kan ertussen en niemand kan de toren slaan: mat. Wit wint." }
    ] },
  { id: "s1", niveau: 0, titel: "Denk vóór je zet: de 3 vragen",
    tekst: "<p>De meeste beginners spelen ‘maar wat’. Ze kijken alleen naar hun eigen plan. Sterke spelers stellen zich vóór <b>elke</b> zet drie vragen:</p><ol><li><b>Wat dreigt mijn tegenstander?</b> Waarom speelde hij die laatste zet?</li><li><b>Wat staat er onbeschermd?</b> Bij mij en bij hem.</li><li><b>Welke zetten geven schaak, slaan iets of dreigen iets?</b> Bekijk die eerst.</li></ol><p>Pas daarna kies je je zet. Het voelt eerst traag, maar na een week gaat het vanzelf. Je wint dan al van de meeste spelers die ‘maar wat’ doen.</p>",
    oefeningen: [
      { soort: "dreiging", fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3", vraag: "Wit speelde net Dh5. Wat dreigt wit? Klik op het veld waar wit naartoe wil." },
      { soort: "dreiging", fen: "rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3", vraag: "Wit speelde net Pc3. Wat valt dat paard aan? Klik op het veld." },
      { soort: "puzzel", thema: "hangend", niveau: [1], aantal: 2, vraag: "Vraag 2 en 3: staat er iets onbeschermd? Win het." }
    ] },
  { id: "s2", niveau: 0, titel: "Wat is elk stuk waard?",
    tekst: "<p>Niet elk stuk is evenveel waard. Onthoud deze punten:</p><table class=\"waarde\"><tr><td><img src=\"stukken/wP.svg\" alt=\"\">pion</td><td>1</td></tr><tr><td><img src=\"stukken/wN.svg\" alt=\"\">paard</td><td>3</td></tr><tr><td><img src=\"stukken/wB.svg\" alt=\"\">loper</td><td>3</td></tr><tr><td><img src=\"stukken/wR.svg\" alt=\"\">toren</td><td>5</td></tr><tr><td><img src=\"stukken/wQ.svg\" alt=\"\">dame</td><td>9</td></tr><tr><td><img src=\"stukken/wK.svg\" alt=\"\">koning</td><td>onbetaalbaar</td></tr></table><p>Een ruil is goed als je meer punten wint dan je verliest. Je loper (3) geven voor een toren (5)? Doen! Je dame (9) geven voor een paard (3)? Nooit, tenzij je daarna mat zet.</p>",
    oefeningen: [
      { soort: "keuze", vraag: "Je kan met je toren een paard slaan. Daarna slaat je tegenstander je toren. Is dat een goede ruil?", opties: ["Ja: ik win 3 punten", "Nee: ik geef 5 punten en krijg er maar 3", "Het maakt niet uit"], juist: 1, uitleg: "Je toren (5) is meer waard dan een paard (3). Je verliest 2 punten." },
      { soort: "keuze", vraag: "Wat is meer waard: twee lopers of één toren?", opties: ["Twee lopers (3 + 3 = 6)", "Eén toren (5)", "Evenveel"], juist: 0, uitleg: "Twee lopers zijn samen 6 punten, een toren 5." },
      { soort: "keuze", fen: "r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq - 0 3", vraag: "Zwart aan zet. Je kan de pion op d4 slaan. Waarmee doe je dat het best?", opties: ["Met de pion: exd4", "Met de dame: Dh4 en later Dxd4", "Niet slaan: h6"], juist: 0, uitleg: "Sla met je minst waardevolle stuk: de pion. Dan riskeer je niets." }
    ] },
  { id: "s3", niveau: 0, titel: "Een goede start: 3 regels",
    tekst: "<p>Voor de eerste tien zetten volg je drie eenvoudige regels:</p><ol><li><b>Neem het midden.</b> Zet een pion op e4 of d4 (met zwart: e5 of d5).</li><li><b>Breng je paarden en lopers naar buiten</b> vóór je dame. Een dame die te vroeg komt, wordt weggejaagd.</li><li><b>Rokeer vroeg.</b> Zo staat je koning veilig en komt je toren in het spel.</li></ol><p>Zet ook niet twee keer met hetzelfde stuk in de opening, tenzij het moet.</p>",
    oefeningen: [
      { soort: "keuze", fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", vraag: "Wit aan zet. Welke zet volgt de regels het best?", opties: ["Pf3: een paard naar buiten, en het valt de pion op e5 aan", "Dh5: de dame meteen naar voren", "h4: een randpion", "Ke2: de koning naar voren"], juist: 0, uitleg: "Pf3 ontwikkelt een stuk én valt iets aan. De dame komt later." },
      { soort: "keuze", fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", vraag: "Wit aan zet. Wat is een goede zet?", opties: ["0-0: rokeren", "Tg1", "a4", "Kf1"], juist: 0, uitleg: "Je paard en loper staan al buiten. Rokeer nu: je koning staat veilig." },
      { soort: "keuze", fen: "rnbqkbnr/ppp2ppp/8/3pp3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3", vraag: "Wit aan zet. Welke zet volgt de regels het best?", opties: ["Pc3: nog een stuk naar buiten", "Pg5: hetzelfde paard nog eens", "Dh5", "g4"], juist: 0, uitleg: "Breng een nieuw stuk naar buiten in plaats van hetzelfde stuk twee keer te zetten." }
    ] },
  { id: "s4", niveau: 0, titel: "Laat niets hangen",
    tekst: "<p>Een stuk ‘hangt’ als je tegenstander het kan slaan en jij het niet terug kan slaan. De meeste partijen tussen beginners worden zo beslist.</p><p>Doe na elke zet van je tegenstander deze controle: <b>welke stukken van mij worden aangevallen?</b> Wordt een stuk aangevallen en niet verdedigd, zet het dan weg of verdedig het.</p>",
    oefeningen: [
      { soort: "onbeschermd", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 4", kleur: "w", vraag: "Hier is niets aan de hand: klik op ‘Klaar’ als je geen enkel wit stuk ziet dat hangt." },
      { soort: "onbeschermd", fen: "rnbqkb1r/ppp2ppp/3p1n2/4p3/2B1P1Q1/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4", kleur: "w", vraag: "Wit aan zet. Klik op alle witte stukken die zwart nu gratis kan slaan. Klik daarna op ‘Klaar’." },
      { soort: "puzzel", thema: "hangend", niveau: [1, 2], aantal: 3, vraag: "Je tegenstander liet iets hangen. Pak het." }
    ] },
  { id: "s5", niveau: 0, titel: "Je eerste plan: mat zetten",
    tekst: "<p>Mat zetten met een dame en een koning is het eerste plan dat elke schaker moet kennen:</p><ol><li><b>Duw de koning naar de rand.</b> Zet je dame een paardensprong van de vijandelijke koning. Zo maak je zijn vak kleiner.</li><li><b>Haal je eigen koning erbij.</b> Alleen kan de dame geen mat zetten.</li><li><b>Pas op voor pat!</b> Laat de vijandelijke koning altijd minstens één vrij veld, tot je mat zet.</li></ol>",
    oefeningen: [
      { soort: "puzzel", thema: "mat1", niveau: [1, 2], aantal: 2, vraag: "Zet mat in één zet." },
      { soort: "eindspel", fen: "8/8/8/4k3/8/8/8/4K2Q w - - 0 1", maxZetten: 25, vraag: "Zet mat met je dame en je koning. Je hebt 25 zetten." }
    ] },

  /* ---------------- niveau 1 ---------------- */
  { id: "n1a", niveau: 1, titel: "Mat in één",
    tekst: "<p>Kijk eerst naar <b>alle schaakzetten</b>. Een van die zetten kan mat zijn. Stel je bij elke schaakzet de vraag: kan de koning wegvluchten, kan iets ertussen, kan iemand de aanvaller slaan?</p>",
    oefeningen: [{ soort: "puzzel", thema: "mat1", niveau: [1, 2], aantal: 4, vraag: "Zet mat in één zet." }] },
  { id: "n1b", niveau: 1, titel: "Gratis stukken",
    tekst: "<p>Bekijk na elke zet van je tegenstander welke van zijn stukken <b>niet verdedigd</b> zijn. Kan je zo’n stuk slaan? Controleer eerst of je eigen stuk daarna niet gewoon wordt teruggeslagen.</p>",
    oefeningen: [{ soort: "puzzel", thema: "hangend", niveau: [1, 2], aantal: 4, vraag: "Win materiaal." }] },
  { id: "n1c", niveau: 1, titel: "Mat op de achterste rij",
    tekst: "<p>Na het rokeren staat de koning vaak achter drie pionnen. Dat is veilig, maar het heeft een gevaar: als een toren of dame op de achterste rij komt, kan de koning nergens heen. Geef je koning daarom op tijd een ‘luchtgat’ (bv. h3 of g3).</p>",
    oefeningen: [{ soort: "puzzel", thema: "achterste-rij", niveau: [1, 2, 3], aantal: 3, vraag: "Zet mat op de achterste rij." }] },

  /* ---------------- niveau 2 ---------------- */
  { id: "n2a", niveau: 2, titel: "De vork: twee aanvallen tegelijk",
    tekst: "<p>Een <b>vork</b> is één zet die twee stukken tegelijk aanvalt. Je tegenstander kan er maar één redden. Paarden zijn de koningen van de vork, maar elk stuk kan het. Extra sterk: een vork met <b>schaak</b>.</p>",
    oefeningen: [{ soort: "puzzel", thema: "vork", niveau: [2, 3, 4], aantal: 4, vraag: "Vind de vork en win materiaal." }] },
  { id: "n2b", niveau: 2, titel: "Schaak met een bedoeling",
    tekst: "<p>Een schaakzet dwingt je tegenstander om te reageren. Daardoor heeft hij geen tijd om zijn stukken te redden. Gebruik dat: geef schaak <b>en</b> val tegelijk iets aan.</p>",
    oefeningen: [{ soort: "puzzel", thema: "schaak", niveau: [2, 3, 4], aantal: 4, vraag: "Begin met een schaakzet en win materiaal." }] },
  { id: "n2c", niveau: 2, titel: "Ruilen of niet?",
    tekst: "<p>Tel bij een ruil de aanvallers en de verdedigers. Begin met slaan met je <b>minst waardevolle</b> stuk. Heb je meer aanvallers dan hij verdedigers, dan win je het stuk.</p>",
    oefeningen: [
      { soort: "keuze", vraag: "Een pion van je tegenstander wordt aangevallen door jouw paard en jouw toren. Hij verdedigt hem met één loper. Wat doe je?", opties: ["Sla eerst met het paard", "Sla eerst met de toren", "Niets"], juist: 0, uitleg: "Sla eerst met je goedkoopste stuk. Slaat de loper terug, dan sla je met je toren: je wint een pion." },
      { soort: "puzzel", thema: "", niveau: [2], aantal: 3, vraag: "Win materiaal." }
    ] },

  /* ---------------- niveau 3 ---------------- */
  { id: "n3a", niveau: 3, titel: "Mat in twee",
    tekst: "<p>Bij mat in twee mag je tegenstander één keer antwoorden. Zoek eerst een zet die hem <b>dwingt</b>: een schaakzet of een offer dat hij moet aannemen. Bekijk daarna elke verdediging.</p>",
    oefeningen: [{ soort: "puzzel", thema: "mat", niveau: [3, 4], aantal: 4, vraag: "Zet mat in twee zetten." }] },
  { id: "n3b", niveau: 3, titel: "Penning en spies",
    tekst: "<p>Een <b>penning</b>: je valt een stuk aan dat niet weg kan, omdat er een waardevoller stuk (of de koning) achter staat. Een <b>spies</b> is het omgekeerde: het waardevolle stuk staat vooraan en moet weg, en dan sla je het stuk erachter. Lopers, torens en dames maken penningen en spiesen.</p>",
    oefeningen: [{ soort: "puzzel", thema: "lijn", niveau: [2, 3, 4, 5], aantal: 4, vraag: "Gebruik een penning of een spies." }] },
  { id: "n3c", niveau: 3, titel: "Combinaties van twee zetten",
    tekst: "<p>Veel winnende zetten werken pas na een voorbereiding. Vraag je af: wat zou ik willen doen als mijn tegenstander nu niet aan zet was? Hoe dwing ik dat af?</p>",
    oefeningen: [{ soort: "puzzel", thema: "", niveau: [3], aantal: 4, vraag: "Win materiaal in twee zetten." }] },

  /* ---------------- niveau 4 ---------------- */
  { id: "n4a", niveau: 4, titel: "Eindspel: koning en toren tegen koning",
    tekst: "<p>Met een toren zet je mat zoals met een dame, maar het duurt langer. Snijd de koning af met je toren, breng je koning tegenover de vijandelijke koning (‘oppositie’) en geef dan schaak. Elke keer wordt het vak kleiner.</p>",
    oefeningen: [{ soort: "eindspel", fen: "8/8/8/3k4/8/8/8/R3K3 w - - 0 1", maxZetten: 40, vraag: "Zet mat met je toren en je koning. Je hebt 40 zetten." }] },
  { id: "n4b", niveau: 4, titel: "Stille zetten",
    tekst: "<p>Niet elke winnende zet slaat iets of geeft schaak. Soms is de beste zet een <b>stille zet</b> die een dreiging maakt die niet meer te stoppen is. Bekijk ook zetten die niets lijken te doen.</p>",
    oefeningen: [{ soort: "puzzel", thema: "stil", niveau: [4, 5, 6], aantal: 4, vraag: "Vind de winnende zet." }] },
  { id: "n4c", niveau: 4, titel: "Pionneneindspel: de oppositie",
    tekst: "<p>Met koning en pion tegen koning moet je koning <b>vóór</b> je pion lopen. Staan de koningen tegenover elkaar met één veld ertussen, dan heeft de speler die <b>niet</b> aan zet is de oppositie. Die speler wint de strijd om de velden.</p>",
    oefeningen: [
      { soort: "keuze", fen: "8/8/3k4/8/3K4/3P4/8/8 b - - 0 1", vraag: "Zwart aan zet. Wie heeft de oppositie?", opties: ["Wit", "Zwart", "Niemand"], juist: 0, uitleg: "De koningen staan tegenover elkaar met één veld ertussen. Zwart is aan zet en moet wijken: wit heeft de oppositie." },
      { soort: "keuze", fen: "8/8/3k4/8/3K4/3P4/8/8 w - - 0 1", vraag: "Nu is wit aan zet. Hoe kan wit de oppositie terugwinnen?", opties: ["Met een pionzet: zo ‘verliest’ wit een tempo en moet zwart wijken", "Met de koning naar achteren", "Dat kan niet"], juist: 0, uitleg: "Een pionzet die nog kan, is een ‘reservetempo’. Daarna is zwart weer aan zet. Let op: hier staat de koning vóór de pion, dus d3–d4 kan niet. Wit speelt eerst Ke4, en houdt d3–d4 in reserve." }
    ] },

  /* ---------------- niveau 5 ---------------- */
  { id: "n5a", niveau: 5, titel: "Drie zetten diep rekenen",
    tekst: "<p>Reken een combinatie altijd uit tot het einde. Zeg de zetten in je hoofd: ‘ik speel …, hij speelt …, dan speel ik …’. Bekijk bij elke stap de sterkste verdediging, niet de zet die jij hoopt.</p>",
    oefeningen: [{ soort: "puzzel", thema: "", niveau: [5], aantal: 4, vraag: "Vind de winnende combinatie." }] },
  { id: "n5b", niveau: 5, titel: "Aanval op de koning",
    tekst: "<p>Staat de vijandelijke koning slecht beschermd, breng dan zoveel mogelijk stukken naar die kant. Een aanval met drie stukken tegen twee verdedigers slaagt meestal. Een offer om de koning bloot te leggen kan de deur openen.</p>",
    oefeningen: [{ soort: "puzzel", thema: "mat", niveau: [4, 5, 6], aantal: 4, vraag: "Val aan en zet mat." }] },

  /* ---------------- niveau 6 ---------------- */
  { id: "n6a", niveau: 6, titel: "Diepe combinaties",
    tekst: "<p>Hier vind je de moeilijkste puzzels. Neem je tijd. Schrijf de lijn op papier als dat helpt. Een sterke speler kijkt eerst naar de zetten die er het meest ‘onmogelijk’ uitzien.</p>",
    oefeningen: [{ soort: "puzzel", thema: "", niveau: [6, 5], aantal: 4, vraag: "Vind de winnende combinatie." }] },
  { id: "n6b", niveau: 6, titel: "Een plan in het middenspel",
    tekst: "<p>Als er geen tactiek is, maak je een plan: verbeter je slechtste stuk, zet je torens op open lijnen en val aan waar je meer ruimte hebt. Speel de stelling uit tegen de computer op sterkte 6.</p>",
    oefeningen: [{ soort: "eindspel", fen: "r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R1BQ1RK1 w - - 0 8", doel: "spelen", sterkte: 6, maxZetten: 40, vraag: "Speel deze stelling uit tegen de computer (sterkte 6). Maak eerst een plan." }] }
];

/* de afdrukbare checklist */
window.SCHAAK_CHECKLIST = [
  ["Wat dreigt mijn tegenstander?", "Waarom speelde hij die zet? Wat valt hij aan? Dreigt hij mat?"],
  ["Wat staat er onbeschermd?", "Welke van mijn stukken hangen? Welke van zijn stukken kan ik gratis slaan?"],
  ["Schaak, slaan, dreigen", "Bekijk eerst alle zetten die schaak geven, iets slaan of iets dreigen."],
  ["Is mijn zet veilig?", "Kan hij mijn stuk na mijn zet slaan? Laat ik iets anders onbeschermd?"],
  ["Geen tactiek? Verbeter je slechtste stuk.", "Breng het naar een veld waar het meer doet."]
];
