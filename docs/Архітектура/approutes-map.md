# AppRoutes — де який маршрут лежить

Довідник тільки по розбиттю `AppRoutes.tsx`. Раніше все було в одному файлі на 500+ рядків, тепер розкладено на 14 файлів. Загалом — **252 маршрути** (кількість атрибутів `path=` у `src/routes/groups/`) (+ catch-all `*` → 404).

---

## `src/routes/AppRoutes.tsx`

Головний файл (~60 рядків). Не містить самих маршрутів, лише збирає всі групи докупи, обгортає в `<Suspense>`, викликає `usePageMeta()`, в кінці — catch-all `*` → `NotFound`.

---

## `src/routes/groups/` — самі маршрути, по темах

| Файл                               | Розділи зі старого AppRoutes.tsx                                                     | К-сть | Маршрути                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------------ | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`coreRoutes.tsx`**               | АДМІН + З ЧОГО ПОЧАТИ + ГОЛОВНА                                                      | 26 | `/admin`, `/beginner-guide`, `/buying-rabbit`, `/farming-types`, `/faq`, `/beginner-mistakes`, `/rabbit-myths`, `/glossary`, `/rabbit-allergy`, `/history`, `/rabbit-handling`, `/`, `/auth`, `/subscription`, `/community`, `/platforms`, `/gift-certificate`, `/rabbit/:id`, `/fattening-public/:id`, `/partnership`, `/international`, `/reviews`, `/nps-survey`, `/vizytka`, `/how-accounting-works`, `/market` |
| **`animalBasicsRoutes.tsx`**       | 1. ПОЧАТОК — знайомство з твариною + 2. ПОРІВНЯННЯ ТА СПІВЖИТТЯ                      | 17 | `/biology`, `/breeds`, `/breeding`, `/artificial-insemination`, `/selection`, `/genetics`, `/rabbit-sounds`, `/rabbit-body-language`, `/rabbit-stress`, `/rabbit-whiskers`, `/lethal-color-genes`, `/color-genetics-example`, `/rabbit-vs-hare`, `/rabbits-and-guinea-pigs`, `/rabbits-and-predators`, `/rabbits-and-chickens`, `/rabbits-and-children` |
| **`housingFeedingRoutes.tsx`**     | 3. ЖИТЛО + 4. ХАРЧУВАННЯ                                                             | 14 | `/enclosure`, `/floor-care`, `/pit-keeping`, `/microclimate`, `/rabbit-housing-diy`, `/feeding`, `/leaves`, `/crops`, `/water`, `/feeders`, `/new-food`, `/compound-feed`, `/special-feeds`, `/pelleting-problems` |
| **`careRoutes.tsx`**               | 5. ДОГЛЯД                                                                            | 10 | `/care`, `/disinfection`, `/disinsection`, `/deratization`, `/biosecurity`, `/grooming`, `/rabbit-behavior-problems`, `/seasonal-molting`, `/group-housing`, `/predators` |
| **`breedingRoutes.tsx`**           | 6. РОЗВЕДЕННЯ                                                                        | 24 | `/okril`, `/winter-litter`, `/weaning`, `/weight-control`, `/artificial-feeding`, `/mating-frequency`, `/mating-behavior`, `/okril-control`, `/sexing`, `/doe-preparation`, `/buck-management`, `/false-pregnancy`, `/telegony`, `/pregnancy-toxemia`, `/splay-leg`, `/dystocia`, `/mastitis`, `/postpartum-care`, `/fostering`, `/half-siblings`, `/conveyor`, `/dates-calculator`, `/nest-exit`, `/calculator` |
| **`healthRoutes.tsx`**             | 7. ЗДОРОВ'Я                                                                          | 27 | `/symptoms`, `/diseases`, `/parasites`, `/droppings`, `/rabbit-body-condition`, `/poisoning`, `/rabbit-abscesses`, `/rabbit-eye-diseases`, `/rabbit-urolithiasis`, `/urine-scald`, `/encephalitozoon-cuniculi`, `/wool-block`, `/uterine-adenocarcinoma`, `/chronic-kidney-disease`, `/treponematosis`, `/otitis-media-interna`, `/rabbit-obesity`, `/umbilical-hernia`, `/cryptorchidism`, `/senior-sensory-loss`, `/pyometra`, `/megaesophagus`, `/pyoderma`, `/secondary-hyperparathyroidism`, `/ringworm`, `/heart-disease`, `/thymoma` |
| **`treatmentRoutes.tsx`**          | 8. ЛІКУВАННЯ ТА ВЕТЕРИНАРНА ДОПОМОГА + СЕЗОННІ ЗАГРОЗИ + ВЕТЕРЕНАРНІ МАНІПУЛЯЦІЇ     | 31 | `/vaccinations`, `/vaccine-reactions`, `/medicines`, `/drug-compatibility`, `/water-medication`, `/antibiotic-therapy`, `/dosage-calculator`, `/treatment`, `/first-aid`, `/bite-wound-care`, `/pain-management`, `/diet-therapy`, `/anesthesia-care`, `/neutering`, `/lab-diagnostics`, `/necropsy`, `/treatment-log`, `/palliative-care`, `/rhdv-strains`, `/seasonal-summer`, `/seasonal-spring`, `/seasonal-autumn`, `/heat-stroke`, `/ear-frostbite`, `/sun-protection`, `/vet-injections`, `/vet-oral-meds`, `/vet-temperature`, `/vet-fecal-sample`, `/blood-test-reference`, `/med-storage` |
| **`planningToolsRoutes.tsx`**      | 11. ПЛАНУВАННЯ + 12. ІНСТРУМЕНТИ + 13. ФІНАЛ + 14. РЕЦЕПТИ                           | 11 | `/calendar`, `/tips`, `/breeding-herd`, `/equipment`, `/tools`, `/rabbit-identification`, `/slaughter`, `/fur-processing`, `/culling`, `/transport`, `/recipes` |
| **`cabinetRoutes.tsx`**            | ОСОБИСТИЙ КАБІНЕТ                                                                    | 29 | `/reset-password`, `/cabinet`, `/registry`, `/registry/edit/:id`, `/archive`, `/matings`, `/paddocks`, `/fattening`, `/quarantine`, `/statistics`, `/my-vaccinations`, `/my-treatments`, `/disinfection-log`, `/cage-search`, `/grain-calculator`, `/grain-recipes-history`, `/weighing`, `/pedigree`, `/my-calendar`, `/finances`, `/aptechka`, `/cost-analysis`, `/my-grading`, `/report-24sg`, `/feed-stock`, `/breeding-plan`, `/numbering`, `/chat`, `/backup` |
| **`showsAndManagementRoutes.tsx`** | Племінна справа та виставки + Управління господарством + ТЕХНОЛОГІЇ ТА АВТОМАТИЗАЦІЯ | 28 | `/breed-standards`, `/show-judging`, `/show-preparation`, `/breeding-evaluation`, `/bonitation`, `/coat-colors-evaluation`, `/rabbit-conformation`, `/fur-evaluation`, `/replacement-stock`, `/select-buck`, `/select-doe`, `/disqualifying-faults`, `/pedigree-records`, `/show-scoring`, `/dna-testing`, `/economics`, `/legal`, `/sales`, `/profit-calculator`, `/composting`, `/insurance-grants`, `/rabbit-cooperatives`, `/import-export-rabbits`, `/feeding-automation`, `/climate-automation`, `/farm-management-software`, `/farm-monitoring`, `/smart-farm` |
| **`petAndInfoRoutes.tsx`**         | ЗОНИ + КРОЛИК ЯК ДОМАШНІЙ УЛЮБЛЕНЕЦЬ + ІНФО + ОНОВЛЕННЯ                              | 15 | `/zoonoses`, `/apartment-proofing`, `/litter-training`, `/enrichment`, `/companion-bonding`, `/pet-travel`, `/senior-rabbit`, `/about`, `/privacy-policy`, `/terms-of-use`, `/security-ai`, `/anti-fraud`, `/behind-the-scenes`, `/android-app`, `/changelog` |
| **`crossbreedRoutes.tsx`**         | ПОМІСЬ                                                                               | 9 | `/verified-crosses`, `/meat-crosses`, `/outdoor-crosses`, `/home-crosses`, `/incompatible-crosses`, `/breed-signs`, `/owner-experience`, `/crossbreeding-schemes`, `/first-cross-plan` |
| **`promotionRoutes.tsx`**          | ПРОСУВАННЯ ГОСПОДАРСТВА ТА РЕПУТАЦІЯ                                                 | 7 | `/farm-brand`, `/animal-photo-video`, `/social-media`, `/sale-listings`, `/breeding-stock-pricing`, `/reviews-reputation`, `/after-sale-support` |
| **`craftRoutes.tsx`**              | КРАФТОВЕ ВИРОБНИЦТВО                                                                 | 4 | `/craft-meat`, `/craft-fur`, `/craft-angora`, `/craft-selling` |

**Разом: 26+17+14+10+24+27+31+11+29+28+15+9+7+4 = 252** (кількість `path=`) + catch-all `*` у самому `AppRoutes.tsx`.

> Колонка «Маршрути» містить повний перелік шляхів групи станом на 31.12.2026.

---

## Як шукати конкретний маршрут

1. Дивишся на назву сторінки/шлях (напр. `/mastitis`) і по темі здогадуєшся, яка це група (мастит → розділ "РОЗВЕДЕННЯ" → `breedingRoutes.tsx`).
2. Якщо не певен — пошук по всій папці `src/routes/groups/` за назвою шляху (напр. `Ctrl+Shift+F` → `"/mastitis"`) миттєво знайде потрібний файл.
3. Кожен файл невеликий (30–100 рядків) — можна просто відкрити й пробігти очима.

## Як додати новий маршрут

1. Визначаєш, до якої тематичної групи він належить (або яка найближча за старою назвою розділу з таблиці вище).
2. У відповідному файлі групи додаєш `const NewPage = lazy(() => import("../../pages/NewPage/NewPage"));` зверху та `<Route path="/new-page" element={<NewPage />} />` у відповідному місці JSX.
3. Якщо сторінка потребує сесію (як увесь `cabinetRoutes.tsx`) — використовуй патерн `session ? <Component session={session} /> : <Auth />`, і не забудь що тоді файл групи має бути функцією `getXRoutes(session)`, а не константою.
4. Нічого міняти в `AppRoutes.tsx` не потрібно, якщо група вже існує і вже імпортована.

## Якщо потрібна абсолютно нова група (нова велика тема)

1. Створити новий файл у `src/routes/groups/`, за зразком будь-якого існуючого (структура: lazy-імпорти зверху, потім `export const xRoutes = (<>...</>)` або `export function getXRoutes(session) {...}`).
2. Імпортувати його в `AppRoutes.tsx`.
3. Додати `{xRoutes}` (або `{getXRoutes(session)}`) усередину `<Routes>`.

<!-- Зміни 2026-12-31: документацію звірено з кодом (цифри, переліки файлів і маршрутів) або додано правило про слово «радянський». -->
