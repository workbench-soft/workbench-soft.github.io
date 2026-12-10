import { chooseCompatRapier } from '../shared/spatial/rapier-compat.ts';

// Browsers compute spatial runs with the base64 Rapier build, fetched as a lazy chunk on first use.
chooseCompatRapier();
