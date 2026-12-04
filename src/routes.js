import { createElement } from 'react';
import dictionaryTerms, * as dictionaryTermsMeta from './pages/dictionary-terms.js';
import dictionary, * as dictionaryMeta from './pages/dictionary.js';
import dictionaryAbbreviations, * as dictionaryAbbreviationsMeta from './pages/dictionary-abbreviations.js';
import MappingGame from './components/MappingGame.jsx';
import Academy from './components/Academy.jsx';
import TruckingGame from './components/TruckingGame.jsx';
import TypingGame from './components/TypingGame.jsx';
import News from './components/News.jsx';
import Home from './components/Home.jsx';
import Tests from './components/Tests.jsx';
import TruckTypes from './components/TruckTypes.jsx';
import MapZones from './components/MapZones.jsx';
import Tolls from './components/Tolls.jsx';
import FreightZones from './components/FreightZones.jsx';
import Profile from './components/Profile.jsx';
import AuthPage from './components/AuthPage.jsx';

const SignIn = () => createElement(AuthPage, { mode: 'signin' });
const SignUp = () => createElement(AuthPage, { mode: 'signup' });

// Every page shows the site navbar.
const page = (html, meta) => ({ html, title: meta.title, showNavbar: true });
const component = (Component, title) => ({ Component, title, showNavbar: true });

/** Every route in the app. `html` pages are captured markup; `Component` pages are real React., Keyed by URL slug (#/slug). */
export const PAGES = {
  home: component(Home, 'LogistMate | Learn US Trucking Logistics'),
  tests: component(Tests, 'Tests | LogistMate'),
  profile: component(Profile, 'My profile | LogistMate'),
  signin: component(SignIn, 'Sign in | LogistMate'),
  signup: component(SignUp, 'Sign up | LogistMate'),
  news: component(News, 'News | LogistMate'),
  academy: component(Academy, 'Logistmate Academy | How to become'),
  'dictionary-terms': page(dictionaryTerms, dictionaryTermsMeta),
  dictionary: page(dictionary, dictionaryMeta),
  'dictionary-abbreviations': page(dictionaryAbbreviations, dictionaryAbbreviationsMeta),
  map: component(MapZones, 'US Map & Time Zones | LogistMate'),
  'truck-types': component(TruckTypes, 'Truck & Trailer Types | LogistMate'),
  tolls: component(Tolls, 'Tolls & Toll Roads | LogistMate'),
  'freight-zones': component(FreightZones, 'Freight Regions & Dead Zones | LogistMate'),
  'mapping-game': component(MappingGame, 'State Match Game | LogistMate'),
  'trucking-game': component(TruckingGame, 'Long Haul | Trucking Game'),
  'typing-game': component(TypingGame, 'Typing Test | LogistMate'),
};

/**
 * Top navigation, in reading order: start → learn → day-to-day work → practice → news.
 * Each sub-page sits under the main section it belongs to.
 */
export const NAV = [
  { label: 'Home', to: 'home' },
  {
    label: 'Learn',
    items: [
      { label: 'Academy: How to become', to: 'academy' },
      { label: 'Glossary', to: 'dictionary' },
      { label: 'All Terms', to: 'dictionary-terms' },
      { label: 'Abbreviations', to: 'dictionary-abbreviations' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { label: 'Truck Types', to: 'truck-types' },
      { label: 'Map & Time Zones', to: 'map' },
      { label: 'Tolls Guide', to: 'tolls' },
      { label: 'Freight Regions & Dead Zones', to: 'freight-zones' },
    ],
  },
  {
    label: 'Games',
    items: [
      { label: 'State Match (Mapping Game)', to: 'mapping-game' },
      { label: 'Trucking Game', to: 'trucking-game' },
      { label: 'Typing Test', to: 'typing-game' },
    ],
  },
  { label: 'Tests', to: 'tests' },
  { label: 'News', to: 'news' },
];

/**
 * Buttons and cards inside the captured pages had their click handlers in the
 * original Next.js bundle. These rules give the ones that navigate a destination.
 * Matched against the clicked element's visible text (exact for buttons, contains for cards).
 */
export const BUTTON_ROUTES = {
  'Start Learning Now': 'academy',
  Academy: 'academy',
  '3D Fleet & Tools': 'truck-types',
  'Commercial Trucks': 'truck-types',
  'US Timezones & Map': 'map',
  Glossary: 'dictionary',
  'Back to Home': 'home',
  'Asosiy sahifa': 'home',
  'All Terms 248': 'dictionary-terms',
  'Glossary Terms 168': 'dictionary',
  'Abbreviations 80': 'dictionary-abbreviations',
};

export const CARD_ROUTES = [
  ['3D Commercial Trucks', 'truck-types'],
  ['US Timezones & Map', 'map'],
  ['State Match Challenge', 'mapping-game'],
  ['Dispatcher Knowledge', 'academy'],
];

export function slugFromHash(hash) {
  // "#/news/<id>" belongs to the news page; the first path segment is the route.
  const slug = (hash || '').replace(/^#\/?/, '').split(/[?#/]/)[0];
  return PAGES[slug] ? slug : 'home';
}
