// Standalone State Match:  node scripts/build-standalone.mjs mapping dist/state-match.html "State Match | LogistMate"
import MappingGame from '../components/MappingGame.jsx';
import { mount } from './shell.jsx';

// No site navbar here: drop its top spacing and the "Home /" breadcrumb.
mount(MappingGame, `
  .pt-28 { padding-top: 56px !important; }
  main > div:first-child:has(> button) { display: none !important; }
`);
