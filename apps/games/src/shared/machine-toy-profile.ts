export type WheelToy = {
  mode: 'cart' | 'windup' | 'bait';
  radius: number;
  axleX: number;
  axleY: number;
  speed: number;
  torque: number;
  charge?: number;
  reach?: number;
};

export type ToyProfile = WheelToy | { mode: 'jump'; jumpSpeed: number; cooldown: number };

export function toyProfileError(profile: ToyProfile) {
  if (profile.mode === 'jump') {
    return Number.isFinite(profile.jumpSpeed) &&
      profile.jumpSpeed >= 1 &&
      profile.jumpSpeed <= 7 &&
      Number.isInteger(profile.cooldown) &&
      profile.cooldown >= 40 &&
      profile.cooldown <= 160
      ? undefined
      : 'toy jump';
  }
  const { radius, axleX, axleY, speed, torque } = profile;
  if (
    ![radius, axleX, axleY, speed, torque].every(Number.isFinite) ||
    radius < 5 ||
    radius > 18 ||
    axleX < radius ||
    axleY < 0 ||
    Math.abs(speed) < 1 ||
    Math.abs(speed) > 20 ||
    torque < 1 ||
    torque > 35
  )
    return 'toy wheel profile';
  if (profile.mode === 'windup' && (!Number.isInteger(profile.charge) || profile.charge! < 45 || profile.charge! > 360))
    return 'toy charge';
  if (profile.mode === 'bait' && (!Number.isFinite(profile.reach) || profile.reach! < 50 || profile.reach! > 320))
    return 'toy reach';
  return undefined;
}
