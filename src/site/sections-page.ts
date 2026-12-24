import './fonts.ts';
import './visits.ts';
import './style.css';
import { startFind } from './find.ts';
import { startLife } from './life.ts';
import { startBuilder } from './builder.ts';
import { openSection, startSections } from './sections.ts';
import { startDock } from './ui.ts';

startLife();
startFind();
startDock();
startBuilder();
startSections();

// Links: sections.html#hero-pile, or #build for the page builder
const recall = () => openSection(location.hash.slice(1));
recall();
addEventListener('hashchange', recall);
