import { LANGS, type Lang } from '../langs.ts';

/** A player ramp as the pose inspector shows it: x, y, z, yaw° and roll°. */
export type RampPose = readonly [x: number, y: number, z: number, yaw: number, roll: number];

// The construction hint names each ramp with the inspector fields of its language.
const TEMPLATES: Record<Lang, readonly [ramp: string, run: string]> = {
  en: ['Set a ramp to X {x}, Y {y}, Z {z}, yaw {yaw}°, roll {roll}°.', 'Run the machine.'],
  ru: ['Поставьте рампу: X {x}, Y {y}, Z {z}, рыскание {yaw}°, крен {roll}°.', 'Запустите машину.'],
  de: ['Setze eine Rampe auf X {x}, Y {y}, Z {z}, Gieren {yaw}°, Rollen {roll}°.', 'Starte die Maschine.'],
  fr: ['Placez une rampe en X {x}, Y {y}, Z {z}, lacet {yaw}°, roulis {roll}°.', 'Lancez la machine.'],
  es: ['Coloca una rampa en X {x}, Y {y}, Z {z}, guiñada {yaw}°, alabeo {roll}°.', 'Pon en marcha la máquina.'],
  zh: ['放一块坡道：X {x}，Y {y}，Z {z}，偏航 {yaw}°，横滚 {roll}°。', '启动机器。'],
  ja: ['スロープを X {x}、Y {y}、Z {z}、ヨー {yaw}°、ロール {roll}° に置きます。', 'マシンを動かします。'],
  ko: ['경사로를 X {x}, Y {y}, Z {z}, 요 {yaw}°, 롤 {roll}°로 놓으세요.', '기계를 실행하세요.'],
  nb: ['Sett en rampe på X {x}, Y {y}, Z {z}, giring {yaw}°, rulling {roll}°.', 'Start maskinen.'],
};

const fill = (template: string, [x, y, z, yaw, roll]: RampPose) =>
  template
    .replace('{x}', String(Math.round(x)))
    .replace('{y}', String(Math.round(y)))
    .replace('{z}', String(Math.round(z)))
    .replace('{yaw}', String(yaw))
    .replace('{roll}', String(roll));

/** The last hint of a chapter 12 mission in LANGS order: every player ramp, then the run. */
export function spatialFinal(ramps: readonly RampPose[]): readonly string[] {
  return LANGS.map((lang) => {
    const [ramp, run] = TEMPLATES[lang];
    return [...ramps.map((pose) => fill(ramp, pose)), run].join(lang === 'zh' || lang === 'ja' ? '' : ' ');
  });
}
