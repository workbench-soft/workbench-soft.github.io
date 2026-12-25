# 02 — Физика и каталог механизмов

## M01 — Контракт каждой детали (P0)

Каждая запись каталога содержит stable kind, display/localization key,
категорию, размеры, shape/collision proxy, массу/плотность, трение,
restitution, fixed/dynamic/kinematic, ports, допустимые параметры и
единицы, default orientation, ограничения, описание, доступные действия,
2D icon, 3D model, audio cue, тесты и пример миссии. Все параметры проходят
runtime validation на сервере. Не менять semantics опубликованного kind
без миграции/version. В инвентаре показывать остаток и причины недоступности.
Audio cue это поле `audio.impact` контракта: голос удара из
`machine-sound-material.ts`. Подвижные детали из дерева, резины, стекла и
мягких материалов названы явно. Metal остаётся значением по умолчанию для
машин, инструментов и металла; неподвижная деталь сама не звучит.

Механизмы имеют единый lifecycle: create, connect, prepare, tick, reset,
serialize; физические параметры не смешиваются с графическим кодом.
Компонент может быть составным (несколько тел и шарниров), но для игрока
это одна деталь с определёнными точками крепления. Серверная стоимость
учитывает фактическое число тел и constraints, не только число деталей.

## M02 — Базовая физика (P0)

- Planck/Box2D: фиксированный шаг 1/60 с, разумное число итераций,
  continuous collision detection для быстрых и малых объектов; не
  привязывать время физики к FPS клиента. Стабильные координаты и units.
- Коллизии, трение, масса, импульс, упругость, центр масс, ограничения
  вращения, гравитация; столкновения разных материалов измеримо различны.
- Валидировать finite values, ограничения скорости/силы, размеры,
  стабильность joint graph. Случайно перекрытые детали подсветить
  до запуска. Для допустимых пересечений (датчик, провод) исключить
  ложные коллизии. Не допускать NaN, туннелирования, бесконечного разгона.
- Сон тел, сброс миров/контактных историй; при удалении ссылок не оставлять
  зависшие joints. Стабильный результат при одинаковой версии/seed/inputs.
- При столкновении предсказуемые контактные события с source/target ID,
  типом события и tick; не ограничиваться только видом детали, если
  это позволяет засчитать случайное взаимодействие вместо требуемого.

Приёмка: количественные тесты fall/bounce/friction, zero mass validation,
fast projectile/CCD, chain length, нагрузки, 100 повторных reset, bounded
forces, совместимость опубликованных эталонных решений.

## M03 — Каталог: матрица целевых семейств (P1)

Следующая матрица задаёт минимальную широту каталога, а не число разных
цветов. Цель 200+ осмысленных моделей / 60+ семейств поведения. Варианты
засчитывать, если физически изменены размеры, масса, материал, направление,
передаточное отношение, range или другой параметр, влияющий на решение.
Существующие детали входят в целевой объём; провести аудит по таблице,
не удалять старые ID. Сначала реализовать базовый механизм семейства,
затем добавить вариации с тестами.

| Семейство                  | Обязательные представители / поведение                                                                                                          | Целевое число |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------: |
| Грузы                      | Шарики brass/steel/rubber/glass/cork/wood, bowling, кубы, кирпичи, ящики, цилиндры, кольца, грузы с разными центрами масс                       |            20 |
| Направляющие               | Короткие/длинные балки, наклонные, дуговые желоба, воронки, стены, рельсы, тоннели, уголки, односторонние проходы                               |            24 |
| Материалы и упругость      | Лёд, резина, дерево, металл, покрытие, пружинный бампер, батуты, демпферы, мягкие стопоры, тормозные площадки                                   |            16 |
| Рычаги и шарниры           | Качели, балансир, шарнирная балка, рычаг со смещённой осью, ограничители угла, дверца, защёлка, противовес, маятник                             |            18 |
| Вращение                   | Шестерни разных диаметров, шкивы, моторы, холостые ролики, ремни, кривошипы, маховик, муфта, трещотка                                           |            24 |
| Линейные передачи          | Рейка, ползунок, поршень, толкатель, подъёмная платформа, конвейеры, лифт, кулачковый толкатель                                                 |            14 |
| Верёвки и пружины          | Верёвка, цепь, блок, подвес, лебёдка, растяжение, сжатие, пружинная катапульта, растяжка                                                        |            14 |
| Домино и триггеры          | Домино разных масс/высот, ударные панели, нажимная плита, качающийся переключатель, защёлки                                                     |            12 |
| Воздух и магниты           | Вентиляторы, направленный поток, управляемые клапаны, притяжение/отталкивание, избирательные поля, воздушный шар                                |            14 |
| Электрика                  | Оптический/контактный датчики, limit switch, переключатель, кнопка, генератор импульса, relay, adjustable timer, latch, AND/OR/NOT/XOR/NAND/NOR |            20 |
| Животные и игрушки         | Хомяк и колесо, мышь с приманкой, игрушечный автомобиль, пружинная игрушка, движущиеся персонажи с ясными триггерами                            |            12 |
| Цели и специальные         | Корзина, звонок, флаг, счётчик, контейнер, весы, финишный сенсор, сортировщик, безопасный комический эффект                                     |            12 |
| Комбинированные устройства | Электромеханические приводы, управляемые двери, сцепления, автоматические погрузчики, сортировочные ворота                                      |            12 |

Сумма целевых вариантов 212. До реализации уточнить размер/массу,
параметры и сложность каждой детали в отдельном data-driven registry.
Избегать имитации настоящих опасных процессов: эффекты условные,
семейные и игровые. Каталог расширяется без изменения старых решений.

The payload, guide and elasticity rows now have 20, 24 and 16 registered
kinds. Ring centres and guide openings are represented by compound fixtures.
The one-way shelf supports cargo on its marked face, including after rotation.
A compliant plate moves along a bounded axis and uses a damped spring to return
to rest. Off-centre blocks expose their mass bias in the inspector and scene.
The hinge and rotation rows contain 18 and 24 kinds. Doors stop at the
closed pose, weighted levers and pendulums use a fixed axle, the flywheel
stores angular momentum, and the ratchet holds the last reached tooth.
The impact row contains 12 kinds, including ballasted rocker switches that
report actual deflection. The 14 air and magnet kinds include a short broad
blower, a narrow jet, and a repeller for both selected metals. The
14 linear kinds include a cam and follower, two cycling actuators that
reverse at their travel stops, and a compact conveyor. The rope and spring
row includes 2:1 and 3:1 pulley blocks, slack rope anchors, and preloaded
tension and compression springs. The 13 finish and special kinds include
containers, two sizing slots, weighing platforms, a finish beam, a
two-pulse counter, a flag, and three impact sounds. The animals and toys
row has 12 kinds, including two-wheeled carts, clockwork drive with finite
charge, mice that follow bait ahead, and grounded spring jumpers.

## M04 — Механические связи (P0/P1)

- P0: существующие gear/belt/spring connections, визуальные точки
  подключения, snapping к допустимому расстоянию, независимый budget,
  направление/ratio, красная ошибка с объяснением; можно удалить одну
  связь, не уничтожая все остальные. Учитывать изменение расстояния.
- P1: верёвка с максимальной длиной (не толкает), pulley rope system,
  натяжение и slack, spring stiffness/damping, motor torque, clutch,
  fixed/revolute/prismatic joint, gear-rack, lever/counterweight.
  Planck joints прежде custom solver; сложные constraints изолированы,
  ограничены и покрыты численными тестами.
- Связь описывает тип, порт с каждой стороны, параметры, validity;
  явное направление, если требуется. Предотвратить циклы там, где
  solver не поддерживает их устойчиво; разрешить физически корректные
  замкнутые системы лишь после тестов.
- При конфликтующих моторах симуляция ведёт себя определённо
  (ограничение torque или диагностированная ошибка); не бесконечная
  скорость. Передачи отображаются и в 2D, и в 3D.

Приёмка: ratio 2:1, обратное/прямое вращение, idler, свободный ротор,
срабатывание сцепления, груз на блоке, reset; результаты в численных
допусках, известные невозможные соединения отклоняются до Run.

The high-ratio blocks add two native pull-only travel stops. Each strand’s
maximum accounts for the other load’s minimum clearance from the sheave.
The room counts the pulley and both travel stops in its constraint budget.
The 1:1 blocks keep their existing solver.

## M05 — Электрика и причинность (P0/P1)

- Существующий датчик latched; добавить отдельные momentary/contact
  sensors, pressure switch с порогом массы, limit switch, manual switch.
  Семантика latch/momentary явно написана в UI, не менять старый sensor.
- P0: AND/OR/NOT, relay и управляемые устройства; корректное включение
  и отключение, задержка 0.35 с, сброс pending timer, топологический
  порядок, запрет недопустимых циклов. Различать high/low/disconnected.
- P1: configurable delay (в миссии фиксирован/ограничен), edge detector,
  pulse/clock, latch, XOR/NAND/NOR, счётчик, debounce; feedback только
  через явный stateful элемент с детерминированным tick semantics.
- Входы/выходы типизированы, несколько проводов от output допускаются,
  число входов и fan-out ограничены; highlight source/destination.
  UI объясняет почему устройство не работает: нет сигнала, неверный
  порт, ожидание таймера, неполное AND, разомкнутая цепь.
- Цели проверяют доказуемую causal path на сервере, включая состояние
  сигнала, конкретный источник и последовательность событий. Для
  switched gear проверять активный источник + реальное вращение
  через действительную механическую связь, не просто наличие провода.

Приёмка: truth tables, high/low transitions, missing wire, bypass,
duplicate/invalid inputs, reset, timers, simultaneous events, random
DAG, server replay; ни один запрещённый обход не засчитывает победу.

Реализован отдельный `contactSensor`: momentary-выход, учитывающий все
одновременные пересечения с подвижными объектами; прежний `sensor`
остаётся latched. Новый механизм доступен в свободной мастерской.
Добавлены pressure switch (твёрдая площадка, суммарная масса контактов
от 2 кг), limit switch (твёрдый контактный выключатель), XOR/NAND/NOR
(ровно два подключённых входа, неполная цепь не активируется).
Контакты учитывают уникальные физические тела. Manual switch, учебные
миссии и остальные P1-механизмы описаны ниже.

Добавлены отдельное реле без задержки и таймеры с фиксированными
длительностями 0.1, 1 и 2 с (6, 60 и 120 ticks). Новые элементы имеют
один вход, сбрасывают ожидание при low и доступны в свободной мастерской;
старый timer 0.35 с сохраняет прежнее поведение. Настраиваемая задержка
описана ниже.

Добавлены фиксированные stateful-механизмы: Clock 1 Hz (30 ticks high,
30 low), Edge detector (1 tick), Pulse (6 ticks), Toggle latch (смена
состояния по rising edge), Counter 3 (high после третьего rising edge),
Debounce (6 последовательных одинаковых samples для каждого перехода).
Новые элементы имеют один вход, кроме автономного Clock; состояние
изолировано по run и восстанавливается детерминированным replay.
Добавлен явный `tickRegister`: выдаёт предыдущий sample (начальный low),
затем считывает вход после завершения текущего tick. Циклы разрешены
только при разрыве комбинационной зависимости регистром; import/run
проверяет валидность схемы. Set/reset latch имеет именованные SET/RESET порты, отдельные провода,
reset priority и начальный low. Оба порта должны быть подключены.
Роли хранятся в blueprint/backup, входят в хеши и causal evidence.
Инспектор предоставляет явный выбор порта.

Добавлены `adjustableTimer` (1–600 ticks, по умолчанию 60) и
`manualSwitch` (начальное ON/OFF, по умолчанию OFF). Параметры меняются
в инспекторе в edit, проходят серверную валидацию и revision precondition,
сохраняются в room, backup и offline draft, входят в hash/fingerprint.
Старые схемы без параметров остаются читаемыми. Manual Switch теперь
принимает ON/OFF во время Run и Pause: сервер проверяет runId и номер
события, атомарно сохраняет checkpoint и журнал, затем применяет команду
на границе тика. При сбое записи старое состояние остаётся неизменным.
Лимит — 256 событий на запуск; Reset очищает журнал. UI показывает
подтверждённое сервером состояние, а не локальный оптимистичный toggle.

Учебные миссии M05: конфигурируемая задержка перед запуском хомяка,
сохранение импульса в toggle latch, ручной источник сигнала. Решения
используют реальные физические взаимодействия и проверяют отсутствие
победы при удалении каждого обязательного провода.

Выход ограничен 16 проводами; capacity, редактирование и run validation
используют общий лимит. Инспектор показывает fan-out и причину ожидания,
выбранные провода выделяются с обозначением OUT/IN/SET/RESET. Тесты
случайных DAG проверяют все логические операции независимым эталоном,
разный порядок деталей и replay при меняющихся входах.

`manualButton` дополняет M05 отдельной кнопкой импульса: серверный press
выдаёт ровно 6 HIGH ticks, затем LOW; повторный press перезапускает
импульс. События используют проверяемый runId/revision и атомарный
журнал, восстанавливаются при replay и не требуют события release.
Кнопка доступна с клавиатуры и touch, в Run/Pause; viewer не управляет
ею. Две миссии проверяют автоотпускание и button → latch → hamster.
Рецепты эталонных решений явно содержат пользовательские события;
runtime сам не нажимает кнопку за игрока.

## M06 — Поля и живые механизмы (P1)

- Магнит: выбор материалов, ограниченные дальность и сила, переключение,
  визуальный радиус. Вентилятор: конус потока, ориентация, сила, плавное
  спадание, противодействие другим потокам. Учитывать массу/drag там,
  где это важно для задачи. Простая модель игровая, не CFD.
- Животные: хомяк действительно связан с мотором/колесом, визуально
  бежит, может включаться от приманки/триггера в новых вариантах; не
  просто бесконечно вращающееся украшение. Не менять старый wheel.
- Новые движущиеся механизмы имеют понятный trigger, ограничение
  траектории, взаимодействие с объектами; отсутствие скрытых скриптов,
  специально подгоняющих объект под цель.
- Для каждого семейства — минимум одна обучающая и одна комбинированная
  миссия. Для каждого варианта — тест параметров, иконка, визуальная
  модель, проверка что параметры читаются в инспекторе.

Новые варианты поля: steel-only и iron-only magnets, narrow/wide blower,
управляемые варианты steel magnet и narrow blower. Параметры общие для
solver, радиуса в редакторе и инспектора. Сила ограничена, радиальный и
угловой спад плавные, встречные воздушные потоки суммируются, скорость
потока ограничивает тягу. Старые magnet/fan сохраняют прежние параметры.
Обучающие и комбинированные миссии описаны ниже.

Добавлен `switchedHamster`: реальный управляемый мотор колеса, который
останавливается при low; 2D и GPU используют модель хомяка с движением
от угла колеса. Обучающая миссия с датчиком и комбинированная с таймером
проверяют обязательность проводов и causal path. Старый hamster неизменён.

Добавлены учебные задачи на стальной магнит и узкий поток, а также
комбинированные задачи на их электрически управляемые варианты.
Тесты авторских миссий проверяют решения, обязательность проводов и
невозможность победы пустой схемой. Новые ID добавлены в конец каталога.

Добавлены steel/iron repellers и два управляемых варианта: ограниченная
сила направлена от центра, материал и range сохранены; OUT arrows
различают притяжение и отталкивание в иконке, 2D/GPU и инспекторе.
Четыре миссии проверяют отталкивание и sensor → timer → repeller;
прямой обход таймера не засчитывается даже при доставке груза.

Пневматика: 120/240 kPa compressors, high-open/low-vent valve, два
поршня с площадью 10/20 cm² и призматическими ограничителями хода.
Типизированные AIR IN/OUT шланги: один inlet, четыре outlets, max
720 px, отдельный budget, запрет циклов. Сила равна pressure × area;
при low подача закрывается и выход стравливается, возвратная пружина
ограничена 24/32 N. Pressure events и последующий физический контакт
подтверждают causal path; compressor → piston bypass не заменяет valve.
Две миссии и численные тесты проверяют нагрузку, stall, возврат и reset.
Модель использует идеальный регулятор без накопления объёма газа или
pressure losses; шланги не являются collision-enabled телами.

Воздушный шар: 12 N подъёмной силы, линейный drag 2 N/(m/s), предел
результирующей силы 24 N; реальные коллизии и подвес лёгкого/тяжёлого
груза. Учебная и комбинированная миссии проверены solver/replay.

PR #622 добавляет проверку параметров и GPU-геометрии шести новых полей,
эпизодов реального воздействия при high/low и replay, а также проверку
конкретного источника сигнала и действительной механической связи для
switched gear. Пользовательское руководство: [Electrical and fields](../../apps/games/docs/kinetic-electrical-fields.md).

## Changes

### 2026-12-04 Bounded friction clutches (W03 / M03–M04, #381)

The next W03 slice adds `lightFrictionClutch` and `heavyFrictionClutch`.
Both are passive belt rotors with a signal input. HIGH permits bounded
torque transfer; LOW or a disconnected input releases the coupling.
Excess load causes slip. Existing `beltClutch` and published solutions
retain their rigid on/off coupling.

- **Profiles:** 64 px rotors with default limits of 4 and 24 N m at the
  clutch shaft, per connected belt. Free workshop permits 0.5–120 N m
  overrides through the validated `clutchTorque` instance parameter.
  Branches each receive their own limit; this is not a shared motor budget.
- **Physics:** preserve the existing signed belt ratio `r = -diameterB /
  diameterA`. With shaft inertias `IA`, `IB`, solve the passive angular
  impulse `P = -(omegaA + r * omegaB) / (1/IA + r*r/IB)` and clamp it to
  the timestep times each clutch endpoint's torque limit, transformed by
  the ratio. Accumulate and cap impulses inside Planck's velocity solver,
  alongside motors and rigid transmissions. Use warm starting and no
  position correction so overload can slip without snapping shaft angles.
- **Native alternatives:** Planck's friction joint supports only equal
  angular speeds. An auxiliary geared shaft adds inertia and transfers
  energy even while released. An isolated custom Joint preserves
  unequal-radius belts and exact endpoint limits without hidden bodies.
  A guarded typed adapter accesses the solver velocity buffer of pinned
  Planck 1.5.1. Integration tests cover that dependency boundary.
- **Evidence:** measure the completed step's reaction impulse and shaft
  velocities, using the existing transmission evidence convention.
  Opposite signed shaft power establishes directed transferred power;
  topology or HIGH alone does not count as physical transfer. Zero force
  while released produces no new load/power evidence. Native resource
  reservations include one joint per engaged belt. Release destroys that
  joint; there are no additional native bodies.
- **Integration:** add a separate catalogue and physics/evidence modules,
  an append-only setting/signature slot, inspector limits and state,
  distinct 2D/icon/GPU friction details, and appended learning/combined
  missions after the current curated missions. Update generated public
  mission data and advance replay identity from v32. Blueprints survive
  incompatible running-checkpoint recovery.
- **Acceptance:** numerical torque caps at both endpoints, passive energy,
  overload slip, unequal-radius ratios, conflicting motors, HIGH/LOW,
  disconnected inputs, deterministic reset/replay and actual resources.
  Mission tests reject removed links, missing signals and direct-drive
  bypasses. Browser coverage includes keyboard/touch, inspector edits,
  collaboration, 2D/3D, saved-room recovery, reset and mission victory.
- **Delivery:** commit this plan first, then physics, editor/content and
  acceptance. Run Games/Edge/lint/browser gates before merge. Confirm
  Games deployment and production smoke against the deployed SHA, then
  record exact evidence in `08-status.md`. Update the mechanical guide,
  feature/architecture/user-flow documentation and release notes.

Baseline: main `791e0362bd02d8abd25c3f98384ab365413e132b`; 123 registered
kinds including W04 additions. No open W03 mechanics PR was present.
W02 #762 can overlap appended mission data; preserve existing IDs when
integrating. W03 remains PARTIAL after this slice: full catalogue breadth,
behavior-family evidence, other mechanical assemblies and device acceptance
are still separate requirements.

Implementation review rejected the initial once-per-tick impulse adapter:
long under-limit chains lost speed before native motors ran. The final
design solves the torque-limited constraint inside Planck's iterations.
Acceptance therefore also covers long loaded chains in both link orders.

### 2026-12-10 Slack multi-sheave pulley blocks (W03 / M04, #381)

M04 P1 asks for a pulley rope system with tension and slack. The existing
`liftingBlock`, `ratioLift` and `tripleLift` use Planck's `PulleyJoint`, an
equality constraint: it pulls and also pushes, so it models a rigid rod
rather than a rope. This slice adds two pull-only blocks.

- **Kinds:** `slackLiftingBlock` (1:1, 48 px loose rope) and
  `slackRatioLift` (2:1, 72 px loose rope), appended in
  `machine-slack-hoist-catalog.ts`. They reuse the hoist ports, link rules,
  rope budget and 2D/3D block geometry through `hoistRatio`.
- **Physics:** `SlackPulleyJoint` subclasses the native `PulleyJoint`. The
  rope total is `lengthA + ratio * lengthB + slack`. The velocity solver
  clamps the accumulated impulse to be non-negative and adds a speculative
  term while the rope is slack. Position correction runs only when the
  strands exceed the total. A guarded adapter reads the pinned Planck 1.5.1
  solver buffers. There is no auxiliary body; the joint count is unchanged.
- **Render:** each slack strand bows sideways in 2D by a bounded amount
  derived from the remaining loose length; a taut strand is straight.
- **Missions:** two appended lessons rest the ball on a ledge, so it stays
  put until the falling weight takes up the slack, then rises.
- **Acceptance:** free fall until taut, zero tension while slack,
  non-negative tension, bounded overstretch under bouncing loads, ratio
  after the slack is used, and a rigid-vs-slack push comparison.
- **Known limit:** when a lifted load jams against the block, both the
  legacy and slack blocks stretch by about 75 px with a heavy 2:1 weight.
  This is Planck's contact versus joint mass-ratio limit, not new behaviour.

### 2026-12-10 Releasable spring catapults (W03 / M03, #381)

The ropes and springs row names a spring catapult. The existing
`releaseLatch` swings free under gravity only; `launchSpring` pushes at
the start of every run. Neither stores energy until a chosen moment.

- **Kinds:** `springCatapult` (120 px arm, 60 N m, 9 rad/s, 63° stop) and
  `longCatapult` (180 px arm, 160 N m, 6 rad/s, 46° stop) in
  `machine-catapult-catalog.ts`.
- **Physics:** each arm is a release latch, static and level until its one
  signal input goes HIGH. Release makes it dynamic and adds the pivot's
  native `RevoluteJoint` with a motor: the wound spring drives the free end
  up, torque and speed capped, until the joint limit stops the arm and the
  ball leaves it. Reset rebuilds a static, level arm.
- **Render:** 2D and 3D show a torsion coil on the pin and a lip at the
  throwing end; the icon shows the spring mark. The inspector summary
  names the torque and the release rule.
- **Missions:** two appended lessons release the arm from a pressure plate
  under a falling weight; the long arm's receiver sits about 100 px higher.
- **Validation:** a catapult needs a release latch, a pivot, travel from
  −1.6 to −0.3 rad up to 0, torque 5–400 N m and speed 1–20 rad/s.

### 2026-12-10 W04 family mission coverage (M06, #382)

An audit of `main` at `31a1ecc3` against M06 found W04 families without a
training or combined authored mission: clock, switched wheel and pressure
supply lacked training; magnetic attraction, repulsion, directed flow,
pressure switch and limit switch lacked combined missions. Six appended
missions close these gaps. Combined missions require ordered evidence:
field, then switch contact, then signal (and delay), then wheel spin.
`scripts/kinetic-w04-mission-coverage.test.ts` keeps every W04 family
covered; bypass tests prove a powered wheel without the field or delay fails.
Mission text ships in all 9 languages through typed `machine-w04-mission-copy-*.ts`
modules. The catalogue target is already met: 223 kinds, 95 families.

### 2026-12-10 W03 part text in 9 languages (W03, #381; W13 #391)

The W13 literal ratchet rejects English text outside a catalogue. The
slack block and catapult names, inspector details, catapult summary and
lesson text now live in `slack-hoist-copy.ts` and `catapult-copy.ts`,
built with `defineCopy` for all 9 Games languages. The shared catalogue
and lessons read their English values from there. `kinetic/part-name.ts`
returns the localized name for these four kinds and the English
catalogue name for kinds W13 hasn't moved yet. The library tile, library
info and inspector heading use it.

### 2026-12-10 Articulated bead chains (W03 M03, #381)

The rope family had only one constraint between two endpoints, so a chain
couldn't fold or hit anything along its length. Chain beads close that gap.

- **Parts:** `chainBead` (24 px, density 3) and `heavyChainLink` (30 px,
  density 6) are round payloads with `chainLink: 48`. Each bead has one
  rope anchor port and one rope load port.
- **Linking:** a fixed anchor wins over a loose bead; between two beads the
  first selected anchors. A link longer than 48 px, a reverse duplicate or a
  second outgoing link is rejected. Rope budgets count each link.
- **Physics:** each link is the existing max-length `RopeJoint`, so the
  chain folds and drapes but never pushes. Every bead collides on its own.
- **Render:** chain links draw as straight, thick steel bars; beads use the
  round payload renderer in 2D and 3D.
- **Missions:** two lessons appended after the W04 family missions hang four
  beads from an anchor so the swinging end topples a domino.
- **Copy:** `chain-copy.ts` holds names, detail and lesson text in 9 languages.
- **Tests:** ports, endpoint order, pitch and duplicate rules, bounded link
  stretch over 240 ticks, and a wall that stops the end bead.
