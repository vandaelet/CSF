/* Vakoverschrijdend · Schaakatelier: denk vóór je zet
   Een schaakproject (8 lesuren, verlengen kan) in het eigen schaakatelier van de CSF-site (schaakatelier/index.html).
   Een instaptest bepaalt het niveau (1–6). Daarna puzzels, lessen en partijen op maat.
   Het atelier staat ook open voor iedereen met een schoolaccount (ook leerkrachten). */
(function () {
  var h = CSF.h;
  var ATELIER = "schaakatelier/";
  function fiche(lijst) { return '<table class="fiche">' + lijst.map(function (v) { return '<tr><td class="lbl">' + v[0] + '</td><td style="height:' + (v[1] || 30) + 'px">' + (v[2] || "") + "</td></tr>"; }).join("") + "</table>"; }
  /* klein schaakbord als tekening (vanuit wit), stukken als letters */
  function bordje(stukken, grootte) {
    var g = grootte || 22, s = '<svg viewBox="0 0 ' + (8 * g + 16) + " " + (8 * g + 16) + '" width="' + (8 * g + 16) + '" role="img" aria-label="schaakbord"><g font-family="Arial" font-size="' + Math.round(g * 0.62) + '" text-anchor="middle" font-weight="700">';
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) s += '<rect x="' + (14 + f * g) + '" y="' + (r * g) + '" width="' + g + '" height="' + g + '" fill="' + ((r + f) % 2 ? "#b5876a" : "#f0e6d2") + '"/>';
    for (var i = 0; i < 8; i++) s += '<text x="6" y="' + (i * g + g * 0.68) + '" font-size="9" font-weight="400">' + (8 - i) + '</text><text x="' + (14 + i * g + g / 2) + '" y="' + (8 * g + 12) + '" font-size="9" font-weight="400">' + "abcdefgh"[i] + "</text>";
    Object.keys(stukken).forEach(function (v) { var f = v.charCodeAt(0) - 97, r = 8 - +v[1], t = stukken[v]; s += '<text x="' + (14 + f * g + g / 2) + '" y="' + (r * g + g * 0.72) + '" fill="' + (t === t.toUpperCase() ? "#fff" : "#1d1d1b") + '" stroke="' + (t === t.toUpperCase() ? "#1d1d1b" : "none") + '" stroke-width=".6">' + { k: "K", q: "D", r: "T", b: "L", n: "P", p: "o" }[t.toLowerCase()] + "</text>"; });
    return s + "</g></svg>";
  }

  CSF.project({
    id: "vakoverschrijdend-schaken",
    soort: "vak",
    vak: "vakoverschrijdend",
    jaar: "1e en 2e jaar",
    tijd: "8 lesuren (verlengen kan)",
    sterren: 3,
    naam: "Schaakatelier: denk vóór je zet",
    kort: "Word een sterkere schaker in je eigen schaakatelier: een test bepaalt je niveau, daarna puzzels, lessen en partijen op jouw maat.",
    voorWie: "Voor wie de zetten kent en beter wil worden, en voor sterke schakers die zichzelf willen uitdagen.",
    omschrijving: "De meeste schakers doen ‘maar wat’. ♟️ Jij leert <b>denken vóór je zet</b>. In het schaakatelier bepaalt een korte test je niveau. Daarna krijg je puzzels die meegroeien met jou, korte lessen over tactiek en eindspel, en partijen tegen een computer die even sterk is als jij. Na elke partij krijg je een bespreking.",
    doel: "Je gebruikt een vaste denkchecklist vóór elke zet. Je herkent onbeschermde stukken en tactieken zoals de vork en de penning. Je zet mat met dame of toren. Je bespreekt je eigen partijen en leert uit je fouten. Je volgt je eigen vooruitgang op.",
    bereikt: ["Een denkchecklist gebruiken vóór elke zet", "Onbeschermde stukken herkennen", "Tactieken herkennen: vork, penning, spies", "Mat zetten met dame of toren", "De waarde van de stukken gebruiken bij een ruil", "Een partij bespreken"],
    toepassen: ["Geconcentreerd en planmatig denken", "Leren uit je fouten", "Je eigen vooruitgang opvolgen"],
    materiaal: ["Werkbundel", "Een Chromebook met je schoolaccount", "Het schaakatelier (link bij het project)", "Een schaakbord (mag, niet verplicht)"],
    oplossing: "Het schaakatelier controleert je puzzels en bespreekt je partijen. De kennisvragen controleer je bij ‘Controleer je oplossing’.",
    product: "Je niveau en je vooruitgang in het schaakatelier, een besproken partij en een uitgelegde puzzel voor de klas",
    links: [["Schaakatelier", ATELIER]],
    atelier: ATELIER,

    /* drie leerroutes: de instaptest in het schaakatelier (lesuur 1) bepaalt welke leerkaarten en welke test de leerling krijgt */
    routeAtelierNaam: "schaakatelier",
    leerkaarten: [],
    test: [],
    routes: {
      A: { titel: "Route A · Ik leer schaken", leerkaarten: [
        ["Het bord en de stukken", "Een schaakbord heeft 64 velden: 8 rijen (1 tot 8) en 8 lijnen (a tot h). Elk veld heeft een naam, bv. <b>e4</b>. Leg het bord zo dat er rechtsonder een <b>licht veld</b> ligt. Wit begint altijd.",
          CSF.lk.fig(bordje({ a1: "R", b1: "N", c1: "B", d1: "Q", e1: "K", f1: "B", g1: "N", h1: "R", a2: "P", b2: "P", c2: "P", d2: "P", e2: "P", f2: "P", g2: "P", h2: "P", a8: "r", b8: "n", c8: "b", d8: "q", e8: "k", f8: "b", g8: "n", h8: "r", a7: "p", b7: "p", c7: "p", d7: "p", e7: "p", f7: "p", g7: "p", h7: "p" }, 20), "De beginopstelling. K = koning, D = dame, T = toren, L = loper, P = paard, o = pion.") +
          CSF.lk.punten(["Elke speler heeft 16 stukken: 1 koning, 1 dame, 2 torens, 2 lopers, 2 paarden en 8 pionnen.", "De dame staat op haar eigen kleur: de witte dame op een licht veld (d1), de zwarte op een donker veld (d8).", "De koning staat ernaast (e1 en e8)."])],
        ["Hoe zetten de stukken?", "Elk stuk zet op zijn eigen manier. Een stuk slaat door op het veld van een stuk van de tegenstander te gaan. Alleen het paard mag over andere stukken springen.",
          CSF.lk.tabel(["Stuk", "Zo zet het"], [["koning", "één veld in elke richting"], ["dame", "rechtdoor en schuin, zo ver als ze wil"], ["toren", "rechtdoor (horizontaal of verticaal), zo ver als hij wil"], ["loper", "schuin, zo ver als hij wil; altijd op dezelfde kleur"], ["paard", "een L: twee velden rechtdoor en één opzij; springt over stukken"], ["pion", "één veld vooruit (vanaf de beginrij mag hij twee); slaat schuin vooruit"]]) +
          CSF.lk.tip("Probeer elk stuk uit in het schaakatelier: les ‘De zetten: wat kan elk stuk?’.")],
        ["Drie speciale zetten", "<b>Rokade</b>: koning en toren zetten tegelijk. De koning gaat twee velden naar de toren, de toren springt over de koning heen. <b>En passant</b>: een pion die twee velden vooruitgaat en naast jouw pion belandt, mag je meteen schuin slaan alsof hij maar één veld zette. <b>Promotie</b>: een pion die de overkant bereikt, wordt een dame, toren, loper of paard.",
          CSF.lk.fig(bordje({ f1: "R", g1: "K", f2: "P", g2: "P", h2: "P", a1: "R", d1: "Q" }, 20), "Na de korte rokade: de koning staat op g1, de toren op f1.") +
          CSF.lk.punten(["Rokeren mag alleen als koning en toren nog niet bewogen hebben.", "Er mag niets tussen koning en toren staan.", "Je koning mag niet schaak staan, niet over een aangevallen veld gaan en niet op een aangevallen veld komen."])],
        ["Schaak, mat en pat", "Je koning staat <b>schaak</b> als een stuk van de tegenstander hem aanvalt. Dan moet je het schaak meteen oplossen. Kan dat niet, dan sta je <b>mat</b> en is de partij voorbij. Kan een speler geen enkele zet doen zonder schaak te staan, maar staat hij nu niet schaak, dan is het <b>pat</b>: remise, niemand wint.",
          CSF.lk.stappen(["<b>Weg</b>: zet je koning naar een veilig veld.", "<b>Ertussen</b>: zet een stuk tussen je koning en de aanvaller.", "<b>Slaan</b>: sla het stuk dat schaak geeft."]) +
          CSF.lk.let("Een koning mag nooit geslagen worden en mag nooit op een aangevallen veld gaan staan.")],
        ["De waarde van de stukken", "Niet elk stuk is evenveel waard. Een ruil is goed als je meer punten wint dan je verliest.",
          CSF.lk.tabel(["Stuk", "Waarde"], [["pion", "1"], ["paard", "3"], ["loper", "3"], ["toren", "5"], ["dame", "9"], ["koning", "onbetaalbaar"]]) +
          CSF.lk.tip("Sla met je goedkoopste stuk als je de keuze hebt.")],
        ["Een goede start", "In de eerste tien zetten volg je drie regels: <b>neem het midden</b> met een pion (e4 of d4), <b>breng paarden en lopers naar buiten</b> vóór je dame, en <b>rokeer vroeg</b>.",
          CSF.lk.fig(bordje({ e4: "P", d2: "P", f3: "N", c4: "B", g1: "K", f1: "R", e5: "p", c6: "n", f6: "n", e8: "k" }, 20), "Wit nam het midden, bracht paard en loper naar buiten en rokeerde.") +
          CSF.lk.tip("Een dame die vroeg komt, wordt weggejaagd: zo verlies je tijd.")]
      ], test: [
        ["Hoe zet een loper?", ["Schuin, zo ver als hij wil", "Rechtdoor, zo ver als hij wil", "In een L"], 0, "Een loper blijft altijd op dezelfde kleur."],
        ["Welk stuk mag over andere stukken springen?", ["Het paard", "De dame", "De toren"], 0, "Het paard springt in een L."],
        ["Wanneer mag je niet rokeren?", ["Als je schaak staat", "Als je nog een paard op het bord hebt", "Na de tiende zet"], 0, "Los eerst het schaak op."],
        ["Je staat niet schaak, maar je kan geen enkele zet doen. Wat is dat?", ["Pat: remise", "Mat: je verliest", "Je mag een beurt overslaan"], 0, "Bij pat wint niemand."],
        ["Wat gebeurt er als je pion de overkant bereikt?", ["Hij wordt een dame, toren, loper of paard", "Hij blijft een pion", "Hij gaat terug naar zijn beginveld"], 0, "Dat heet promotie."],
        ["Welke kleur heeft het veld rechtsonder?", ["Licht", "Donker", "Dat maakt niet uit"], 0, "Rechtsonder ligt altijd een licht veld."]
      ] },
      B: { titel: "Route B · Ik speel beter", leerkaarten: [
        ["Denk vóór je zet", "Sterke schakers stellen zich vóór elke zet drie vragen. <b>1. Wat dreigt mijn tegenstander?</b> <b>2. Wat staat er onbeschermd?</b> <b>3. Welke zetten geven schaak, slaan iets of dreigen iets?</b> Pas daarna kies je een zet.",
          CSF.lk.stappen(["<b>Dreiging</b>: waarom speelde hij die laatste zet? Wat valt dat stuk nu aan?", "<b>Onbeschermd</b>: welke stukken hangen, bij jou en bij hem?", "<b>Schaak, slaan, dreigen</b>: bekijk die zetten eerst.", "<b>Controle</b>: is mijn zet veilig? Laat ik niets hangen?"]) +
          CSF.lk.tip("Druk in het atelier de checklist af en leg ze naast je bord. Na een week gaat het vanzelf.")],
        ["De waarde van de stukken", "Een ruil is goed als je meer punten wint dan je verliest. Sla eerst met je <b>goedkoopste</b> stuk. Tel bij een ruil de aanvallers en de verdedigers.",
          CSF.lk.tabel(["Stuk", "Waarde"], [["pion", "1"], ["paard", "3"], ["loper", "3"], ["toren", "5"], ["dame", "9"], ["koning", "onbetaalbaar"]]) +
          CSF.lk.let("Een stuk dat aangevallen wordt door een goedkoper stuk, is in gevaar, ook als het verdedigd is.")],
        ["Een goede opening", "In de eerste tien zetten volg je drie regels: <b>neem het midden</b> met een pion, <b>breng paarden en lopers naar buiten</b> vóór je dame, en <b>rokeer vroeg</b>. Zet niet twee keer met hetzelfde stuk zonder reden.",
          CSF.lk.fig(bordje({ e4: "P", d2: "P", f3: "N", c4: "B", g1: "K", f1: "R", e5: "p", c6: "n", f6: "n", e8: "k" }, 20), "Wit nam het midden, bracht paard en loper naar buiten en rokeerde.") +
          CSF.lk.tip("Een dame die vroeg komt, wordt weggejaagd: zo verlies je tijd.")],
        ["Onbeschermde stukken", "Een stuk <b>hangt</b> als de tegenstander het kan slaan en jij het niet kan terugslaan. De meeste partijen tussen beginners worden zo beslist. Kijk na elke zet van je tegenstander welke stukken van jou aangevallen worden.",
          CSF.lk.punten(["Aangevallen en niet verdedigd? Zet het weg of verdedig het.", "Aangevallen door een goedkoper stuk? Ook dan is het in gevaar.", "Kijk ook bij je tegenstander: staat er iets van hem onbeschermd? Pak het, maar controleer eerst of het geen val is."]) +
          CSF.lk.tip("In het atelier toont de knop ‘Toon mijn onbeschermde stukken’ wat er hangt.")],
        ["De vork en mat op de achterste rij", "Een <b>vork</b> valt twee stukken tegelijk aan. Je tegenstander kan er maar één redden. Een koning die achter zijn eigen pionnen staat, kan <b>mat</b> gaan door een toren of dame op de achterste rij.",
          CSF.lk.fig(bordje({ e5: "N", c6: "q", g6: "r", e8: "k", e1: "K" }, 20), "Een vork: het witte paard valt dame en toren tegelijk aan.") +
          CSF.lk.punten(["Paarden maken de mooiste vorken.", "Geef je eigen koning op tijd een ‘luchtgat’ (bv. h3), zodat hij niet mat gaat op de achterste rij."])],
        ["Leer uit je partij", "Na elke partij bekijk je waar het misliep. De bespreking in het atelier toont je grootste fouten. Vraag je bij elke fout af: <b>welke vraag van de checklist vergat ik?</b>",
          CSF.lk.stappen(["Klik na je partij op ‘Bespreking’.", "Bekijk elke fout op het bord. Zoek de betere zet.", "Noteer je grootste fout in je werkbundel.", "Speel een nieuwe partij en let op die fout."]) +
          CSF.lk.vb("<p>‘Ik verloor mijn toren omdat ik niet keek wat zijn loper aanviel.’ → vraag 1 vergeten: wat dreigt mijn tegenstander?</p>", "Zo noteer je een fout")]
      ], test: [
        ["Wat vraag je je als eerste af vóór je zet?", ["Wat dreigt mijn tegenstander?", "Welk stuk heb ik het langst niet gezet?", "Hoeveel tijd heb ik nog?"], 0, "Kijk eerst naar de laatste zet van je tegenstander."],
        ["Wat is een vork?", ["Eén zet die twee stukken tegelijk aanvalt", "Een ruil van twee stukken", "Een rokade aan de damekant"], 0, "Je tegenstander kan maar één stuk redden."],
        ["Welke ruil is goed voor jou?", ["Je geeft een paard en krijgt een toren", "Je geeft je dame en krijgt een toren", "Je geeft een toren en krijgt een loper"], 0, "Een toren (5) is meer waard dan een paard (3)."],
        ["Wat doe je in de opening liefst niet?", ["Je dame heel vroeg naar voren brengen", "Een paard naar buiten brengen", "Rokeren"], 0, "Een vroege dame wordt weggejaagd."],
        ["Wanneer ‘hangt’ een stuk?", ["Als de tegenstander het kan slaan en jij niet kan terugslaan", "Als het op de rand staat", "Als het nog niet gezet heeft"], 0, "Zet het weg of verdedig het."],
        ["Hoe voorkom je mat op de achterste rij?", ["Geef je koning een luchtgat, bv. met h3", "Zet al je pionnen vooruit", "Rokeer nooit"], 0, "Dan kan je koning ontsnappen."]
      ] },
      C: { titel: "Route C · Ik word sterk", leerkaarten: [
        ["Kandidaatzetten en rekenen", "Sterke spelers zoeken eerst een paar <b>kandidaatzetten</b> en rekenen die uit. Begin altijd bij de <b>dwingende zetten</b>: schaak, slaan en dreigen. Reken elke lijn tot het einde en kijk telkens naar de sterkste verdediging.",
          CSF.lk.stappen(["Wat dreigt hij? Wat is er veranderd na zijn zet?", "Zoek 2 à 3 kandidaatzetten, eerst de dwingende.", "Reken elke kandidaat uit: ik speel …, hij speelt …, dan …", "Kies de beste en controleer nog één keer: laat ik niets hangen?"]) +
          CSF.lk.tip("Zeg de zetten in je hoofd. Zie je het niet meer, schrijf dan de lijn op.")],
        ["Penning en spies", "Een <b>penning</b>: je valt een stuk aan dat niet weg kan, omdat er een waardevoller stuk (of de koning) achter staat. Een <b>spies</b>: het waardevolle stuk staat vooraan, moet weg, en je slaat het stuk erachter. Lopers, torens en dames maken penningen en spiesen.",
          CSF.lk.fig(bordje({ b5: "B", c6: "n", e8: "k", e1: "K" }, 20), "Een penning: het zwarte paard kan niet weg, want dan staat de koning schaak.") +
          CSF.lk.punten(["Val een gepend stuk nog eens aan, bv. met een pion.", "Een spies met schaak wint bijna altijd materiaal."])],
        ["Combinaties: lokken, afleiden, overbelasten", "Een combinatie is een reeks dwingende zetten die iets oplevert. <b>Lokken</b>: je dwingt een stuk naar een slecht veld. <b>Afleiden</b>: je haalt een verdediger weg. <b>Overbelast</b>: één stuk moet twee dingen tegelijk verdedigen.",
          CSF.lk.punten(["Zoek naar stukken die maar één keer verdedigd zijn.", "Een offer is goed als je daarna meer terugwint of mat zet.", "Vraag je af: welke verdediger houdt alles samen?"]) +
          CSF.lk.tip("Train dit met de puzzels van niveau 4 tot 6 in het atelier.")],
        ["Matpatronen", "Veel matten volgen een vast patroon. Herken ze, dan vind je ze sneller. <b>Achterste rij</b>: toren of dame op de laatste rij. <b>Gestikt mat</b>: een paard zet mat tegen een koning die ingesloten zit door zijn eigen stukken. <b>Dame en loper</b>: de dame zet mat op h7, gesteund door de loper.",
          CSF.lk.fig(bordje({ h8: "k", g8: "r", g7: "p", h7: "p", f7: "N", g1: "K" }, 20), "Gestikt mat: het paard op f7 zet mat. De koning zit opgesloten door zijn eigen stukken.") +
          CSF.lk.let("Kijk bij een aanval altijd naar de velden rond de koning: welke zijn nog vrij?")],
        ["Eindspel: toren en oppositie", "Met koning en toren zet je mat: snijd de koning af met je toren, breng je koning tegenover de vijandelijke koning en geef dan schaak. Met koning en pion gaat je koning <b>vóór</b> de pion. De <b>oppositie</b>: koningen tegenover elkaar met één veld ertussen; wie <b>niet</b> aan zet is, wint de strijd om de velden.",
          CSF.lk.stappen(["Toren snijdt de koning af (een rij of lijn).", "Eigen koning erbij, tegenover de andere koning.", "Schaak met de toren: de koning moet een rij terug.", "Herhaal tot hij op de rand staat en mat gaat."]) +
          CSF.lk.tip("Oefen het in het atelier: les ‘Eindspel: koning en toren tegen koning’.")],
        ["Een plan in het middenspel", "Is er geen tactiek, maak dan een plan. <b>Verbeter je slechtste stuk</b>, zet je torens op <b>open lijnen</b> en val aan waar je <b>meer ruimte</b> hebt. Bekijk na elke partij de bespreking: waar ging je plan mis?",
          CSF.lk.punten(["Een paard in het midden is sterker dan een paard op de rand.", "Twee torens op dezelfde open lijn zijn heel sterk.", "Ruil je slechte stukken, houd je goede."]) +
          CSF.lk.vb("<p>‘Mijn loper op b2 deed niets. Ik zette hem op d4, zodat hij de koning aanviel.’</p>", "Zo verbeter je je slechtste stuk")]
      ], test: [
        ["Welke zetten bekijk je eerst?", ["Dwingende zetten: schaak, slaan, dreigen", "Pionzetten op de rand", "Zetten met de koning"], 0, "Die beperken de antwoorden van je tegenstander."],
        ["Wat is een penning?", ["Een stuk kan niet weg, omdat er een waardevoller stuk achter staat", "Een pion die promoveert", "Twee torens naast elkaar"], 0, "Lopers, torens en dames maken penningen."],
        ["Wat is een spies?", ["Het waardevolle stuk staat vooraan, moet weg, en je slaat het stuk erachter", "Een paard dat twee stukken aanvalt", "Een pion die en passant slaat"], 0, "Het omgekeerde van een penning."],
        ["Wat betekent ‘overbelast’?", ["Eén stuk moet twee dingen tegelijk verdedigen", "Er staan te veel stukken op het bord", "Je hebt te weinig tijd"], 0, "Val één van die twee dingen aan."],
        ["Wie heeft de oppositie?", ["De speler die niet aan zet is, als de koningen tegenover elkaar staan met één veld ertussen", "De speler die aan zet is", "Altijd wit"], 0, "Die speler wint de strijd om de velden."],
        ["Wat doe je als er geen tactiek is?", ["Je slechtste stuk verbeteren", "Willekeurig een pion zetten", "Remise vragen"], 0, "Maak een plan."]
      ] }
    },
    invalshoek: { intro: "Na de instaptest kies je je doel voor dit project. Spreek het af met je coach.", keuzes: [
      ["Eén niveau hoger", "Werk elke les aan puzzels en lessen van je niveau."],
      ["De startcursus afwerken", "Voor wie enkel de zetten kent: volg eerst de vijf lessen."],
      ["Winnen van de computer op een hogere sterkte", "Speel elke les een partij en bespreek ze."]] },
    nogTijd: "Maak een eigen puzzel op het bord voor een klasgenoot, of daag je coach uit voor een partij met scoreblad.",
    controle: [
      ["Werkblad 4, vraag 1: wit heeft een dame en twee pionnen, zwart heeft twee torens. Hoeveel punten heeft wit meer?", "getal", [1, 0], "Tel met de waarden van de stukken (zie ook de checklist in het atelier)."],
      ["Werkblad 4, vraag 2: je ruilt je loper voor een toren van je tegenstander. Hoeveel punten win je?", "getal", [2, 0], "Toren min loper."],
      ["Werkblad 4, vraag 3: een koning staat niet schaak, maar zijn speler kan geen enkele zet doen. Hoe heet dat?", "tekst", ["pat", "het is pat", "remise", "pat (remise)"], "Het is geen mat en niemand wint."],
      ["Werkblad 4, vraag 4: hoe heet de zet waarbij koning en toren tegelijk bewegen?", "tekst", ["rokade", "de rokade", "rokeren", "een rokade"], "Koning en toren zetten in één beurt."],
      ["Werkblad 4, vraag 5: wit heeft drie pionnen, een paard en een loper. Hoeveel punten is dat samen?", "getal", [9, 0], "Pion 1, paard 3, loper 3."]
    ],
    criteria: ["Logboek elk lesuur ingevuld", "Instaptest gedaan en doel afgesproken met de coach", "Elke les puzzels opgelost in het atelier", "Minstens twee lessen van je niveau afgewerkt", "Minstens drie partijen gespeeld en besproken", "Denkchecklist gebruikt (werkbundel)", "Eén puzzel of tactiek uitgelegd aan de klas"],

    lessen: CSF.lessenN({
      t1: "Mijn niveau",
      weet: "Werkblad 1: wat weet je al over schaken? Hoe vaak speel je?",
      opdracht: "Lees de opdracht. Open het schaakatelier (link bij het project) en meld je aan.",
      ideeen: "Doe de instaptest in het atelier. Noteer je niveau en je leerroute (A, B of C) in werkblad 1. Daarna verschijnen de leerkaarten van jouw route bij het project.",
      start: "Kies je doel voor dit project. Bespreek het met je coach. Los daarna je eerste puzzels op.",
      midden: [
        { titel: "Mijn route, deel 1", werk: "Lees leerkaart 1 en 2 van jouw leerroute. Open in het atelier je volgende les (Start → Volgende les). Werkblad 2: oefen de denkchecklist in een partij." },
        { titel: "Mijn route, deel 2", werk: "Lees leerkaart 3 en 4 van jouw leerroute. Volg je volgende les in het atelier. Speel een partij tegen de computer met de denkhulp aan." },
        { titel: "Mijn eerste bespreking", werk: "Speel een partij en klik op ‘Bespreking’. Werkblad 3: noteer je grootste fout. Los puzzels op." },
        { titel: "Mijn route, deel 3", werk: "Lees leerkaart 5 en 6 van jouw leerroute. Volg je volgende les in het atelier. Los 10 puzzels op." },
        { titel: "Mat zetten", werk: "Oefen mat zetten in het atelier (les ‘Je eerste plan: mat zetten’ of ‘Eindspel: koning en toren’). Werkblad 4: los de kennisvragen op en controleer ze op de site." },
        { titel: "Tegen elkaar", werk: "Speel een partij tegen een klasgenoot (tab ‘Tegen elkaar’ of op een echt bord). Druk het scoreblad af en bekijk de bespreking samen. Kies een puzzel om voor te stellen (werkblad 5)." }
      ],
      laatste: { titel: "Mijn vooruitgang", werk: "Bekijk je niveau in het atelier. Vergelijk het met je startniveau in werkblad 1. Bereid je uitleg voor.", presenteer: "Leg één puzzel of tactiek uit aan de klas, op een bord of op het scherm." }
    }),
    extraLes: { titel: "Extra lesuur: verder trainen", stappen: [
      ["5'", "Logboek", "Vul het begin van je logboek in. Bekijk je niveau in het schaakatelier."],
      ["35'", "Uitwerking", "Los puzzels op, volg een les van je niveau of speel een partij en bespreek ze."],
      ["10'", "Resultaat", "Noteer je nieuwe rating en wat je leerde. Kies wat je volgende keer doet."]] },

    werkbundel: [
      { les: 1, html: `
        ${h.kader("De opdracht", "Word een sterkere schaker in het <b>schaakatelier</b> op de CSF-site. Een instaptest bepaalt je niveau (1 tot 6) en je leerroute: A (ik leer schaken), B (ik speel beter) of C (ik word sterk). Daarna los je puzzels op, volg je lessen en speel je partijen tegen de computer of tegen een klasgenoot. Na elke partij krijg je een bespreking. In de laatste les leg je een puzzel of tactiek uit aan de klas. Het project duurt 8 lesuren. Wil je verder? Spreek extra lesuren af met je coach.")}
        <h2>Werkblad 1 · Mijn startpunt</h2>
        ${fiche([["Wat weet ik al over schaken?", 50], ["Hoe vaak speel ik? Met wie?", 36]])}
        <h3>Na de instaptest</h3>
        ${fiche([["Mijn niveau", 30, "niveau ……… · rating ………"], ["Mijn leerroute", 30, "route ……… (A, B of C)"], ["Wat ging goed?", 36], ["Wat vond ik moeilijk?", 36]])}
        <h3>Mijn doel voor dit project</h3>
        ${fiche([["Mijn doel", 44], ["Handtekening van mijn coach", 40]])}
        <h3>Na lesuur 8</h3>
        ${fiche([["Mijn niveau nu", 30, "niveau ……… · rating ………"], ["Haalde ik mijn doel? Waarom (niet)?", 50]])}` },
      { les: 2, html: `
        <h2>Werkblad 2 · De denkchecklist</h2>
        ${h.leerkaart("Leerkaart · Denk vóór je zet", "<p>1. Wat dreigt mijn tegenstander? 2. Wat staat er onbeschermd? 3. Welke zetten geven schaak, slaan iets of dreigen iets?</p>")}
        <p>Speel een partij tegen de computer. Kies vijf momenten in je partij. Noteer telkens je antwoord op de drie vragen.</p>
        <table><tr><th style="width:10%">Zet</th><th>1. Wat dreigt hij?</th><th>2. Wat staat onbeschermd?</th><th>3. Schaak, slaan, dreigen?</th><th style="width:16%">Mijn zet</th></tr>
        ${[1, 2, 3, 4, 5].map(function () { return '<tr><td style="height:52px"></td><td></td><td></td><td></td><td></td></tr>'; }).join("")}</table>
        ${fiche([["Welke vraag vergeet ik het vaakst?", 40], ["Wat doe ik om dat niet meer te vergeten?", 40]])}` },
      { les: 4, html: `
        <h2>Werkblad 3 · Mijn partijen</h2>
        ${h.leerkaart("Leerkaart · Leer uit je partij", "<p>Bekijk na elke partij de bespreking. Vraag je bij elke fout af: welke vraag van de checklist vergat ik?</p>")}
        <table><tr><th style="width:5%">Nr.</th><th style="width:20%">Tegen wie? (sterkte)</th><th style="width:11%">Uitslag</th><th>Mijn grootste fout</th><th style="width:22%">Welke vraag vergat ik?</th></tr>
        ${[1, 2, 3, 4, 5, 6].map(function (n) { return '<tr><td style="text-align:center">' + n + '</td><td style="height:56px"></td><td></td><td></td><td></td></tr>'; }).join("")}</table>
        ${fiche([["Wat leerde ik uit mijn partijen?", 60]])}` },
      { les: 6, html: `
        <h2>Werkblad 4 · Kennisvragen</h2>
        <p>Los de vragen op. Controleer je antwoorden op de site bij ‘Controleer je oplossing’.</p>
        ${fiche([["1. Wit heeft een dame en twee pionnen, zwart heeft twee torens. Hoeveel punten heeft wit meer?", 36], ["2. Je ruilt je loper voor een toren van je tegenstander. Hoeveel punten win je?", 36], ["3. Een koning staat niet schaak, maar zijn speler kan geen enkele zet doen. Hoe heet dat?", 36], ["4. Hoe heet de zet waarbij koning en toren tegelijk bewegen?", 36], ["5. Wit heeft drie pionnen, een paard en een loper. Hoeveel punten is dat samen?", 36]])}
        <h3>Mat zetten</h3>
        ${fiche([["Hoeveel zetten had ik nodig om mat te zetten met dame en koning?", 30], ["Hoeveel zetten met toren en koning?", 30], ["Wat is mijn tip voor iemand die het nog moet leren?", 50]])}` },
      { les: 7, html: `
        <h2>Werkblad 5 · Mijn uitleg voor de klas</h2>
        <p>Kies een puzzel of een tactiek die je goed begrijpt. Je legt ze in maximum twee minuten uit.</p>
        <p>Teken de stelling op het bord. Gebruik letters: K = koning, D = dame, T = toren, L = loper, P = paard, o = pion. Wit in hoofdletters, zwart in kleine letters.</p>
        ${bordje({}, 30)}
        ${fiche([["Wie is aan zet?", 30], ["Wat is de oplossing?", 40], ["Welke tactiek is het? (vork, penning, mat …)", 30], ["Hoe leg ik het uit? Welke vraag stel ik aan de klas?", 60]])}` }
    ]
  });
})();
