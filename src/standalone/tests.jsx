// Standalone Tests:  node scripts/build-standalone.mjs tests dist/logistmate-tests.html "Tests | LogistMate"
import Tests from '../components/Tests.jsx';
import { mount } from './shell.jsx';

// The "Study" buttons open Learn pages that are not in this file, so hide them.
mount(Tests, `
  a.lm-tbtn.ghost:not([href^="#/tests"]) { display: none !important; }
`);
