import { readFileSync } from 'node:fs';

const { devices } = JSON.parse(readFileSync(0, 'utf8'));
const version = (runtime) => runtime.split('.iOS-')[1];
const versions = new Intl.Collator('en', { numeric: true });
const [phone] = Object.keys(devices)
  .filter((runtime) => runtime.startsWith('com.apple.CoreSimulator.SimRuntime.iOS-'))
  .sort((a, b) => versions.compare(version(b), version(a)))
  .flatMap((runtime) =>
    devices[runtime]
      .filter(({ name, udid }) => udid && /^iPhone.* Pro$/.test(name))
      .map(({ name, udid }) => ({ name, udid, runtime })),
  );

if (!phone) throw new Error('No available iPhone Pro simulator was found');
console.error(`Booting ${phone.name} on iOS ${version(phone.runtime).replaceAll('-', '.')}`);
console.log(phone.udid);
