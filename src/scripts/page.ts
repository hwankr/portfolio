import { mountArt } from './art';
import { mountLoops } from './loops';
import { initTheme } from './theme';

initTheme();
mountArt(document.body);
mountLoops(document.body);
