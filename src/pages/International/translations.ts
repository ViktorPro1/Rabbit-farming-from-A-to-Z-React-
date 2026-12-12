// Тексти сторінки «Інтернаціонал» (/international) десятьма мовами.
// Це єдиний виняток із правила 6 в AGENTS.md: статична сторінка для
// закордонних партнерів, без i18n-бібліотек і без перемикача мов на сайті.
// Усі твердження взяті з README, сторінки «Партнерство» та реальних
// можливостей платформи; нових обіцянок тут немає.
//
// Змінено 2026-12-10 (перевірка правопису), що саме і чому:
// - заголовок файлу: «п'ятьма мовами» -> «сімома» (мов стало 7);
// - EN: кнопки «Write by email» -> «Send an email», «Open Ukrainian site» ->
//   «Open the Ukrainian site» (без артикля звучало неприродно);
// - CS: «Dostupný v placeném předplatném» -> «Dostupné v rámci placeného
//   předplatného» (узгодження з переліком функцій, природніша форма);
// - DE: «Werkzeuge & App» -> «Werkzeuge und App» (як в інших блоках без &);
//   «Veredelung» -> «Verarbeitung» («Veredelung» означає облагороджування,
//   а не крафтову переробку);
// - FR: «éleveur praticien» -> «éleveur en activité»; «mise en avant
//   partenaire» -> «mise en avant d'un partenaire»; дієприкметникову
//   конструкцію про переклад браузера замінено на «tandis que ... suffit»;
// - IT: «allevatore praticante» -> «allevatore in attività» (praticante =
//   стажист); «gestione del gruppo» -> «gestione dell'allevamento»;
// - ES: «en inglés o ucraniano» -> «en inglés o en ucraniano»;
// - PL/IT/ES, блок «Контакт»: неформальне «ти» замінено на ввічливу форму,
//   як у DE/FR/CS (для ділових партнерів): PL «Napisz do nas… Możesz» ->
//   «Prosimy o wiadomość e-mail… Można pisać», IT «Inviaci… tua… Puoi» ->
//   «Ci invii… sua… Può», ES «Envíanos… tu… Puedes» -> «Envíenos… su… Puede»;
//   кнопки PL/IT переведено в нейтральний інфінітив, як у DE/FR/CS/ES
//   («Napisać e-mail», «Scrivere un'e-mail»).

// Змінено 2026-12-09: додано it (Italiano) та es (Español) до початкових 5 мов.
// Змінено 2026-12-12: додано сусідів України — sk (Slovenčina), hu (Magyar), ro (Română);
// румунська вкладка покриває й Молдову (державна мова там румунська), окремої
// «молдовської» немає. Усього 10 мов. Порядок вкладок: EN, сусіди й регіон
// (PL, SK, HU, RO, CS), далі DE, FR, IT, ES. Заголовок файлу «сімома мовами» -> «десятьма».
export type Lang =
    | "en"
    | "pl"
    | "sk"
    | "hu"
    | "ro"
    | "cs"
    | "de"
    | "fr"
    | "it"
    | "es";

export const LANGS: Lang[] = [
    "en",
    "pl",
    "sk",
    "hu",
    "ro",
    "cs",
    "de",
    "fr",
    "it",
    "es",
];

// Та сама пошта, що вже опублікована на сторінці «Партнерство».
export const CONTACT_EMAIL = "rabbit.farming.ua@gmail.com";
export const MAIL_SUBJECT = "Rabbit Farming from A to Z - cooperation";

export interface Content {
    /** Назва мови її ж мовою (для вкладки) */
    label: string;
    title: string;
    lead: string;
    facts: { value: string; label: string }[];
    aboutTitle: string;
    about: string[];
    insideTitle: string;
    inside: { title: string; text: string }[];
    whyTitle: string;
    whyIntro: string;
    why: { title: string; text: string }[];
    whyOutro: string;
    partnerTitle: string;
    partnerIntro: string;
    partner: string[];
    contactTitle: string;
    contactText: string;
    contactButton: string;
    siteButton: string;
}

export const translations: Record<Lang, Content> = {
    en: {
        label: "English",
        title: "Rabbit Farming from A to Z",
        lead: "A Ukrainian reference platform and herd-management tool for rabbit breeders. This page is a short introduction to the project for partners outside Ukraine.",
        facts: [
            { value: "200+", label: "topics in the reference" },
            { value: "24", label: "thematic sections" },
            {
                value: "PWA",
                label: "works offline, installs like an app, Android app available",
            },
        ],
        aboutTitle: "About the project",
        about: [
            "Rabbit Farming from A to Z (in Ukrainian: Кролівництво від А до Я) is an independent online reference for rabbit breeders in Ukraine. It combines a large knowledge base on housing, feeding, breeding, health, slaughter, craft products and selling with a personal cabinet for herd records.",
            "The project is developed and run by a practising rabbit breeder in the Khmelnytskyi region of Ukraine.",
        ],
        insideTitle: "What the platform offers",
        inside: [
            {
                title: "Reference library",
                text: "More than 200 topics, free for everyone: housing and cages, feeding, breeding, diseases and treatment, slaughter, craft products, selling.",
            },
            {
                title: "Personal breeder cabinet",
                text: "Animal registry, matings and litters, fattening batches, finances, farm calendar and QR passports for animals. Available with a paid subscription.",
            },
            {
                title: "Reminders",
                text: "Push and email notifications about matings, births, vaccinations and treatments.",
            },
            {
                title: "Tools and app",
                text: "Calculators, offline mode (PWA) and an Android app.",
            },
        ],
        whyTitle: "Why the platform is in Ukrainian only",
        whyIntro:
            "Rabbit Farming from A to Z is maintained exclusively in Ukrainian, without a language switcher or multilingual sections.",
        why: [
            {
                title: "Built for local conditions",
                text: "Breeds, feeding rations, veterinary preparations, farm economics and legal notes reflect Ukrainian practice and terminology.",
            },
            {
                title: "Editorial accuracy first",
                // Змінено 2026-12-09: замінено "across five languages" на "across multiple languages"
                // для узгодженості з PL/CS/DE/FR, бо йдеться про мови сайту загалом.
                text: "The reference covers over 200 topics, including diseases and treatment. Keeping medical and dosage details verified across multiple languages by a single author is not realistic.",
            },
            {
                title: "No outdated translations",
                text: "One living Ukrainian edition ensures every update reaches readers immediately, while browser translation handles occasional reading.",
            },
        ],
        whyOutro:
            "This single page gives international partners a clear overview of the platform and how to contact us.",
        partnerTitle: "Cooperation opportunities",
        partnerIntro:
            "We are open to working with companies and specialists from Ukraine and abroad whose products or services help rabbit farmers:",
        // Змінено 2026-12-09: формулювання пунктів вирівняно за форматом PL/CS/DE/FR
        // («Manufacturers and suppliers...» замість переліку без суб'єктів).
        partner: [
            "Manufacturers and suppliers of compound feeds, grain mixes, premixes and feed additives",
            "Producers of cages, drinkers, feeders and rabbitry equipment",
            "Veterinary clinics, diagnostics, vaccines and medicines",
            "Wholesale buyers and processors of rabbit meat, pelts or wool",
            "Partner blocks on the platform, barter or joint informational projects",
        ],
        contactTitle: "Get in touch",
        contactText:
            "Send us an email with a short description of your company and cooperation format. You may write in English or Ukrainian.",
        contactButton: "Send an email",
        siteButton: "Open the Ukrainian site",
    },

    pl: {
        label: "Polski",
        title: "Hodowla królików od A do Z",
        lead: "Ukraińska platforma informacyjna oraz narzędzie do prowadzenia stada dla hodowców królików. Ta strona krótko przedstawia projekt partnerom spoza Ukrainy.",
        facts: [
            { value: "200+", label: "tematów w bazie wiedzy" },
            { value: "24", label: "działy tematyczne" },
            {
                value: "PWA",
                label: "działa offline, instaluje się jak aplikacja, dostępna wersja na Androida",
            },
        ],
        aboutTitle: "O projekcie",
        about: [
            "Hodowla królików od A do Z (ukr. Кролівництво від А до Я) to niezależny serwis internetowy dla hodowców królików w Ukrainie. Łączy obszerną bazę wiedzy o utrzymaniu, żywieniu, rozrodzie, zdrowiu, uboju, produktach rzemieślniczych i sprzedaży z osobistym panelem do ewidencji stada.",
            "Projekt jest rozwijany i prowadzony przez praktykującego hodowcę królików z obwodu chmielnickiego w Ukrainie.",
        ],
        insideTitle: "Co oferuje platforma",
        inside: [
            {
                title: "Baza wiedzy",
                text: "Ponad 200 tematów bezpłatnie dla wszystkich: pomieszczenia i klatki, żywienie, rozród, choroby i leczenie, ubój, produkcja rzemieślnicza, sprzedaż.",
            },
            {
                title: "Osobisty panel hodowcy",
                text: "Rejestr zwierząt, krycia i wykoty, partie tuczu, finanse, kalendarz gospodarstwa oraz paszporty QR dla zwierząt. Dostępny w ramach płatnej subskrypcji.",
            },
            {
                title: "Przypomnienia",
                text: "Powiadomienia push i e-mail o kryciach, wykotach, szczepieniach i zabiegach.",
            },
            {
                title: "Narzędzia i aplikacja",
                text: "Kalkulatory, tryb offline (PWA) oraz aplikacja na system Android.",
            },
        ],
        whyTitle: "Dlaczego serwis działa tylko po ukraińsku",
        whyIntro:
            "Platforma powstaje z myślą o ukraińskich hodowcach i jest prowadzona wyłącznie w języku ukraińskim, bez przełącznika języków.",
        why: [
            {
                title: "Lokalny kontekst i praktyka",
                text: "Rasy, dawki pokarmowe, preparaty weterynaryjne, ekonomika i kwestie prawne są dopasowane do realiów w Ukrainie.",
            },
            {
                title: "Odpowiedzialność za treść",
                text: "Poradnik obejmuje ponad 200 tematów, w tym leczenie i dawkowanie. Utrzymanie rzetelnych tłumaczeń w kilku językach przez jednego autora nie jest możliwe.",
            },
            {
                title: "Jedna aktualna wersja",
                text: "Prowadzenie jednej wersji językowej pozwala szybko aktualizować materiały, a w razie potrzeby treść można przetłumaczyć bezpośrednio w przeglądarce.",
            },
        ],
        whyOutro:
            "Ta strona powstała wyłącznie po to, aby zagraniczni partnerzy mogli szybko poznać projekt i nawiązać kontakt.",
        partnerTitle: "Możliwości współpracy",
        partnerIntro:
            "Jesteśmy otwarci na współpracę z firmami i specjalistami z Ukrainy oraz z zagranicy w obszarach przydatnych dla hodowców:",
        // Змінено 2026-12-09: уточнено «mieszanek paszowych i zbożowych» (без повтору «mieszanek»),
        // додано «informacyjne» в 5-й пункт і замінено «Przejdź na...» на природніше «Otwórz ukraińską stronę».
        partner: [
            "Producenci i dostawcy mieszanek paszowych i zbożowych, premiksów oraz dodatków paszowych",
            "Producenci klatek, poideł, karmideł i wyposażenia ferm",
            "Kliniki weterynaryjne, laboratoria oraz dostawcy leków i szczepionek",
            "Skup hurtowy i przetwórstwo mięsa króliczego, skór lub wełny",
            "Indywidualne formy współpracy: prezentacja partnera na platformie, barter lub wspólne projekty informacyjne",
        ],
        contactTitle: "Kontakt",
        contactText:
            "Prosimy o wiadomość e-mail z krótkim opisem działalności i propozycją współpracy. Można pisać po angielsku lub ukraińsku.",
        contactButton: "Napisać e-mail",
        siteButton: "Otwórz ukraińską stronę",
    },

    cs: {
        label: "Čeština",
        title: "Chov králíků od A do Z",
        lead: "Ukrajinská informační platforma a nástroj pro evidenci chovu králíků. Tato stránka stručně představuje projekt partnerům mimo Ukrajinu.",
        facts: [
            { value: "200+", label: "témat v příručce" },
            { value: "24", label: "tematických sekcí" },
            {
                value: "PWA",
                label: "funguje offline, lze nainstalovat jako aplikaci, k dispozici i pro Android",
            },
        ],
        aboutTitle: "O projektu",
        about: [
            "Chov králíků od A do Z (ukrajinsky Кролівництво від А до Я) je nezávislá online příručka pro chovatele králíků na Ukrajině. Spojuje rozsáhlou databázi znalostí o ustájení, krmení, plemenitbě, zdraví, porážce, řemeslných výrobcích a prodeji s osobním účtem pro evidenci stáda.",
            "Projekt vyvíjí a provozuje aktivní chovatel králíků z Chmelnycké oblasti na Ukrajině.",
        ],
        insideTitle: "Co platforma nabízí",
        inside: [
            {
                title: "Informační příručka",
                text: "Více než 200 témat zdarma pro všechny: ustájení a kotce, krmení, chov, nemoci a léčba, porážka, řemeslná výroba a prodej.",
            },
            {
                title: "Osobní účet chovatele",
                text: "Evidence zvířat, připouštění a vrhy, výkrmové skupiny, finance, kalendář hospodářství a QR pasy zvířat. Dostupné v rámci placeného předplatného.",
            },
            {
                title: "Připomínky",
                text: "Push a e-mailová upozornění na připouštění, porody, očkování a ošetření.",
            },
            {
                title: "Nástroje a aplikace",
                text: "Kalkulačky, offline režim (PWA) a aplikace pro Android.",
            },
        ],
        whyTitle: "Proč je web pouze v ukrajinštině",
        whyIntro:
            "Platforma je zaměřena výhradně na ukrajinské chovatele a je provozována pouze v ukrajinštině, bez přepínače jazyků.",
        why: [
            {
                title: "Místní podmínky a praxe",
                text: "Plemena, krmné dávky, veterinární přípravky, ekonomika i právní poznámky vycházejí z ukrajinského prostředí.",
            },
            {
                title: "Odborná přesnost",
                text: "Příručka obsahuje přes 200 témat včetně nemocí a léčby. Udržovat odborně přesné překlady ve více jazycích není v silách jednoho autora.",
            },
            {
                title: "Jediná aktuální verze",
                text: "Jeden zdrojový jazyk umožňuje průběžné aktualizace bez zastaralých mutací; pro občasné čtení postačí překladač v prohlížeči.",
            },
        ],
        whyOutro:
            "Tato stránka slouží zahraničním partnerům pro rychlé seznámení s projektem a navázání kontaktu.",
        partnerTitle: "Možnosti spolupráce",
        partnerIntro:
            "Jsme otevřeni spolupráci s firmami i odborníky z Ukrajiny a ze zahraničí, jejichž produkty nebo služby pomáhají chovatelům králíků:",
        // Змінено 2026-12-09: додано «premixů» та «informační» для узгодженості з іншими мовами,
        // а в siteButton уточнено «ukrajinský web».
        partner: [
            "Výrobci a dodavatelé krmných směsí, obilovin, premixů a doplňků výživy",
            "Výrobci kotců, napáječek, krmítek a vybavení pro chov",
            "Veterinární kliniky, laboratoře a dodavatelé léčiv či vakcín",
            "Velkoobchodní výkup a zpracování králičího masa, kožek nebo vlny",
            "Individuální formy spolupráce: partnerský blok na webu, barter nebo společné informační projekty",
        ],
        contactTitle: "Kontakt",
        contactText:
            "Napište nám e-mail se stručným představením vaší činnosti a návrhem spolupráce. Můžete psát anglicky nebo ukrajinsky.",
        contactButton: "Napsat e-mail",
        siteButton: "Přejít na ukrajinský web",
    },

    de: {
        label: "Deutsch",
        title: "Kaninchenzucht von A bis Z",
        lead: "Eine ukrainische Informationsplattform und Bestandsverwaltung für Kaninchenzüchter. Diese Seite stellt das Projekt kurz für Partner außerhalb der Ukraine vor.",
        facts: [
            { value: "200+", label: "Themen im Nachschlagewerk" },
            { value: "24", label: "Themenbereiche" },
            {
                value: "PWA",
                label: "offline nutzbar, als App installierbar, Android-App verfügbar",
            },
        ],
        aboutTitle: "Über das Projekt",
        about: [
            "Kaninchenzucht von A bis Z (ukrainisch: Кролівництво від А до Я) ist ein unabhängiges Online-Nachschlagewerk für Kaninchenhalter in der Ukraine. Es verbindet eine umfangreiche Wissensbasis zu Haltung, Fütterung, Zucht, Gesundheit, Schlachtung, handwerklicher Verarbeitung und Vermarktung mit einem persönlichen Bereich für die Bestandsführung.",
            "Das Projekt wird von einem praktizierenden Kaninchenzüchter in der Oblast Chmelnyzkyj (Ukraine) entwickelt und betrieben.",
        ],
        insideTitle: "Was die Plattform bietet",
        inside: [
            {
                title: "Wissensbibliothek",
                text: "Über 200 Themen kostenlos für alle: Ställe und Käfige, Fütterung, Zucht, Krankheiten und Behandlung, Schlachtung, Verarbeitung und Verkauf.",
            },
            {
                title: "Persönlicher Züchterbereich",
                text: "Tierregister, Deckakte und Würfe, Mastgruppen, Finanzen, Hofkalender und QR-Pässe für Tiere. Verfügbar im kostenpflichtigen Abonnement.",
            },
            {
                title: "Erinnerungen",
                text: "Push- und E-Mail-Benachrichtigungen zu Deckterminen, Würfen, Impfungen und Behandlungen.",
            },
            {
                title: "Werkzeuge und App",
                text: "Rechner für die Praxis, Offline-Modus (PWA) sowie eine Android-App.",
            },
        ],
        whyTitle: "Warum die Website nur auf Ukrainisch erscheint",
        whyIntro:
            "Die Plattform richtet sich gezielt an ukrainische Züchter und wird ausschließlich auf Ukrainisch geführt – ohne Sprachumschalter.",
        why: [
            {
                title: "Praxisbezug vor Ort",
                text: "Rassen, Futterrationen, Tierarzneimittel sowie wirtschaftliche und rechtliche Hinweise beziehen sich auf die Gegebenheiten in der Ukraine.",
            },
            {
                title: "Fachliche Genauigkeit",
                text: "Über 200 Fachthemen inklusive Krankheiten und Dosierungen lassen sich von einem einzelnen Autor nicht zuverlässig in mehreren Sprachen aktuell halten.",
            },
            {
                title: "Eine gepflegte Quelle",
                text: "Eine zentrale Sprachfassung verhindert veraltete Übersetzungen; für einzelne Seiten genügt bei Bedarf die Übersetzungsfunktion des Browsers.",
            },
        ],
        whyOutro:
            "Diese Übersichtsseite informiert internationale Partner kompakt über das Projekt und den direkten Kontaktweg.",
        partnerTitle: "Kooperationsmöglichkeiten",
        // Змінено 2026-12-09: додано уточнення в partnerIntro, «Vormischungen» у 1-й пункт
        // та замінено «Futterraufen»/«Futterautomaten» на точніше «Futtertrögen» (годівниці загалом).
        partnerIntro:
            "Wir sind offen für die Zusammenarbeit mit Unternehmen und Fachleuten aus der Ukraine und dem Ausland, deren Produkte oder Dienstleistungen Kaninchenhaltern helfen:",
        partner: [
            "Hersteller und Lieferanten von Mischfutter, Getreidemischungen, Vormischungen und Futterzusätzen",
            "Anbieter von Käfigen, Tränken, Futtertrögen und Stalltechnik",
            "Tierarztpraxen, Labore sowie Anbieter von Impfstoffen und Tierarzneien",
            "Großhandel und Verarbeitung von Kaninchenfleisch, Fellen oder Wolle",
            "Individuelle Formate: Partnerplatzierung auf der Plattform, Tauschgeschäfte oder gemeinsame Informationsprojekte",
        ],
        contactTitle: "Kontakt",
        contactText:
            "Schreiben Sie uns per E-Mail mit einer kurzen Vorstellung Ihres Unternehmens und Ihrem Kooperationsvorschlag – gerne auf Englisch oder Ukrainisch.",
        contactButton: "E-Mail schreiben",
        siteButton: "Zur ukrainischen Website",
    },

    fr: {
        label: "Français",
        title: "L'élevage de lapins de A à Z",
        lead: "Une plateforme ukrainienne de référence et de gestion de troupeau pour les éleveurs de lapins. Cette page présente brièvement le projet aux partenaires hors d'Ukraine.",
        facts: [
            { value: "200+", label: "sujets dans le guide" },
            { value: "24", label: "sections thématiques" },
            {
                value: "PWA",
                label: "fonctionne hors ligne, installable comme application, application Android disponible",
            },
        ],
        aboutTitle: "À propos du projet",
        about: [
            "L'élevage de lapins de A à Z (en ukrainien : Кролівництво від А до Я) est un guide en ligne indépendant destiné aux éleveurs de lapins en Ukraine. Il réunit une vaste base de connaissances sur le logement, l'alimentation, la reproduction, la santé, l'abattage, les produits artisanaux et la vente, ainsi qu'un espace personnel pour le suivi du cheptel.",
            "Le projet est développé et géré par un éleveur en activité dans la région de Khmelnytskyï, en Ukraine.",
        ],
        insideTitle: "Ce que propose la plateforme",
        inside: [
            {
                title: "Bibliothèque de référence",
                text: "Plus de 200 sujets en accès libre : clapiers et cages, alimentation, reproduction, maladies et soins, abattage, transformation artisanale, commercialisation.",
            },
            {
                title: "Espace personnel de l'éleveur",
                text: "Registre des animaux, saillies et portées, lots d'engraissement, finances, calendrier d'élevage et passeports QR. Accessible via un abonnement payant.",
            },
            {
                title: "Rappels",
                text: "Notifications push et e-mails pour les saillies, mises bas, vaccinations et traitements.",
            },
            {
                title: "Outils et application",
                text: "Calculateurs pratiques, mode hors ligne (PWA) et application Android.",
            },
        ],
        whyTitle: "Pourquoi le site est uniquement en ukrainien",
        whyIntro:
            "La plateforme s'adresse aux éleveurs ukrainiens et reste publiée exclusivement en ukrainien, sans sélecteur de langue.",
        why: [
            {
                title: "Adapté au contexte local",
                text: "Les races, rations alimentaires, médicaments vétérinaires ainsi que les aspects économiques et réglementaires reflètent les réalités ukrainiennes.",
            },
            {
                title: "Fiabilité éditoriale",
                text: "Le guide couvre plus de 200 sujets, dont la santé et les posologies ; maintenir des traductions techniques rigoureuses en plusieurs langues dépasse les capacités d'un auteur indépendant.",
            },
            {
                title: "Une source unique à jour",
                text: "Une seule version linguistique garantit des mises à jour immédiates, tandis que la traduction intégrée du navigateur suffit pour une lecture ponctuelle.",
            },
        ],
        whyOutro:
            "Cette page statique permet aux partenaires internationaux de comprendre rapidement le projet et de prendre contact.",
        partnerTitle: "Pistes de collaboration",
        // Змінено 2026-12-09: «ouverts aux échanges» -> «ouverts à la collaboration» (+ уточнення),
        // додано «prémix» у 1-й пункт і замінено «troc» (розмовне) на ділове «échange de services».
        partnerIntro:
            "Nous sommes ouverts à la collaboration avec des entreprises et spécialistes d'Ukraine ou de l'étranger dont les produits ou services aident les éleveurs :",
        partner: [
            "Fabricants et fournisseurs d'aliments composés, mélanges céréaliers, prémix et compléments",
            "Fabricants de cages, abreuvoirs, mangeoires et équipements d'élevage",
            "Cliniques vétérinaires, laboratoires et distributeurs de vaccins ou produits de soin",
            "Achat en gros et transformation de viande de lapin, peaux ou laine",
            "Formats sur mesure : mise en avant d'un partenaire sur la plateforme, échange de services ou projets d'information communs",
        ],
        contactTitle: "Contact",
        contactText:
            "Envoyez-nous un e-mail présentant brièvement votre activité et votre proposition de partenariat. Vous pouvez écrire en anglais ou en ukrainien.",
        contactButton: "Envoyer un e-mail",
        siteButton: "Ouvrir le site ukrainien",
    },

    it: {
        label: "Italiano",
        title: "Coniglicoltura dalla A alla Z",
        lead: "Una piattaforma informativa ucraina e uno strumento per la gestione dell'allevamento di conigli. Questa pagina presenta brevemente il progetto ai partner fuori dall'Ucraina.",
        facts: [
            { value: "200+", label: "argomenti nella guida" },
            { value: "24", label: "sezioni tematiche" },
            {
                value: "PWA",
                label: "funziona offline, installabile come app, app Android disponibile",
            },
        ],
        aboutTitle: "Sul progetto",
        about: [
            "Coniglicoltura dalla A alla Z (in ucraino: Кролівництво від А до Я) è una guida online indipendente per gli allevatori di conigli in Ucraina. Unisce un'ampia base di conoscenze su stabulazione, alimentazione, riproduzione, salute, macellazione, prodotti artigianali e vendita a un'area personale per la gestione dell'allevamento.",
            "Il progetto è sviluppato e gestito da un allevatore in attività nella regione di Khmelnytskyi, in Ucraina.",
        ],
        insideTitle: "Cosa offre la piattaforma",
        inside: [
            {
                title: "Biblioteca di riferimento",
                text: "Oltre 200 argomenti gratuiti per tutti: ricoveri e gabbie, alimentazione, riproduzione, malattie e cure, macellazione, lavorazione artigianale, vendita.",
            },
            {
                title: "Area personale dell'allevatore",
                text: "Registro degli animali, accoppiamenti e parti, lotti da ingrasso, finanze, calendario dell'allevamento e passaporti QR per i capi. Disponibile con abbonamento a pagamento.",
            },
            {
                title: "Promemoria",
                text: "Notifiche push ed e-mail su accoppiamenti, parti, vaccinazioni e trattamenti.",
            },
            {
                title: "Strumenti e app",
                text: "Calcolatori pratici, modalità offline (PWA) e applicazione Android.",
            },
        ],
        whyTitle: "Perché il sito è solo in ucraino",
        whyIntro:
            "La piattaforma è rivolta agli allevatori ucraini ed è gestita esclusivamente in ucraino, senza selettore di lingua.",
        why: [
            {
                title: "Pensata per il contesto locale",
                text: "Razze, razioni alimentari, farmaci veterinari, aspetti economici e note legali rispecchiano la realtà dell'Ucraina.",
            },
            {
                title: "Accuratezza editoriale",
                text: "La guida copre oltre 200 temi, incluse malattie e posologie; mantenere traduzioni tecniche verificate in più lingue da un solo autore non è sostenibile.",
            },
            {
                title: "Un'unica fonte aggiornata",
                text: "Una sola edizione in ucraino assicura aggiornamenti immediati, mentre la traduzione del browser basta per una lettura occasionale.",
            },
        ],
        whyOutro:
            "Questa pagina statica offre ai partner internazionali una panoramica chiara del progetto e di come contattarci.",
        partnerTitle: "Opportunità di collaborazione",
        partnerIntro:
            "Siamo aperti a collaborare con aziende e specialisti dall'Ucraina e dall'estero i cui prodotti o servizi aiutano gli allevatori di conigli:",
        partner: [
            "Produttori e fornitori di mangimi composti, miscele di cereali, premiscele e additivi",
            "Produttori di gabbie, abbeveratoi, mangiatoie e attrezzature per allevamenti",
            "Cliniche veterinarie, laboratori e fornitori di vaccini e farmaci veterinari",
            "Acquisto all'ingrosso e lavorazione di carne di coniglio, pelli o lana",
            "Formule personalizzate: spazio partner sulla piattaforma, baratto o progetti informativi comuni",
        ],
        contactTitle: "Contatti",
        contactText:
            "Ci invii un'e-mail con una breve descrizione della sua attività e della proposta di collaborazione. Può scrivere in inglese o in ucraino.",
        contactButton: "Scrivere un'e-mail",
        siteButton: "Apri il sito ucraino",
    },

    es: {
        label: "Español",
        title: "Cunicultura de la A a la Z",
        lead: "Una plataforma informativa ucraniana y herramienta de gestión de granjas para cunicultores. Esta página presenta brevemente el proyecto a socios fuera de Ucrania.",
        facts: [
            { value: "200+", label: "temas en la guía" },
            { value: "24", label: "secciones temáticas" },
            {
                value: "PWA",
                label: "funciona sin conexión, instalable como aplicación, app Android disponible",
            },
        ],
        aboutTitle: "Sobre el proyecto",
        about: [
            "Cunicultura de la A a la Z (en ucraniano: Кролівництво від А до Я) es una guía en línea independiente para cunicultores en Ucrania. Combina una amplia base de conocimientos sobre alojamiento, alimentación, reproducción, salud, sacrificio, productos artesanales y venta con un panel personal para el registro de la granja.",
            // Змінено 2026-12-09: «Jmelnitski» -> «Khmelnytskyi» (офіційна українська латинізація, як у EN/IT).
            "El proyecto es desarrollado y gestionado por un cunicultor en activo de la región de Khmelnytskyi, en Ucrania.",
        ],
        insideTitle: "Qué ofrece la plataforma",
        inside: [
            {
                title: "Biblioteca de consulta",
                text: "Más de 200 temas gratuitos para todos: instalaciones y jaulas, alimentación, cría, enfermedades y tratamiento, sacrificio, producción artesanal y venta.",
            },
            {
                title: "Panel personal del criador",
                text: "Registro de animales, cubriciones y partos, lotes de engorde, finanzas, calendario de la granja y pasaportes QR. Disponible mediante suscripción de pago.",
            },
            {
                title: "Recordatorios",
                text: "Notificaciones push y por correo electrónico sobre cubriciones, partos, vacunaciones y tratamientos.",
            },
            {
                title: "Herramientas y app",
                text: "Calculadoras prácticas, modo sin conexión (PWA) y aplicación para Android.",
            },
        ],
        whyTitle: "Por qué el sitio está solo en ucraniano",
        whyIntro:
            "La plataforma está enfocada en los cunicultores de Ucrania y se mantiene exclusivamente en ucraniano, sin selector de idioma.",
        why: [
            {
                title: "Adaptado al entorno local",
                text: "Las razas, raciones alimenticias, medicamentos veterinarios, economía y notas legales reflejan la práctica y normativa en Ucrania.",
            },
            {
                title: "Rigor editorial",
                text: "La guía abarca más de 200 temas, incluidas enfermedades y dosis; mantener traducciones técnicas precisas en varios idiomas por un solo autor no es viable.",
            },
            {
                title: "Una única fuente al día",
                text: "Una sola edición en ucraniano garantiza actualizaciones inmediatas, mientras que el traductor del navegador cubre lecturas puntuales.",
            },
        ],
        whyOutro:
            "Esta página estática permite a los socios internacionales conocer rápidamente el proyecto y ponerse en contacto.",
        partnerTitle: "Oportunidades de colaboración",
        partnerIntro:
            "Estamos abiertos a colaborar con empresas y especialistas de Ucrania y del extranjero cuyos productos o servicios ayuden a los cunicultores:",
        partner: [
            "Fabricantes y proveedores de piensos compuestos, mezclas de cereales, premezclas y aditivos",
            "Fabricantes de jaulas, bebederos, comederos y equipamiento para granjas",
            "Clínicas veterinarias, laboratorios y proveedores de vacunas o medicamentos",
            "Compra al por mayor y transformación de carne de conejo, pieles o lana",
            "Formatos a medida: bloque de socio en la plataforma, trueque o proyectos informativos conjuntos",
        ],
        contactTitle: "Contacto",
        contactText:
            "Envíenos un correo electrónico con una breve descripción de su empresa y su propuesta de colaboración. Puede escribir en inglés o en ucraniano.",
        contactButton: "Enviar un correo",
        siteButton: "Abrir el sitio ucraniano",
    },

    sk: {
        label: "Slovenčina",
        title: "Chov králikov od A po Z",
        lead: "Ukrajinská informačná platforma a nástroj na vedenie evidencie stáda pre chovateľov králikov. Táto stránka je stručným predstavením projektu pre partnerov mimo Ukrajiny.",
        facts: [
            { value: "200+", label: "tém v príručke" },
            { value: "24", label: "tematických sekcií" },
            {
                value: "PWA",
                label: "funguje offline, inštaluje sa ako aplikácia, k dispozícii je aplikácia pre Android",
            },
        ],
        aboutTitle: "O projekte",
        about: [
            "„Chov králikov od A po Z“ (po ukrajinsky Кролівництво від А до Я) je nezávislý internetový portál pre chovateľov králikov na Ukrajine. Spája rozsiahlu znalostnú bázu o ustajnení, kŕmení, rozmnožovaní, zdraví, porážke, remeselných výrobkoch a predaji s osobným účtom na vedenie evidencie stáda.",
            "Projekt vytvára a rozvíja aktívny chovateľ králikov z Chmeľnickej oblasti na Ukrajine.",
        ],
        insideTitle: "Čo platforma ponúka",
        inside: [
            {
                title: "Príručka",
                text: "Viac ako 200 tém zadarmo pre každého: ustajnenie a klietky, kŕmenie, rozmnožovanie, choroby a liečba, porážka, remeselné výrobky, predaj.",
            },
            {
                title: "Osobný účet chovateľa",
                text: "Evidencia zvierat, pripúšťanie a vrhy, výkrmové skupiny, financie, kalendár farmy a QR pasy zvierat. Dostupné v rámci plateného predplatného.",
            },
            {
                title: "Pripomienky",
                text: "Push a e-mailové upozornenia na pripúšťanie, pôrody, očkovanie a liečbu.",
            },
            {
                title: "Nástroje a aplikácia",
                text: "Kalkulačky, režim offline (PWA) a aplikácia pre Android.",
            },
        ],
        whyTitle: "Prečo je platforma len v ukrajinčine",
        whyIntro:
            "Platforma „Chov králikov od A po Z“ sa vedie výlučne v ukrajinčine, bez prepínača jazykov a bez viacjazyčných sekcií.",
        why: [
            {
                title: "Postavené pre miestne podmienky",
                text: "Plemená, kŕmne dávky, veterinárne prípravky, ekonomika farmy a právne poznámky vychádzajú z ukrajinskej praxe a terminológie.",
            },
            {
                title: "Dôraz na odbornú presnosť",
                text: "Príručka pokrýva vyše 200 tém vrátane chorôb a liečby. Udržiavať overené zdravotné údaje a dávkovanie vo viacerých jazykoch zo strany jedného autora nie je reálne.",
            },
            {
                title: "Žiadne zastarané preklady",
                text: "Jedna živá ukrajinská verzia zaručuje, že každá aktualizácia sa k čitateľom dostane okamžite, kým na občasné čítanie stačí automatický preklad v prehliadači.",
            },
        ],
        whyOutro:
            "Táto jedna stránka dáva zahraničným partnerom jasný prehľad o platforme a o tom, ako nás kontaktovať.",
        partnerTitle: "Možnosti spolupráce",
        partnerIntro:
            "Sme otvorení spolupráci s firmami a odborníkmi z Ukrajiny aj zo zahraničia, ktorých produkty alebo služby pomáhajú chovateľom králikov:",
        partner: [
            "Výrobcovia a dodávatelia kŕmnych zmesí, obilných zmesí, premixov a kŕmnych doplnkov",
            "Výrobcovia klietok, napájačiek, kŕmidiel a vybavenia pre chov králikov",
            "Veterinárne ambulancie, diagnostika, vakcíny a lieky",
            "Veľkoobchodní kupci a spracovatelia králičieho mäsa, kožiek alebo vlny",
            "Partnerské bloky na platforme, výmenný obchod alebo spoločné informačné projekty",
        ],
        contactTitle: "Kontaktujte nás",
        contactText:
            "Pošlite nám e-mail so stručným popisom vašej firmy a formy spolupráce. Môžete písať po anglicky alebo po ukrajinsky.",
        contactButton: "Napísať e-mail",
        siteButton: "Otvoriť ukrajinský web",
    },

    hu: {
        label: "Magyar",
        title: "Nyúltenyésztés A-tól Z-ig",
        lead: "Ukrán információs platform és állomány-nyilvántartó eszköz nyúltenyésztők számára. Ez az oldal rövid bemutatkozás az Ukrajnán kívüli partnereknek.",
        facts: [
            { value: "200+", label: "téma az útmutatóban" },
            { value: "24", label: "tematikus rész" },
            {
                value: "PWA",
                label: "offline is működik, alkalmazásként telepíthető, Android-alkalmazás is elérhető",
            },
        ],
        aboutTitle: "A projektről",
        about: [
            "A „Nyúltenyésztés A-tól Z-ig” (ukránul: Кролівництво від А до Я) független online tudástár ukrajnai nyúltenyésztők számára. Egyesíti a tartásról, takarmányozásról, tenyésztésről, egészségről, vágásról, kézműves termékekről és értékesítésről szóló nagy tudásbázist az állomány nyilvántartására szolgáló személyes fiókkal.",
            "A projektet egy gyakorló nyúltenyésztő fejleszti és működteti Ukrajnában, a Hmelnickiji területen.",
        ],
        insideTitle: "Mit kínál a platform",
        inside: [
            {
                title: "Szakmai útmutató",
                text: "Több mint 200 téma mindenki számára ingyen: elhelyezés és ketrecek, takarmányozás, tenyésztés, betegségek és kezelésük, vágás, kézműves termékek, értékesítés.",
            },
            {
                title: "Személyes tenyésztői fiók",
                text: "Állatnyilvántartás, fedeztetések és alomok, hizlalási csoportok, pénzügyek, gazdasági naptár és QR-útlevelek az állatokhoz. Fizetős előfizetéssel érhető el.",
            },
            {
                title: "Emlékeztetők",
                text: "Push- és e-mail értesítések a fedeztetésekről, fialásokról, oltásokról és kezelésekről.",
            },
            {
                title: "Eszközök és alkalmazás",
                text: "Kalkulátorok, offline mód (PWA) és Android-alkalmazás.",
            },
        ],
        whyTitle: "Miért csak ukránul érhető el a platform",
        whyIntro:
            "A „Nyúltenyésztés A-tól Z-ig” kizárólag ukránul működik, nyelvváltó és többnyelvű szekciók nélkül.",
        why: [
            {
                title: "Helyi viszonyokra építve",
                text: "A fajták, takarmányadagok, állatgyógyászati készítmények, a gazdaság gazdaságossága és a jogi tudnivalók az ukrán gyakorlatot és szakkifejezéseket tükrözik.",
            },
            {
                title: "Először a szakmai pontosság",
                text: "Az útmutató több mint 200 témát fed le, köztük betegségeket és kezelésüket. Az egészségügyi és adagolási adatok ellenőrzött fenntartása több nyelven egyetlen szerzőtől nem reális.",
            },
            {
                title: "Nincsenek elavult fordítások",
                text: "Egyetlen élő ukrán kiadás biztosítja, hogy minden frissítés azonnal eljusson az olvasókhoz, az alkalmi olvasáshoz pedig elég a böngésző fordítója.",
            },
        ],
        whyOutro:
            "Ez az egyetlen oldal áttekintést ad a külföldi partnereknek a platformról és arról, hogyan léphetnek velünk kapcsolatba.",
        partnerTitle: "Együttműködési lehetőségek",
        partnerIntro:
            "Nyitottak vagyunk az olyan ukrajnai és külföldi cégekkel és szakemberekkel való együttműködésre, akiknek termékei vagy szolgáltatásai segítik a nyúltenyésztőket:",
        partner: [
            "Kész takarmánykeverékek, gabonakeverékek, premixek és takarmány-adalékanyagok gyártói és szállítói",
            "Ketrecek, itatók, etetők és nyúltenyésztési felszerelések gyártói",
            "Állatorvosi rendelők, diagnosztika, vakcinák és gyógyszerek",
            "Nyúlhús, nyúlprém vagy gyapjú nagykereskedelmi felvásárlói és feldolgozói",
            "Partnerblokkok a platformon, cserekereskedelem vagy közös tájékoztató projektek",
        ],
        contactTitle: "Kapcsolat",
        contactText:
            "Küldjön nekünk e-mailt cége és az együttműködés tervezett formájának rövid bemutatásával. Írhat angolul vagy ukránul.",
        contactButton: "E-mail írása",
        siteButton: "Az ukrán oldal megnyitása",
    },

    ro: {
        label: "Română",
        title: "Creșterea iepurilor de la A la Z",
        lead: "O platformă informativă ucraineană și un instrument pentru evidența efectivului, destinat crescătorilor de iepuri. Această pagină este o scurtă prezentare a proiectului pentru partenerii din afara Ucrainei.",
        facts: [
            { value: "200+", label: "teme în ghid" },
            { value: "24", label: "secțiuni tematice" },
            {
                value: "PWA",
                label: "funcționează offline, se instalează ca o aplicație, este disponibilă și aplicația Android",
            },
        ],
        aboutTitle: "Despre proiect",
        about: [
            "„Creșterea iepurilor de la A la Z” (în ucraineană: Кролівництво від А до Я) este un portal online independent pentru crescătorii de iepuri din Ucraina. Combină o bază amplă de cunoștințe despre adăpost, hrănire, reproducere, sănătate, sacrificare, produse artizanale și vânzare cu un cont personal pentru evidența efectivului.",
            "Proiectul este dezvoltat și administrat de un crescător de iepuri în activitate din regiunea Hmelnițki, Ucraina.",
        ],
        insideTitle: "Ce oferă platforma",
        inside: [
            {
                title: "Ghid de referință",
                text: "Peste 200 de teme, gratuite pentru toți: adăposturi și cuști, hrănire, reproducere, boli și tratament, sacrificare, produse artizanale, vânzare.",
            },
            {
                title: "Cont personal al crescătorului",
                text: "Registrul animalelor, montele și fătările, loturile de îngrășare, finanțe, calendarul fermei și pașapoarte QR pentru animale. Disponibil cu abonament plătit.",
            },
            {
                title: "Memento-uri",
                text: "Notificări push și prin e-mail despre montă, fătări, vaccinări și tratamente.",
            },
            {
                title: "Instrumente și aplicație",
                text: "Calculatoare, mod offline (PWA) și aplicație Android.",
            },
        ],
        whyTitle: "De ce platforma este doar în ucraineană",
        whyIntro:
            "„Creșterea iepurilor de la A la Z” este întreținută exclusiv în limba ucraineană, fără comutator de limbă și fără secțiuni multilingve.",
        why: [
            {
                title: "Creată pentru condițiile locale",
                text: "Rasele, rațiile de hrană, preparatele veterinare, economia fermei și notele juridice reflectă practica și terminologia din Ucraina.",
            },
            {
                title: "Acuratețea editorială pe primul loc",
                text: "Ghidul acoperă peste 200 de teme, inclusiv boli și tratament. Menținerea verificată a datelor medicale și a dozajelor în mai multe limbi de către un singur autor nu este realistă.",
            },
            {
                title: "Fără traduceri depășite",
                text: "O singură ediție ucraineană vie asigură că fiecare actualizare ajunge imediat la cititori, iar pentru lectura ocazională este suficientă traducerea din browser.",
            },
        ],
        whyOutro:
            "Această pagină unică oferă partenerilor internaționali o imagine clară a platformei și a modului în care ne pot contacta.",
        partnerTitle: "Oportunități de colaborare",
        partnerIntro:
            "Suntem deschiși colaborării cu companii și specialiști din Ucraina și din străinătate ale căror produse sau servicii îi ajută pe crescătorii de iepuri:",
        partner: [
            "Producători și furnizori de furaje combinate, amestecuri de cereale, premixuri și aditivi furajeri",
            "Producători de cuști, adăpători, hrănitori și echipamente pentru crescătorii de iepuri",
            "Clinici veterinare, diagnostic, vaccinuri și medicamente",
            "Cumpărători en-gros și procesatori de carne de iepure, blănuri sau lână",
            "Spații pentru parteneri pe platformă, troc sau proiecte informative comune",
        ],
        contactTitle: "Contact",
        contactText:
            "Trimiteți-ne un e-mail cu o scurtă descriere a companiei dumneavoastră și a formei de colaborare. Puteți scrie în engleză sau în ucraineană.",
        contactButton: "Scrieți un e-mail",
        siteButton: "Deschideți site-ul ucrainean",
    },
};