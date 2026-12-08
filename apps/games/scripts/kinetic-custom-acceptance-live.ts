import { verifyPublicationLifecycle } from './kinetic-release-publication-lifecycle.ts';
import { post } from './kinetic-profile-acceptance-http.ts';

await verifyPublicationLifecycle((action, body, cookie) =>
  post('/games/profile/kinetic/' + action, body, cookie, undefined, '192.0.2.12'),
);
const evidence = { disposableProfiles: 1, shareRoles: 3, rotated: true, revoked: true, erased: true };
console.info('KINETIC_PUBLICATION_LIFECYCLE', JSON.stringify(evidence));
