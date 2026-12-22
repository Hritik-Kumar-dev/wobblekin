import './fonts.ts';
import './visits.ts';
import './style.css';
import { startFind } from './find.ts';
import { startLife } from './life.ts';
import { startBuilder } from './builder.ts';
import { hasSection, openStudio, startShelf, startStudio, studioId, whenStudioChanges } from './sections.ts';

startLife();
startFind();
startShelf();
startStudio();
startBuilder();

// Links: sections.html#hero-pile
const recall = () => {
  const id = location.hash.slice(1);
  if (hasSection(id)) openStudio(id);
};
recall();
addEventListener('hashchange', recall);
whenStudioChanges(() => history.replaceState(null, '', location.pathname + (studioId() ? `#${studioId()}` : '')));
