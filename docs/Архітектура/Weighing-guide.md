# Розбиття Weighing.tsx: що де лежить і як злити гілку

Було: один файл на 2237 рядків. Стало: головний файл 236 рядків і 29 маленьких файлів.
Вигляд сторінки, тексти, класи CSS і запити до бази не змінені.

## 1. Що де є

Головне:

- `Weighing.tsx` - сторінка: збирає все докупи, перемикач режиму, розгортання архіву й порівняння.
- `useWeighingData.ts` - завантаження записів, кроликів, кліток і складу кліток (запити з `.range(0, 9999)`).
- `useWeighingActions.ts` - форми додавання й редагування та всі дії, що пишуть у базу: додати, змінити, видалити, інтервал нагадування.

Розрахунки (без React):

- `ageNorms.ts` - норми ваги за віком: інтерполяція, зони "у нормі / на межі / поза нормою".
- `gauges.ts` - показники мін / приріст / макс і статус окремого запису.
- `cycles.ts` - цикли відгодівлі, архів, партії та їх маса.
- `reminders.ts` - дата наступного зважування і статус нагадування.
- `heads.ts` - кількість голів у клітці (з урахуванням часткового забою).
- `utils.ts` - сортування за датою, групування, форматування.
- `constants.ts` - таблиця норм, підписи, порожня форма, тексти помилок.
- `types.ts` - усі типи.

Компоненти в `components/`:

- Форми: `AddForm`, `EditForm`, `TypeSpecificFields` (вибір кролика / клітки і категорія породи, спільні для обох форм), `ReminderPrompt`.
- Список: `GroupBlock`, `FatteningRecordCard`, `BreedingRecordCard`, `CycleBody`, `ReminderBadge`, `RecordStatusBadge`.
- Блоки: `GaugeCard`, `WeighingGauge`, `BatchWeights`, `Archive`, `ComparisonTable`.
- Довідка: `HelpPanels` (три згортані тексти), `InfoPanel` (спільна згортана панель), `EmptyState`.

## 4. Де що міняти

- Норми ваги: `constants.ts` (AGE_WEIGHT_TABLE). Таблиця-довідка на сторінці лежить окремо в `components/HelpPanels.tsx`, тому змінюй обидва місця.
- Пороги зон (поріг 15 відсотків для "на межі"): `ageNorms.ts`.
- Як рахується приріст: `gauges.ts`.
- Як рахується цикл або партія: `cycles.ts`.
- Запит до бази: `useWeighingData.ts` або `useWeighingActions.ts`.

## 5. Що перевірено

- Твої 6 тестів проходять на старому і на новому коді.
- TypeScript (tsc) без помилок у коді сторінки, Prettier без зауважень.
- Окремий порівняльний тест (тимчасовий, у проєкт не входить): старий і новий код з однаковими даними, 22 кроки взаємодії (перемикання режимів, редагування, видалення, додавання, нагадування, усі панелі) у 7 сценаріях (повні дані, помилка збереження, помилка видалення, порожньо, помилка кожного з трьох запитів). HTML на кожному кроці і список запитів до бази (разом з тим, що записується в insert і update) збігаються символ у символ.
- Тест чутливий: навмисна поломка порога зони або умови об'єднання партій одразу його валить.
- Вигляд у браузері окремо не перевіряв: CSS не змінювався, а HTML ідентичний.

## 6. Важливо знати

- Під час перевірки тест знайшов різницю, яку я виправив: розгорнутий стан архіву пам'ятається між перемиканнями "Відгодівля / Племінне". Тому цей стан лишився в `Weighing.tsx`, а не в компоненті.
- ESLint я перевіряв без плагіна `jsx-a11y` (його немає в моєму середовищі). Коментарі `eslint-disable-next-line jsx-a11y/no-autofocus` перенесені разом з кодом у `ReminderBadge.tsx` і `ReminderPrompt.tsx`.

## Доповнення 2026-12-31

Файли в `src/pages/Weighing/`, не згадані вище:

- `components/AddForm.tsx`
- `components/Archive.tsx`
- `components/BatchWeights.tsx`
- `components/BreedingRecordCard.tsx`
- `components/ComparisonTable.tsx`
- `components/CycleBody.tsx`
- `components/EditForm.tsx`
- `components/EmptyState.tsx`
- `components/FatteningRecordCard.tsx`
- `components/GaugeCard.tsx`
- `components/GroupBlock.tsx`
- `components/InfoPanel.tsx`
- `components/RecordStatusBadge.tsx`
- `components/TypeSpecificFields.tsx`
- `components/WeighingGauge.tsx`

<!-- Зміни 2026-12-31: документацію звірено з кодом (цифри, переліки файлів і маршрутів) або додано правило про слово «радянський». -->
