// Alle oefenstof. Een kaart, casus of vraag toevoegen? Kopieer een regel en pas hem aan.
const HOOFDSTUKKEN = {
  1: "Pedagogiek en opvoeden",
  2: "Pedagogische visies",
  3: "Geschiedenis",
  4: "Modellen",
  5: "Orthopedagogiek"
};

// [hoofdstuk, voorkant, achterkant]
const KAARTEN = [
  [1, "Pedagogiek of pedagogie: wat is het verschil?", "Pedagogiek (met k) is de wetenschap over opvoeden. Pedagogie is de praktijk, het opvoeden zelf."],
  [1, "Waarom is pedagogiek geen exacte wetenschap?", "Feiten krijgen pas betekenis als je ze normatief bekijkt. Wanneer opvoeding goed genoeg is, verschilt per theorie."],
  [1, "Wat betekent complementair en circulair?", "Complementair: opvoeder en kind vullen elkaar aan. Circulair: ze beïnvloeden elkaar voortdurend."],
  [1, "Wat is een normatieve professional?", "Een opvoeder die keuzes maakt vanuit waarden en normen, maar binnen een professioneel denkkader."],
  [1, "Welke vijf opvoedingsoriëntaties gebruikt de Gezinsenquête?", "Autonomie, assertiviteit, sociaal gevoel, conformiteit en prestatie."],
  [1, "Welke twee dimensies gebruikt Baumrind?", "Controle (autoriteit) en warmte (affectie)."],
  [1, "Waarom is het model van Baumrind niet meer actueel?", "Opvoedgedrag hangt af van de context, zoals stress en vermoeidheid. Van één vaste stijl kan je moeilijk spreken."],
  [1, "Sensitiviteit of responsiviteit?", "Sensitiviteit: signalen aanvoelen. Responsiviteit: er gepast op reageren."],
  [1, "Noem de zes pedagogische uitgangspunten.", "1. Emotionele steun en sensitieve responsiviteit\n2. Autonomie en ruimte\n3. Structureren en grenzen stellen\n4. Informatie geven en uitleggen\n5. Interacties tussen kinderen begeleiden\n6. Interacties tussen kind en ouders ondersteunen"],
  [1, "Welke drie strategieën onderscheidt Kok in de hulpverlening?", "Eerste graad: leefklimaat. Tweede graad: methodisch groepswerk. Derde graad: specifieke aanpassing per cliënt."],
  [1, "Hoe herken je een gesloten leefklimaat?", "Veel controle, weinig structuur en flexibiliteit, repressie, verveling, angst en geen privacy."],
  [1, "Welke zes aanbevelingen geeft Van der Helm?", "Niet over- of ondervragen, persoonsvorming en moreel kompas stimuleren, niet gaan vechten, na de consequentie weer vertrouwen, samen beslissen, positief blijven."],
  [1, "Ideële of materiële dimensie (Kuipers)?", "Ideëel: het denken achter opvoeden. Materieel: alles wat je kan zien, zoals gedrag en inrichting."],
  [1, "Wat is een referentiekader?", "Het geheel van kennis, ervaringen, waarden, normen en overtuigingen waarmee je naar de wereld kijkt. Persoonlijk (rugzak) of gedeeld."],
  [1, "Wat betekent führen oder wachsenlassen?", "Sturen of laten groeien. De opvoeder zoekt het evenwicht tussen leiden en volgen."],
  [1, "Assimilatie of accommodatie (Piaget)?", "Assimilatie: iets nieuws past in een bestaand schema. Accommodatie: je past het schema zelf aan."],
  [1, "Wat is de zone van de naaste ontwikkeling?", "Wat een kind nog niet alleen kan, maar wel met begeleiding (Vygotsky)."],
  [1, "Waarop richt de steinerpedagogie zich?", "Op de totaalontwikkeling: hoofd, hart en handen, op het eigen tempo van het kind."],
  [1, "Snelle of trage vraag?", "Snel: technisch en opgelost na het antwoord. Traag: gaat over zin en waarden."],
  [1, "Waarom kiest Ramaekers voor initiatie?", "Socialisatie klinkt als een traditie kopiëren. Bij initiatie delen ouders via taal de wereld met hun kind."],
  [1, "Wat is differentieel opvoeden?", "Ouders voeden niet elk kind in het gezin hetzelfde op. Het wordt een probleem als kinderen het als oneerlijk ervaren."],
  [1, "Welke drie functies heeft kinderopvang?", "Economisch, pedagogisch en sociaal."],
  [1, "Welk pedagogisch nut hebben games?", "Socialisatie (regels volgen), kwalificatie (kunnen en kennen) en subjectwording (jezelf leren kennen)."],
  [2, "Hoe omschrijft Kok opvoeden?", "Als een functioneel proces van in relatie staan. Zonder relatie is er geen opvoeden."],
  [2, "Opvoedersperspectief of kindperspectief (Kok)?", "Het eerste is het beeld dat de opvoeder heeft. Het tweede is wie het kind zelf blijkt te zijn. Dat laatste wordt steeds belangrijker."],
  [2, "Waaruit komt de opvoedingsvraag van een kind (Kok)?", "Uit het affectieve aspect, het cognitieve aspect en de aanleg."],
  [2, "Hoe omschrijft Langeveld opvoeden?", "Als een intentionele ontmoeting: omgang die het kind wil helpen mondig te worden."],
  [2, "Wat is zelfverantwoordelijke zelfbepaling?", "Zelf kunnen handelen, besluiten en oordelen, geleid door waarden en normen die groter zijn dan jezelf (Langeveld)."],
  [2, "Wat is het ABC van de ZDT?", "Autonomie, verBondenheid en Competentie."],
  [2, "Welke dimensie voedt welke behoefte?", "Autonomieondersteuning voedt autonomie. Structuur voedt competentie. Relationele steun voedt verbondenheid."],
  [2, "Is autonomie hetzelfde als onafhankelijkheid?", "Nee. In de ZDT gaat autonomie over vrijwillig handelen. Vrijwillig advies vragen kan dus ook autonoom zijn."],
  [2, "Negatieve of positieve vrijheid?", "Negatief: vrij zijn van grenzen. Positief: je vrij voelen, ook binnen grenzen die je legitiem vindt."],
  [2, "Autonome of gecontroleerde motivatie?", "Autonoom: je voelt vrijheid, want iets is leuk of waardevol. Gecontroleerd: je voelt druk, van buiten of van binnen."],
  [2, "Wat is geïntrojecteerde regulatie?", "Druk die je jezelf oplegt, zoals schuld, angst of trots."],
  [2, "Wanneer schaadt belonen de motivatie niet?", "Als de beloning informeert over wat goed gaat, of als ze onverwacht komt."],
  [2, "Van wie komt nieuwe autoriteit?", "Van Haim Omer, geïnspireerd door Gandhi en Martin Luther King."],
  [2, "Wat zijn de vier principes van nieuwe autoriteit?", "1. Zelfcontrole en verzet\n2. Waakzame zorg\n3. Transparantie en netwerk\n4. Volharding, uitstel en herstel"],
  [2, "Welke drie niveaus heeft waakzame zorg?", "Gerust: open dialoog. Ongerust: gericht vragen. Heel ongerust: eenzijdige acties, met hulpverlening."],
  [2, "Verzet of straf?", "Verzet is een vaste, respectvolle houding. Straf wil het kind dwingen en laten boeten."],
  [3, "Wat bedoelt Dasberg met jeugdland?", "Een aparte wereld waarin kinderen afgeschermd worden van volwassenen, waardoor ze de volwassen rol niet leren."],
  [3, "Grote mensen in zakformaat: wanneer en wat?", "Ongeveer 1250 tot 1750. Vanaf 6 à 7 jaar draaide een kind volledig mee met de volwassenen."],
  [3, "Wat veranderde de Verlichting aan het kindbeeld?", "De mens is van nature goed, maar een kind moet nog bewust gemaakt en dus opgevoed worden."],
  [3, "Welke drie processen beschrijft Vanobbergen?", "Medicalisering, pedagogisering en commercialisering."],
  [3, "Welke Belgische kinderwetten horen bij 1842, 1889, 1912 en 1914?", "1842 schoolwet, 1889 kinderarbeid, 1912 kinderbescherming, 1914 leerplicht."],
  [3, "Wat zijn de vier leidende principes van het IVRK?", "Niet-discriminatie, hoger belang van het kind, leven en ontwikkeling, gehoord worden."],
  [3, "Wat zijn de drie P's?", "Provision (voorzieningen), protection (bescherming) en participation (inspraak)."],
  [3, "Welke drie veranderingen horen bij superdiversiteit (Geldof)?", "Kwantitatief: meer diversiteit. Kwalitatief: diversiteit in de diversiteit. En normalisering."],
  [3, "Wat is meervoudige identiteit?", "Je hoort tegelijk bij verschillende groepen. Die deelidentiteiten overlappen en beïnvloeden elkaar."],
  [4, "Pedagogische vraag of pedagogisch aanbod: wat zie je?", "Het aanbod kan je rechtstreeks waarnemen. De vraag lees je indirect, uit hoe het kind reageert."],
  [4, "Klimaat of situatiehantering?", "Klimaat is de sfeer en de relatie. Situatiehantering is wat de ouder concreet doet: steunen, stimuleren en sturen."],
  [4, "Wat zijn de vier categorieën van samenleven?", "Verzorgen, leren/werken, spel/ontspanning en sociale omgang/spreken."],
  [4, "Wat is pedagogisch besef?", "Hoe ouders het gedrag van hun kind begrijpen en daar hun handelen op afstemmen."],
  [4, "Uit welke vier dimensies bestaat het opvoedingskompas?", "Autonomie-ondersteuning en structuur (vitamine-rijk), controle en chaos (vitamine-arm)."],
  [4, "Eisend of dominerend?", "Eisend gaat over het gedrag. Dominerend speelt op de persoon, met schaamte of schuld."],
  [4, "Wat is het mesosysteem bij Bronfenbrenner?", "Het geheel van relaties tussen de microsystemen, zoals het contact tussen thuis en school."],
  [4, "Wat is het exosysteem?", "Situaties waar het kind zelf niet in zit, maar die het wel beïnvloeden, zoals het werk van een ouder."],
  [4, "Draaglast of draagkracht?", "Draaglast: taken en risicofactoren. Draagkracht: competenties en beschermende factoren."],
  [4, "Wat staat er op mesoniveau in het balansmodel?", "Het sociale netwerk en de buurt. Dat is iets anders dan het mesosysteem van Bronfenbrenner."],
  [4, "Wanneer ben je competent volgens Slot en Spanjaard?", "Als je genoeg vaardigheden hebt voor de ontwikkelingstaken van je levensfase."],
  [4, "Welke vier vormen van persoonsgerichte steun zijn er?", "Cognitieve steun, emotionele steun, waarderingssteun en psychologische steun."],
  [4, "Welke drie vormen van situatiegerichte steun zijn er?", "Materiële steun, praktische steun en sociale of maatschappelijke invloed."],
  [4, "Welke hulp past bij welk niveau van Kousemaker?", "Vragen: voorlichting. Spanning: ondersteuning. Crisis en nood: hulpverlening."],
  [5, "Waaruit bestaat het woord orthopedagogiek?", "Orthos (recht, gezond), pais (kind) en agogiek (leer van het begeleiden)."],
  [5, "Wat is ortho-agogiek?", "De begeleiding van volwassenen. Voor kinderen en jongeren spreek je van orthopedagogiek."]
];

const MODELLEN = {
  kader: "Gezinspedagogisch kader",
  kompas: "Opvoedingskompas",
  bronf: "Ecologisch systeemmodel",
  balans: "Balansmodel",
  comp: "Sociaal competentiemodel",
  steun: "Sociale steuntheorie",
  kous: "Driehoeken van Kousemaker"
};

// Zelfbedachte casussen: [casus met vraag, juiste model, waarom]
const MODELCASUSSEN = [
  ["Yara (4) wil zelf haar jas dichtritsen. Papa doet het elke ochtend snel voor haar, waarop ze begint te huilen. Je wil weten of zijn aanpak past bij wat Yara nodig heeft.", "kader", "Je vergelijkt de pedagogische vraag van het kind met het aanbod van de ouder, in één concrete situatie."],
  ["Aan tafel wordt er bij de familie Claes vooral gezwegen. Mama helpt goed met het eten snijden, maar de sfeer is koel. Je wil klimaat en situatiehantering apart bekijken.", "kader", "Klimaat en situatiehantering zijn de twee invalshoeken van het gezinspedagogisch kader."],
  ["Een vader merkt dat hij na een drukke werkdag begint te bevelen, terwijl hij in het weekend rustig overlegt. Hij wil begrijpen welke stijlen hij wanneer gebruikt.", "kompas", "Het kompas dient om na te denken over stijlen, die van dag tot dag kunnen verschillen."],
  ["Mama zegt: 'Jij bent ook altijd zo lui.' Een uur later zegt ze: 'Doe maar, het kan me niet meer schelen.' Je wil die uitspraken plaatsen.", "kompas", "Je koppelt uitspraken aan benaderingen: hier dominerend en opgevend."],
  ["Noor (9) woont bij haar mama, gaat naar de Chiro en zit in een nieuwe klas. Mama kreeg net een nachtdienst. Je wil alle omgevingen rond Noor ordenen, ook die waar ze zelf niet komt.", "bronf", "De nachtdienst hoort bij het exosysteem. Alleen Bronfenbrenner ordent de omgeving zo."],
  ["De school en de voetbalclub van Milan (11) geven hem tegengestelde boodschappen over zijn gedrag. Je wil kijken hoe die plekken zich tot elkaar verhouden.", "bronf", "Relaties tussen microsystemen vormen het mesosysteem."],
  ["Een gezin met schulden en een ziek kind heeft ook een hechte buurt en een opa die elke dag langskomt. Je wil weten of ze het samen aankunnen.", "balans", "Je weegt risicofactoren af tegen beschermende factoren: draaglast tegenover draagkracht."],
  ["In een verslag staan alleen problemen: ontslag, echtscheiding, een klein appartement. Jij wil ook de krachten van dit gezin in kaart brengen, van kind tot maatschappij.", "balans", "Het balansmodel is krachtgericht en werkt op micro-, meso- en macroniveau."],
  ["Lars (8) ontploft bij elk conflict op de speelplaats. Je vraagt je af of hij al kan wat je van een achtjarige verwacht bij ruzies.", "comp", "Je vergelijkt vaardigheden met de ontwikkelingstaken van zijn leeftijd."],
  ["Inaya (16) moet sinds kort zelf haar afspraken, geld en huiswerk regelen. Dat loopt mis. Is ze overbevraagd of mist ze vaardigheden?", "comp", "Probleemgedrag door te moeilijke taken of te weinig vaardigheden is de kern van het competentiemodel."],
  ["Een alleenstaande papa zegt dat hij niemand heeft om mee te praten. Voor de praktische dingen helpt zijn zus wel. Je wil zien welke hulp hij al krijgt en welke ontbreekt.", "steun", "Je bekijkt wie er steunt en welke vorm van steun het is: hier praktisch wel, emotioneel niet."],
  ["Een buurvrouw brengt soep, de huisarts geeft uitleg en een vriendin zegt: 'Je doet dat goed.' Je wil die drie vormen van hulp benoemen.", "steun", "Praktische of materiële steun, cognitieve steun en waarderingssteun."],
  ["Een mama belt over het slaapgedrag van haar peuter. Je moet snel inschatten of een folder volstaat of dat er meer hulp nodig is.", "kous", "De driehoeken koppelen de ernst van de situatie aan de hulp die erbij past."],
  ["Ouders voelen zich al maanden machteloos en hebben niemand meer rond zich. Je wil bepalen hoe zwaar de situatie weegt.", "kous", "Je kijkt naar competentiegevoel en netwerk om het niveau te bepalen: dit wijst op nood."]
];

const KOMPAS = ["Participatief", "Afstemmend", "Begeleidend", "Verduidelijkend", "Eisend", "Dominerend", "Opgevend", "Afwachtend"];
const DIMENSIES = ["Autonomie-ondersteuning", "Structuur", "Controle", "Chaos"];

// [situatie, uitspraak, index in KOMPAS, waarom]
const KOMPASVRAGEN = [
  ["Huisregels", "Welke afspraak over de tv zouden jullie zelf voorstellen?", 0, "De ouder gaat in dialoog en geeft inspraak."],
  ["Klusjes", "Wil je liever de tafel dekken of de vaat doen?", 0, "Er is ruimte voor keuze."],
  ["Vakantie", "Zet alle ideeën op een blad, dan kiezen we samen.", 0, "Het kind beslist mee."],
  ["Ruzie met een vriend", "Ik zie dat je er verdrietig van bent. Wil je erover vertellen?", 1, "De ouder erkent het gevoel en nodigt uit om te praten."],
  ["Fietshelm", "Hij zit niet lekker, dat snap ik. Hij beschermt je hoofd als je valt.", 1, "Erkenning en zinvolle uitleg vanuit het kind."],
  ["Eerste schooldag", "Spannend, hé? Wat maakt je het meest zenuwachtig?", 1, "De ouder bekijkt de situatie door de ogen van het kind."],
  ["Spreekbeurt", "We oefenen het begin samen, daarna probeer jij de rest.", 2, "Hulp op maat, waarna het kind zelf verder kan."],
  ["Slechte toets", "Laten we kijken waar het misging en wat je volgende keer anders doet.", 2, "Samen constructief stilstaan bij fouten."],
  ["Veters strikken", "Jij maakt de eerste lus, ik toon je de tweede nog eens.", 2, "De ouder schat in wat al lukt en vult aan."],
  ["Weekend", "Om elf uur ben je thuis. Lukt dat niet, dan bel je vooraf.", 3, "Een heldere verwachting, vooraf uitgesproken."],
  ["Speelgoed", "Voor het eten ligt alles in de bak. Ik kom straks kijken.", 3, "Duidelijke verwachting en opvolging."],
  ["Bibliotheek", "Hier fluisteren we, zodat iedereen kan lezen.", 3, "Het kind weet precies wat er verwacht wordt."],
  ["Huiswerk", "Nu beginnen, en geen gemaar!", 4, "Bevelende taal zonder ruimte voor tegenspraak."],
  ["Schoenen", "Aandoen. Nu. Anders mag je morgen niet naar het feestje.", 4, "Dreigen met een sanctie om gedrag af te dwingen."],
  ["Groenten", "Je eet dat op omdat ik het zeg.", 4, "Plicht en macht, zonder uitleg over het gedrag."],
  ["Rapport", "Na alles wat ik voor jou doe, kom je hiermee af?", 5, "De ouder praat het kind een schuldgevoel aan."],
  ["Huilbui", "Wat een baby ben jij, op jouw leeftijd.", 5, "Schaamte opwekken en op de persoon spelen."],
  ["Voetbal", "Je zus kon dat wel. Met jou is het altijd iets.", 5, "Vergelijken en kleineren raakt de persoon zelf."],
  ["Ruzie tussen broers", "Zoek het zelf uit, ik bemoei me er niet meer mee.", 6, "De ouder trekt zich terug en grijpt niet meer in."],
  ["Spijbelen", "Ik heb al genoeg gezegd. Doe wat je wil.", 6, "Er is geen energie of steun meer voor het kind."],
  ["Gamen", "Laat hem maar. Er is toch niets aan te doen.", 6, "Het gedrag wordt genegeerd."],
  ["Zakgeld", "We zien wel als het op is.", 7, "Geen afspraken vooraf, pas reageren als er iets gebeurt."],
  ["Eerste fuif", "Ik heb er niets over gezegd. Als er iets is, hoor ik het wel.", 7, "Afwachten tot er een probleem is."],
  ["Naar bed gaan", "Hij gaat meestal wel vanzelf slapen. Een vast uur hebben we niet.", 7, "De zaken op hun beloop laten, zonder structuur."]
];

const NIVEAUS = ["Opvoedingsvraag", "Opvoedingsspanning", "Opvoedingscrisis", "Opvoedingsnood"];
const HULP = ["Voorlichting", "Ondersteuning", "Hulpverlening", "Hulpverlening"];

// [casus, index in NIVEAUS, waarom]
const KOUSEMAKER = [
  ["Een papa vraagt vanaf welke leeftijd zijn dochter alleen naar de bakker kan. Zijn broer gaf hem al een tip.", 0, "Een gewone vraag. Hij voelt zich competent en zijn netwerk helpt."],
  ["Mama wil weten hoeveel fruit een baby van zeven maanden mag. Ze leest een folder en is gerustgesteld.", 0, "Informatie volstaat om verder te kunnen."],
  ["Ouders wisselen aan de schoolpoort uit hoe zij het eerste zakgeld aanpakten.", 0, "Ervaringen delen past bij gewone opvoedingsvragen."],
  ["Al weken is elk avondmaal een strijd. Mama probeerde al van alles en begint te twijfelen of ze het wel goed doet.", 1, "Het lukt niet meer vlot en ze twijfelt aan zichzelf. Het loopt nog niet uit de hand."],
  ["Een koppel kibbelt vaak over de regels voor hun puber. Vrienden geven raad, maar dat helpt maar half.", 1, "Beginnende problemen, en het netwerk schiet soms tekort."],
  ["Papa ziet op tegen de ochtenden. Zijn zoon treuzelt en papa roept vaker dan hij wil. Hij zoekt een cursus.", 1, "Lichte stress en nood aan vrijblijvend advies of steun."],
  ["Na het plotse overlijden van oma loopt de jongste weg van huis. De ouders bellen in paniek naar het CLB.", 2, "Een gebeurtenis maakt de situatie acuut. Er is snel gerichte hulp nodig."],
  ["Mama verloor vorige week haar werk. Gisteren sloot ze haar zoon uit onmacht op in zijn kamer en ze schrok van zichzelf.", 2, "Een noodoplossing in een acute situatie. Haar gevoel van competentie is tijdelijk weg."],
  ["Een ruzie over de gsm loopt zo uit de hand dat de dochter bij een vriendin gaat slapen. Zo erg was het nog nooit.", 2, "De situatie escaleert plots."],
  ["Al drie jaar volgt de ene crisis op de andere. Familie ziet het gezin niet meer en de ouders zien geen uitweg.", 3, "Hardnekkig, geen netwerk en geen perspectief."],
  ["Beide ouders zijn verslaafd, de kinderen gaan amper naar school en eerdere hulp viel telkens stil. Mama zegt: 'Ik kan dit niet.'", 3, "Complexe problemen die lang duren, met machteloze ouders."],
  ["Een alleenstaande papa met een zware depressie zorgt al jaren zonder hulp voor drie kinderen. Alles loopt vast en hij heeft niemand.", 3, "Langdurig, complex en zonder netwerk. Intensieve hulp is nodig."]
];

// [hoofdstuk, vraag, [juist, fout, fout, fout], uitleg]
const QUIZ = [
  [1, "Een begeleider merkt dat Sam stiller is dan anders en gaat rustig naast hem zitten. Welk uitgangspunt herken je?", ["Emotionele steun en sensitieve responsiviteit", "Interacties tussen kind en ouders ondersteunen", "Structureren en grenzen stellen", "Informatie geven en uitleggen"], "Hij vangt een signaal op, interpreteert het en handelt ernaar."],
  [1, "Een ouder vindt huisdieren kopen eigenlijk fout, maar geeft toch een hamster cadeau. Wat botst hier?", ["De ideële en de materiële dimensie", "Het persoonlijke en gedeelde referentiekader", "Primaire en secundaire socialisatie", "Assimilatie en accommodatie"], "Het denken (ideëel) en het doen (materieel) komen niet overeen."],
  [1, "Welke vraag is een trage vraag?", ["Willen we dat ons kind altijd bereikbaar is?", "Hoeveel uur slaapt een kind van acht best?", "Vanaf welke maand mag een baby pap eten?", "Hoe leer ik mijn peuter op het potje gaan?"], "Trage vragen gaan over waarden en zin, niet over techniek."],
  [1, "In een leefgroep gelden veel verboden, maar niemand weet wat de dag brengt. Wat klopt?", ["Er is veel controle en weinig structuur", "Er is veel structuur en weinig controle", "Er is een open leefklimaat met strenge regels", "Er is evenwicht tussen structuur en vrijheid"], "Controle en structuur zijn niet hetzelfde. Dit wijst op een gesloten leefklimaat."],
  [1, "Een juf geeft een opdracht die net te moeilijk is en helpt op weg. Bij wie past dat?", ["Vygotsky", "Piaget", "Steiner", "Baumrind"], "Ze werkt in de zone van de naaste ontwikkeling."],
  [1, "Welke uitspraak past bij nature?", ["De aanleg bepaalt welke richting het kind uitgaat", "Een kind wordt geboren als een onbeschreven blad", "De omgeving vormt het kind van buitenaf", "Aanleg en omgeving werken altijd samen"], "Bij nature kan de omgeving alleen goede kansen scheppen."],
  [1, "Wat maakt differentieel opvoeden schadelijk?", ["Dat een kind het als oneerlijk ervaart", "Dat ouders erover praten met de kinderen", "Dat kinderen verschillende hobby's hebben", "Dat het ene kind meer hulp nodig heeft"], "Niet het verschil zelf, maar ervaren oneerlijkheid is het probleem."],
  [1, "Welke stijl heeft bij Baumrind veel controle en veel warmte?", ["Autoritatief", "Autoritair", "Permissief", "Verwaarlozend"], "Autoritatief heet ook democratisch. Autoritair heeft weinig warmte."],
  [2, "Wie zegt dat opvoeden geen vast doel heeft, wel goede bedoelingen?", ["Kok", "Langeveld", "Haim Omer", "Vansteenkiste"], "Voor Kok is opvoeden functioneel, voor Langeveld intentioneel."],
  [2, "Een kind oefent piano omdat het zich anders schuldig voelt. Welke motivatie is dat?", ["Gecontroleerd, met druk van binnenuit", "Gecontroleerd, met druk van buitenaf", "Autonoom, want het kind kiest zelf", "Intrinsiek, want het oefent vrijwillig"], "Schuldgevoel is interne druk: geïntrojecteerde regulatie."],
  [2, "Een jongere spaart omdat hij echt graag wil reizen, niet omdat sparen leuk is. Welke motivatie is dat?", ["Extrinsiek en autonoom", "Extrinsiek en gecontroleerd", "Intrinsiek en autonoom", "Intrinsiek en gecontroleerd"], "Het doel is persoonlijk waardevol, maar de activiteit zelf niet leuk."],
  [2, "Welke beloning past het best bij de ZDT?", ["'Je hebt vandaag langer doorgezet dan gisteren.'", "'Wie eerst klaar is, krijgt een sticker.'", "'Als je opruimt, krijg je twee euro.'", "'Alleen de beste tekening komt aan de muur.'"], "Dit informeert over vooruitgang en vergelijkt het kind met zichzelf."],
  [2, "Mama merkt dat haar zoon ontwijkend antwoordt. Ze vraagt met wie hij afspreekt en wanneer hij thuis is. Welk niveau van waakzame zorg is dat?", ["Gericht vragen", "Open dialoog", "Eenzijdige acties", "Volharding en herstel"], "Ze is ongerust en vraagt gericht door."],
  [2, "Een ouder zegt na een ruzie: 'Ik keur dit af. We praten morgen verder.' Welk principe is dat?", ["Volharding, uitstel en herstel", "Transparantie en netwerk", "Controle en straf", "Open dialoog"], "Het ijzer smeden als het koud is."],
  [2, "Wat hoort bij traditionele autoriteit?", ["Problemen binnenskamers houden", "Buren en familie erbij betrekken", "Eigen gedrag onder controle houden", "Reageren als er weer rust is"], "Geheimhouding staat tegenover transparantie."],
  [3, "Een meisje van negen verzorgt in het jaar 1500 haar broertjes en kookt mee. Welk kindbeeld past daarbij?", ["Volwassene in zakformaat", "Bewoner van jeugdland", "Volwaardig rechtssubject", "Kind als consument"], "Vanaf 6 à 7 jaar draaide een kind mee in de volwassen wereld."],
  [3, "Artsen meten kinderen op en leggen vast wat normaal is. Hoe noemt Vanobbergen dat?", ["Medicalisering", "Pedagogisering", "Commercialisering", "Normalisering"], "Zo werd het makkelijker om afwijkingen van de norm vast te stellen."],
  [3, "Een leerlingenraad beslist mee over de speelplaats. Welke P is dat?", ["Participation", "Protection", "Provision", "Pedagogisering"], "Inspraak in beslissingen die voor kinderen belangrijk zijn."],
  [3, "Wat is de kwalitatieve transitie bij superdiversiteit?", ["Er is meer diversiteit binnen de diversiteit", "Er wonen meer mensen met een migratieachtergrond", "Diversiteit wordt steeds meer als gewoon gezien", "Er komen meer verschillende gezinsvormen bij"], "Verschillen binnen een groep zijn vaak groter dan die tussen groepen."],
  [4, "Papa's fabriek sluit. Zijn dochter komt daar nooit, maar thuis is er spanning. Welk systeem is de fabriek?", ["Exosysteem", "Microsysteem", "Mesosysteem", "Chronosysteem"], "Het kind is er niet aanwezig, maar voelt wel de gevolgen."],
  [4, "Waar zet je het inkomen van de ouders in het balansmodel?", ["Macroniveau", "Mesoniveau", "Microniveau", "Exoniveau"], "Sociaaleconomische gezinsfactoren staan op macroniveau. Een exoniveau bestaat daar niet."],
  [4, "Een oma zegt tegen haar dochter: 'Ik heb veel respect voor hoe jij dat doet.' Welke steun is dat?", ["Waarderingssteun", "Cognitieve steun", "Praktische steun", "Materiële steun"], "Ze toont waardering en respect."],
  [4, "Een vader is boos om wie zijn zoon is, niet om wat hij deed. Wat loopt er mis?", ["Het klimaat, want de relatie is verstoord", "De situatiehantering, want hij stuurt te weinig", "Het pedagogisch besef, want hij kent de leeftijd niet", "De categorie, want het gaat om verzorgen"], "Pedagogische boosheid gaat over gedrag en is snel voorbij."],
  [4, "Wat klopt over het opvoedingskompas?", ["Je bekijkt gedrag per situatie", "Je geeft elke ouder één vast label", "Het is gebaseerd op het behaviorisme", "Controle en structuur horen samen rechts"], "Het kompas dient om te reflecteren, niet om ouders in te delen."],
  [5, "Waarmee houdt orthopedagogiek zich bezig?", ["Ernstige problemen in opvoeding of ontwikkeling", "Alle gewone vragen die ouders zich stellen", "De begeleiding van volwassenen op het werk", "De geschiedenis van het onderwijs"], "Men spreekt ook van bijzondere of specifieke opvoeding."]
];

// Eerst zelf schrijven, daarna vergelijken met deze zes elementen.
const ZESPUNTEN = [
  ["Pedagogisch klimaat", ["Sfeer en omgeving in elke opvoedingscontext", "Leefklimaat als eerstegraadsstrategie van Kok", "Basisbehoeften als basis: autonomie, verbondenheid, competentie", "Relatie en bed-bad-brood", "De zes uitgangspunten, met uitleg", "Open tegenover gesloten leefklimaat"]],
  ["Referentiekader", ["Geheel van kennis, ervaringen, waarden en normen: de bril", "Komt uit sociale situatie, opvoeding en onderwijs", "Persoonlijk referentiekader: de rugzak", "Gedeeld referentiekader", "Veranderlijk en dynamisch", "Zit in de ideële dimensie en stuurt de materiële"]],
  ["Pedagogische verantwoordelijkheid", ["Ligt bij de opvoeder, beïnvloeden is niet opvoeden", "Circulair proces: het kind geeft wel betekenis", "Neemt af als het kind ouder wordt", "Niet verantwoordelijk voor alle invloeden, wel voor de omgeving vormgeven", "Macht moet je kunnen verantwoorden", "Evenwicht tussen sturen en volgen"]],
  ["Opvoeden volgens Kok", ["De relatie als grondslag", "Complementair: het kind vraagt, de opvoeder geeft", "Klimaat scheppen", "Situatie hanteren", "Functioneel, geen vast doel", "Kindperspectief wordt belangrijker"]],
  ["Opvoeden volgens Langeveld", ["Omgang tussen volwassenen en kinderen", "Intentioneel", "Doel: zelfverantwoordelijke zelfbepaling", "Ingrijpen in liefde en vertrouwen", "Zichzelf overbodig maken", "Het kind maakt waarden eigen, theorie is normatief"]],
  ["Zelfdeterminatietheorie", ["Deci en Ryan, reactie op het behaviorisme", "Drie universele basisbehoeften", "Vitamines voor groei", "Drie dimensies met bouwstenen en tegenpolen", "Autonomie met legitieme grenzen", "Autonome en gecontroleerde motivatie"]],
  ["Nieuwe autoriteit", ["Haim Omer, Gandhi en King", "Tussen traditionele autoriteit en het vacuüm in", "Zelfcontrole en verzet", "Waakzame zorg met drie niveaus", "Transparantie en netwerk", "Volharding, uitstel en herstel"]],
  ["Jeugdland", ["Term van Lea Dasberg", "Oorsprong in de Verlichting", "Eigen kleding, boeken, school en jeugdbeweging", "Nadruk op bescherming", "Arbeiderskinderen pas zo'n 150 jaar later", "Kritiek: vroeg rijp, laat mondig"]],
  ["Opvoedingskompas", ["Vansteenkiste en Soenens, gebaseerd op de ZDT", "Twee assen: vitamine-arm of -rijk, kind of ouder leidt", "Vier dimensies", "Acht benaderingen", "Reflecteren, niet indelen", "Gedrag wisselt door stress en eigen behoeften"]],
  ["Ecologisch systeemmodel", ["Microsystemen", "Mesosysteem: relaties ertussen", "Exosysteem: kind niet aanwezig", "Macrosysteem: cultuur, politiek, economie", "Chronosysteem: tijd, intern en extern", "Invloed in twee richtingen"]],
  ["Balansmodel", ["Bakker, krachtgericht", "Draaglast: taken en risicofactoren", "Draagkracht: competenties en beschermende factoren", "Micro-, meso- en macroniveau", "Problemen als risico's zich opstapelen", "Compenseren kan over niveaus heen, sociale steun is belangrijk"]]
];
