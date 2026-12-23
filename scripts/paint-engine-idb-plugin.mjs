import { readFile } from 'node:fs/promises';

const install = /^replaceTraps\(/gm;

/**
 * The editor only opens transactions. Mark the package's optional database shortcuts and
 * async iterators as pure, so the bundler can drop them. The installed package stays unchanged.
 * @type {import('esbuild').Plugin}
 */
export const unusedIdbFeatures = {
  name: 'paint-unused-idb-features',
  setup(builder) {
    builder.onLoad({ filter: /[\\/]idb[\\/]build[\\/]index\.js$/ }, async ({ path }) => {
      const source = await readFile(path, 'utf8');
      if (source.match(install)?.length !== 2) throw new Error('Review the optional features of the idb package.');
      return { contents: source.replace(install, '/* @__PURE__ */ replaceTraps('), loader: 'js' };
    });
  },
};
