# Структура проєкту "Кролівництво від А до Я"

## Основні директорії та файли

- **public (публічні)/**
  - breeds (породи)/
  - Equipment (обладнання)/
  - icons (іконки)/
  - images (зображення)/
  - breed.svg (порода.svg)
  - og-image.webp (ог-зображення.webp)
  - robots.txt (роботи.txt)
  - sitemap.xml (карта-сайту.xml)

- **src (джерело)/**
  - assets (ресурси)/
    - doe-cage.webp (клітка-самки.webp)
    - female.webp (самка.webp)
    - hay-feeder.webp (годівниця-сіна.webp)
    - male.webp (самець.webp)
    - my-breed.webp (моя-порода.webp)
    - nestbox.webp (гніздовий-ящик.webp)
    - shed-row.webp (ряд-сараїв.webp)
    - single-wire.webp (одинарна-сітка.webp)

  - components (компоненти)/
    - Assistant (Помічник)
    - AssistantPromo (ПромоПомічник)
    - Breadcrumbs (ХлібніКрихти)
    - CookieConsent (ЗгодаCookies)
    - CopyProtection (ЗахистКопіювання)
    - FeedbackModal (МодальнеВікноВідгуку)
    - Footer (НижнійКолонтитул)
    - Header (Заголовок)
    - Hero (Герой)
    - ScrollToTop (ПрокруткаВгору)
    - SectionCards (КарткиСекцій)
    - ThemeToggle (ПеремикачТеми)
    - Toast (Тости)
    - UpdatePrompt (Оновлення)
    - WelcomePopup (ВітальнеВікно)

  - data (дані)/
    - breedingBreeds.ts (породи-розведення.ts)
    - breeds.ts (породи.ts)
    - changelog.ts (журнал-змін.ts)
    - sectionCards/ (index.ts, types.ts, groups/ — 24 файли груп карток)

  - hooks (хуки)/
    - useAvatarUrl.ts
    - useChatUnread.ts
    - useFestiveMode.ts
    - useGreetingTicker.ts
    - useMetaPixelPageView.ts
    - useMinuteOfSilence.ts
    - useOnlineStatus.ts
    - usePublicPresence.ts
    - useToast.ts
    - useTVNavigation.ts

  - pages (сторінки)/

  Усього 236 папок сторінок (станом на 7 грудня 2026). Перелік нижче
  неповний, решту сторінок дивись у розділі "Доповнення до структури".
  -        - Admin (Адмін)/

    - Admin.tsx — головна сторінка: стани, завантаження даних, обробники дій
    - Admin.css
    - Admin.test.tsx
    - types.ts — спільні типи адмінки
    - formatBytes.ts — форматування розміру в Б / КБ / МБ
    - components/ — блоки сторінки (11 файлів):
      - BackendStatsSection.tsx
      - DeactivatedUsersSection.tsx
      - DocsSection.tsx
      - InviteCodesSection.tsx
      - LeadsSection.tsx
      - NpsSection.tsx
      - OnlineVisitorsSection.tsx
      - RegisteredUsersSection.tsx
      - UsageBar.tsx
      - UserUsageSection.tsx
      - VizytkaSection.tsx

  - Archive (Архів)
  - ArtificialFeeding (ШтучнеГодування)
  - ArtificialInsemination (ШтучнеОсіменіння)
  - Auth (Авторизація)
  - BeginnerGuide (ПосібникПочатківця)
  - BeginnerMistakes (ПомилкиПочатківця)
  - Biology (Біологія)
  - Biosecurity (Біобезпека)
  - Breeding (Розведення)
  - BreedingEvaluation (ОцінкаРозведення)
  - BreedingHerd (ПлеміннеСтадо)
  - Breeds (Породи)
  - BreedStandards (СтандартиПород)
  - BuckManagement (УправлінняСамцем)
  - Calendar (Календар)
  - Care (Догляд)
  - Changelog (ЖурналЗмін)
  - CoatColorsEvaluation (ОцінкаКольорівШерсті)
  - Community (Спільнота)
  - Composting (Компостування)
  - CompoundFeed (Комбікорм)
  - Crops (Культури)
  - Culling (Вибракування)
  - DatesCalculator (КалькуляторДат)
  - Diseases (Хвороби)
  - Disinfection (Дезінфекція)
  - DisqualifyingFaults (ДискваліфікуючіВади)
  - DoePreparation (ПідготовкаСамки)
  - DosageCalculator (КалькуляторДозування)
  - Droppings (Послід)
  - DrugCompatibility (СумісністьПрепаратів)
  - Economics (Економіка)
  - Enclosure (Вольєр)
  - Equipment (Обладнання)
  - FalsePregnancy (ХибнаВагітність)
  - FAQ (ЧаПи)
  - Fattening (Відгодівля)
  - FatteningPublic (ВідгодівляПублічна)
  - Feeders (Годівниці)
  - Feeding (Годування)
  - FirstAid (ПершаДопомога)
  - FloorCare (ДоглядЗаПідлогою)
  - FurEvaluation (ОцінкаШерсті)
  - FurProcessing (ОбробкаШерсті)
  - Genetics (Генетика)
  - Glossary (Глосарій)
  - GrainCalculator (КалькуляторЗерна)
  - Grooming (Догляд)
  - GroupHousing (ГруповеУтримання)
  - Info (Інформація)
  - LabDiagnostics (ЛабораторнаДіагностика)
  - Leaves (Листя)
  - Legal (ЮридичніПитання)
  - MatingBehavior (ПоведінкаПарування)
  - MatingFrequency (ЧастотаПарувань)
  - Matings (Парування)
  - Medicines (Ліки)
  - Microclimate (Мікроклімат)
  - MyTreatments (МоїЛікування)
  - MyVaccinations (МоїВакцинації)
  - Necropsy (Розтин)
  - Neutering (Кастрація)
  - NewFood (НоваЇжа)
  - NotFound (НеЗнайдено)
  - Okril (Окріл)
  - OkrilControl (КонтрольОкрола)
  - Paddocks (Загін)
  - PainManagement (Знеболення)
  - Parasites (Паразити)
  - PedigreeRecords (ПлемінніЗаписи)
  - Poisoning (Отруєння)
  - Predators (Хижаки)
  - ProfitCalc (КалькуляторПрибутку)
  - Quarantine (Карантин)
  - RabbitBehaviorProblems (ПроблемиПоведінкиКролів)
  - RabbitBodyCondition (СтанТілаКролика)
  - RabbitBodyLanguage (МоваТілаКролика)
  - RabbitConformation (КонформаціяКролика)
  - RabbitEdit (РедагуванняКролика)
  - RabbitHousingDIY (ЖитлоКролівDIY)
  - RabbitMyths (МіфиПроКролів)
  - RabbitPublic (ПублічніКролі)
  - RabbitRegistry (РеєстрКролів)
  - RabbitsAndGuineaPigs (КроліТаМорськіСвинки)
  - RabbitSounds (ЗвукиКролів)
  - RabbitStress (СтресКролів)
  - RabbitVsHare (КроликПротиЗайця)
  - RabbitWhiskers (ВусаКролика)
  - Recipes (Рецепти)
  - ReplacementStock (РемонтнеПоголів’я)
  - Sales (Продажі)
  - SeasonalAutumn (СезонОсінь)
  - SeasonalMolting (СезонЛиньки)
  - SeasonalSpring (СезонВесна)
  - SeasonalSummer (СезонЛіто)
  - SelectBuck (ВибірСамця)
  - SelectDoe (ВибірСамки)
  - Selection (Відбір)
  - Sexing (ВизначенняСтаті)
  - ShowJudging (СуддівствоНаВиставці)
  - ShowPreparation (ПідготовкаДоВиставки)
  - ShowScoring (ОцінюванняНаВиставці)
  - Slaughter (Забій)
  - SpecialFeeds (СпеціальніКормі)
  - Statistics (Статистика)
  - Subscription (Підписка)
  - Symptoms (Симптоми)
  - Tips (Поради)
  - Tools (Інструменти)
  - Transport (Транспорт)
  - Treatment (Лікування)
  - Vaccinations (Вакцинації)
  - VetFecalSample (ВетеринарнийАналізКалу)
  - VetInjections (ВетеринарніІн’єкції)
  - VetOralMeds (ВетеринарніПероральніПрепарати)
  - VetTemperature (ВетеринарнаТемпература)
  - Water (Вода)
  - WaterMedication (ЛікиУВоді)
  - Weaning (Відлучення)
  - WeightControl (КонтрольВаги)
  - WinterLitter (ЗимовийВиводок)
  - Zoonoses (Зоонози)

- lib (бібліотека)/
  - logError.ts (логуванняПомилок.ts)
  - supabase.ts (supabase.ts)

- routes (маршрути)/
  - AppRoutes.tsx (маршрути-додатку.tsx)
  - groups/ (14 файлів груп маршрутів)

- seo (сео)/
  - pageMeta.ts (мета-сторінки.ts)
  - usePageMeta.ts (використатиМетаСторінки.ts)

## Конфігураційні файли

- .env (середовище.env)
- .gitignore (git-ігнор.gitignore)
- .npmrc (npmrc)
- eslint.config.js (eslint-конфіг.js)
- index.html (індекс.html)
- package-lock.json (пакет-lock.json)
- package.json (пакет.json)
- README.md (прочитай-мене.md)
- tsconfig.app.json (tsconfig-додаток.json)
- tsconfig.json (tsconfig.json)
- tsconfig.node.json (tsconfig-вузол.json)
- vercel.json (vercel.json)
- vite.config.ts (vite-конфіг.ts)

## Доповнення до структури

Нижче наведено елементи, яких не було у попередньому переліку.

### Документація та службові файли

- `docs/Архітектура/ARCHITECTURE.md`
- `docs/Аудити/`
- `docs/Деплой/DEPLOYMENT.md`
- `docs/Деплой/TWA-інструкція.md`
- `docs/Планування/ROADMAP.md`
- `docs/Розробка/ENVIRONMENT.md`
- `docs/Розробка/STYLE_GUIDE.md`
- `docs/Тестування/TESTING.md`
- `scripts/build.js`

### Публічні ресурси

- `.well-known/assetlinks.json`
- `screenshots/`
- `google372524037521ccac.html`
- `krolivnytstvo.apk`
- `llms.txt`
- `llms-full.txt`

### `src/` — кореневі файли та ресурси

- `App-states.css`
- `App.tsx`
- `entry-prerender.tsx`
- `index.css`
- `main.tsx`
- `prerender-routes.ts`
- `print.css`
- `tvNavigation.css`
- `vite-env.d.ts`
- `assets/logo-footer.webp`

### Компоненти

- ErrorBoundary/
- PrintButton/
- RunningTicker/
- ShareButton/
- TempWarningPopup/

### Хуки

- `usePublicPresence.ts`
- `useTVNavigation.ts`

### Сторінки

- AndroidApp/
- AnesthesiaCare/
- AntibioticTherapy/
- ApartmentProofing/
- BehindTheScenes/
- BuyingRabbit/
- CageSearch/
- ClimateAutomation/
- CompanionBonding/
- DietTherapy/
- DisinfectionLog/
- Enrichment/
- FarmManagementSoftware/
- FarmMonitoring/
- FeedingAutomation/
- GrainRecipesHistory/
- HeatStroke/
- `Home.tsx`
- InsuranceGrants/
- LitterTraining/
- PetTravel/
- RabbitAllergy/
- RabbitsAndChickens/
- RabbitsAndChildren/
- RabbitsAndPredators/
- SeniorRabbit/
- SmartFarm/
- Telegony/
- TreatmentLog/
- Weighing/

### Конфігураційні та супровідні файли

- `CHANGELOG.md`
- `LICENSE`
- `LICENSE.uk.md`

## Доповнення 2026-12-31

Елементи, яких не було в переліку вище.

### Сторінки (`src/pages`)

- `AfterSaleSupport`
- `AnimalPhotoVideo`
- `AptechkaPage`
- `Backup`
- `BiteWoundCare`
- `BloodTestReference`
- `Bonitation`
- `BreedSigns`
- `BreedingPlan`
- `BreedingStockPricing`
- `Cabinet`
- `CalendarPage`
- `Chat`
- `ChronicKidneyDisease`
- `ColorGeneticsExample`
- `Conveyor`
- `CostAnalysis`
- `CraftAngora`
- `CraftFur`
- `CraftMeat`
- `CraftSelling`
- `CrossbreedingSchemes`
- `Cryptorchidism`
- `Deratization`
- `Disinsection`
- `DnaTesting`
- `Dystocia`
- `EarFrostbite`
- `EncephalitozoonCuniculi`
- `FarmBrand`
- `FarmingTypes`
- `FeedStockPage`
- `FinancesPage`
- `FirstCrossPlan`
- `Fostering`
- `GiftCertificate`
- `HalfSiblings`
- `HeartDisease`
- `History`
- `HomeCrosses`
- `HowAccountingWorks`
- `ImportExportRabbits`
- `IncompatibleCrosses`
- `International`
- `LethalColorGenes`
- `Market`
- `Mastitis`
- `MeatCrosses`
- `MedStorage`
- `Megaesophagus`
- `MyGrading`
- `NestExit`
- `NpsSurvey`
- `NumberingPage`
- `OtitisMediaInterna`
- `OutdoorCrosses`
- `OwnerExperience`
- `PalliativeCare`
- `Partnership`
- `Pedigree`
- `PelletingProblems`
- `Platforms`
- `PostpartumCare`
- `PregnancyToxemia`
- `Pyoderma`
- `Pyometra`
- `RabbitAbscesses`
- `RabbitCooperatives`
- `RabbitEyeDiseases`
- `RabbitHandling`
- `RabbitIdentification`
- `RabbitObesity`
- `RabbitUrolithiasis`
- `Report24sg`
- `ResetPassword`
- `Reviews`
- `ReviewsReputation`
- `RhdvStrains`
- `Ringworm`
- `SaleListings`
- `SecondaryHyperparathyroidism`
- `SeniorSensoryLoss`
- `SocialMedia`
- `SplayLeg`
- `SunProtection`
- `Thymoma`
- `Treponematosis`
- `UmbilicalHernia`
- `UrineScald`
- `UterineAdenocarcinoma`
- `VaccineReactions`
- `VerifiedCrosses`
- `Vizytka`
- `WoolBlock`

### Компоненти (`src/components`)

- `AccessGuard`
- `BottomNav`
- `CabinetPromo`
- `ChatUnreadBadge`
- `DonationPopup`
- `FestiveEffects`
- `GreetingTicker`
- `GroupIcon`
- `HomeTiles`
- `LeadMagnet`
- `MetaPixelTracker`
- `MinuteOfSilence`
- `PageLayout`
- `RequireOnline`
- `RouteScrollReset`
- `SiteSearch`
- `WebMCPRegistrar`

### Хуки (`src/hooks`)

- `useFarmReminders.ts`

### Утиліти (`src/utils`)

- `calcAge.ts`
- `carcassYield.ts`
- `conception.ts`
- `imageCompress.ts`
- `kyivDate.ts`
- `photoStorage.ts`
- `promoSettings.ts`
- `pushNotifications.ts`
- `rabbitAge.ts`
- `sanitaryKind.ts`
- `treatmentRepeat.ts`
- `webmcp.ts`
- `webmcpCards.ts`
- `withdrawal.ts`

### Інші папки

- `src/features/font-size/` — масштаб шрифту
- `src/services/calendarService.ts` — події календаря
- `src/test/setup.ts` — налаштування тестів
- `api/` — обробники серверних запитів
- `functions/` — Cloudflare Pages Functions
- `supabase/migrations/` — міграції бази
- `scripts/` — скрипти збірки та перевірок
- `e2e/` — тести Playwright
- `wrangler.toml` — налаштування Cloudflare Pages
- `public/_headers` — заголовки безпеки й кешу

<!-- Зміни 2026-12-31: документацію звірено з кодом (цифри, переліки файлів і маршрутів) або додано правило про слово «радянський». -->
