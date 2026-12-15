# Kinetic Studio: pulse button

The **Pulse button** sends a short electrical pulse when pressed. It
stays HIGH for exactly six simulation ticks (0.1 seconds), then returns
LOW automatically. Another press starts a fresh six-tick pulse.

In Free workshop 3D, the same Power card and inspector work with supported
spatial signal devices such as NOT, delay relays and the SET/RESET latch.
Spatial snapshots preserve queued and in-progress pulses. Other mechanisms
may still be marked as planned in the 3D catalogue.

## Use the button

1. Add a Pulse button from Power and connect its OUT port to a switched
   motor, a relay or another electrical input.
2. Run, select the button, and choose **Press pulse button** in the
   inspector. The same control works with touch, Enter and Space.
3. The server confirms the press. The inspector shows the shared output;
   it does not turn on locally before the command is accepted.
4. Pause to queue a press without advancing time. Its six ticks begin
   when you resume. Reloading while paused preserves that pending pulse.
5. Reset clears pending pulses and starts with every pulse button LOW.

The pulse button does not need a release command. Disconnecting or
holding a pointer cannot leave its output stuck HIGH. During Pause,
simulation time and the remaining pulse duration are frozen.

A manual switch keeps its chosen ON/OFF state. To keep a pulse button's
effect after release, connect it to a Toggle latch. To create another
rising edge, wait for the first pulse to finish before pressing again.

The live control is available with a single part selected while
connected as an owner or editor. All switches, buttons and editors
share a limit of 256 accepted switch changes and button presses per
run; Reset starts a fresh allowance. Stale run IDs and revisions are
rejected. A storage failure does not activate the button. Buttons have
no input and may drive up to 16 wires.

Try **Press and release** to run a motor for six ticks and stop it,
then **Remember a press** to combine a pulse, a latch and a hamster wheel.
These missions require you to press the button after starting the run.

See [W04 troubleshooting](kinetic-w04-troubleshooting.md) for disabled
controls, paused pulses and shared-control limits.

## Импульсная кнопка

**Pulse button / Импульсная кнопка** выдаёт HIGH на шесть тактов
симуляции — 0,1 секунды — и автоматически возвращается в LOW.
Нажмите **Press pulse button** в инспекторе во время Run или Pause.
В паузе отсчёт начнётся после продолжения симуляции.

Повторное нажатие начинает новые шесть тактов. Для нового фронта
сигнала дождитесь окончания предыдущего импульса. Чтобы сохранить
результат короткого нажатия, используйте Toggle latch. Reset очищает
импульсы; зрители не могут нажимать кнопку. Состояние общее для всех
участников и восстанавливается при переподключении.
