export function kineticReleaseMeta(commit: string | null) {
  if (commit !== null && !/^[a-f0-9]{40}$/.test(commit)) throw Error('Invalid release commit');
  return '<meta name="kinetic-release" content="' + (commit ?? 'local') + '">';
}

export function markKineticRelease(html: string, commit: string | null) {
  if (!html.includes('</head>') || html.includes('name="kinetic-release"')) throw Error('Invalid Kinetic entry HTML');
  return html.replace('</head>', kineticReleaseMeta(commit) + '</head>');
}
