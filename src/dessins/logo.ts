// Le logo de Kaka's Adventures, au pixel près : 226 sur 81. Recopié du dessin final, il ne se retouche pas ici.
import { Calque, couleur, depuisTexte } from './calque';

/** Du contour sombre au reflet le plus clair. */
export const PALETTE_LOGO = { K: '#2A0C04', E: '#4A1E0A', D: '#6E3413', B: '#93491D', C: '#B5622B', L: '#D58A4A', O: '#F3BE84', W: '#FFF1D8' } as const;

const LOGO: readonly string[] = [
  '..................................................................................................................................................KKKK............................................................................',
  '......................................................................KKKKKK...................................................................KKKKLBK............................................................................',
  '.....................................................................KKLLCDK..................................................................KKOLCDEK............................................................................',
  '....................................................................KKLWCEKK..................................................................KLOCDEKK............................................................................',
  '...................................................................KKLLCDEK..................................................................KKLOBEKK...................KKKKKK....................................................',
  '....................KKKKK.................KKKK....................KKOOOCDDKK.................KKKKKK...............KKKKKKK..................KKKOOLBDDKK.................KKOLCCKK............KKKKKKKKKKKKK..........................',
  '..................KKKLLCKK..............KKKLCKKK.................KKOWWLCBBBKK...............KKOLCCKK.............KKOLLCBKK................KKOWWOCBBBBKK...............KKLWLCBDKK........KKKKLLLLLLLLCCCKKK........................',
  '..................KLOOLCBKK............KKOOLCBBK................KKOWWOCCBBBBKK.............KKLWLCBBKK..........KKKOWWLCBDK...............KKLWWOLCBBBBBKK..............KLLLLCBDDK.......KKOOOOOOLLLLLCCCCCKK.......................',
  '..................KLOOCBDDK..........KKKOWWLCBDKK..............KKLWOLCCCBBBBDK.............KCLLCCBDDK.........KKOOWWLCBDDK...............KLLOLCCCBBBBBDK..............KCLCCBDEEK.....KKKOWWOOLLCCCCCCCCCCBKK......................',
  '..................KCLCCBDEK.........KKOOWWLCBDDEK..............KLLLLCCCBBBBBDKK............KCCCCBDEEK........KKOWWOLCBDEEK..............KKLLLCCCBBBBBDDK..............KCCCBDDEKK....KKOOWWOLCCCCCCCCCCCCCBBKK.....................',
  '..................KCCCBDDEK........KKOWWOLCBDEEEK..............KLLCCCCBBBBBDDDK............KCCCCBDEEK......KKKOWWOCCBDEEEK..............KLLLCCCBBBBBBDDKK............KKCCCBDEEK....KKLOWOLCCCBBBBBBBBBCCBBDDK.....................',
  '..................KCCCBDDEK......KKKOWWLCCBDEEEKK.............KKLCCCCBBBBBBDDDK............KCCCCBDEEK.....KKOOWWLCBDDEEEEK..............KCLCCCBBBBBBBDDDK............KCCCCBDEEK....KLLOLCCCBBBDDDDDDBBBBBDEEK.....................',
  '.................KKCCCBDDEK.....KKOOWOLCBDDEEEEK..............KLLCCCBBBBBBBBDDKK...........KCCCCBDDEK....KKOWWOLCBDDEEEEKK.............KKLLCCBBBBBBBBBDDK............KCCCCBDEEK...KKLLLCCCBBDDDEEEDDDDDDDEEEK.....................',
  '.................KCCCCBDDEK...KKKOWWOLCBDEEEEEKK..............KLLCCBBBBBBBBBDDDK...........KCCCCBDDEK..KKKOWWOCCBDEEEEEKK..............KLLLCCBDDDBBBBBDDKK...........KCCCCBDEEK...KLLLCCCBBDEEEEEEEEEEEEEEEKK.....................',
  '.................KCCCCBDDEK..KKOOWWLCCBDEEEEKKK..............KKLLCCBDDDDBBBBBDDK...........KCCCCBDDEK.KKOOWWLCCBDEEEEKKK..............KKLLLCBDDEDDBBBBBDDK...........KCCCBBDEEK...KLLCCCBBDDEEEEEEEEEEEEEEEK......................',
  '.................KCCCCBBDDKKKKOWWOLCBBDEEEEKK................KLLLCBDEEEDDBBBBBDKK..........KCCCCBDDDKKKOWWOLCBBDEEEEKK................KLLLCCBDEEEDBBBBBBDKK..........KCCBBDEEEK...KCCCCCBBDDEEKKKKKKKKEEEKKK......................',
  '.................KCCCCBBDDBKOOWWOLCBDDEEEEKK................KKLLCCBDEEEEDBBBBBDDK..........KCCCCBBBBCLOWWOLCBDDEEEEKK................KKLLLCBDEEEEDBBBBBBDDK..........KBBBDDEEEK...KCCCCBBBBDDDK......KKKKK........................',
  '.................KCCCCBBBBCLWWWLCCBDDEEEEKK.................KLLLCBDEEEKDDBBBBBBDKK.........KCCCCBBBCLOWOLCCBBDEEEEKK.................KLLLCCBDEEKKDBBBBBBBDKK.........KDDDEEEEKK...KCCCCBBBBBBBKKKKKK..............................',
  '.................KCCCCCBBCCLOOLCCBBDEEEEKK.................KKLLCCBDEEEKKBBBBBBBDDK.........KCCCCBBCCCLLCCCBBDDEEEKK.................KKLLLCBDEEEKKKBBBBBBBDDK.........KKEEEEEKK....KBCCBBBBBBBCCCLCCKKKKK..........................',
  '.................KCCCCCBCCCLLCCCBBDDEEKKK..................KLLLCBDDEEKKKBBBBBBBBDKK........KCCCCBBCCCCCCCBBBDDEEKK..................KLLLCCBDEEEK.KBBBBBBBBDKK.........KKKKKKK.....KBBBBBBBBBCCCCLLCCCCCKKK........................',
  '.................KCCCCCBBCCCCCCBBBBDEEK...................KKLLCCBDEEEK.KKBBBBBBBDDK........KCCCCBBBCCCCCBBBBDDEKK..................KKLLLCBDDEEKK.KKBBBBBBBDDK.....................KBBBBBBBBBCCCCCCCCCCCCCKKK......................',
  '.................KCCCCBBBBCCCBBBBBBDDDK...................KLLLCBBDEEKK..KBBBBBBBBDKK.......KCCCCBBBBBBBBBBBBBDDDKK.................KLLLCCBDEEEK...KBBBBBBBBDKK....................KKBBBBBBBBCCCCCCCCCCCCCCCKK.....................',
  '.................KCCCCCBBBBBBBBBBBBBBDKK.................KKLLCCBDEEEK...KBBBBBBBBDDK.......KCCCCBBBBBBBBBBBBBBBBBKK...............KKLLLCBBDEEKK...KBBBBBBBBDDK.....................KDDBBBBBBBBBCCCCCCCCCCCCBKKK...................',
  '.................KCCCCCBBBBBBBBBBBBBBBBKK................KLLLCCBDEEEK...KKBBBBBBBBDKK......KCCCCBBBBBDDDDBBBBBBBBBKK..............KLLLCCBDDEEK....KKBBBBBBBDDKK....................KKDDDDBBBBBBBBBBBCCCCCCCBBBK...................',
  '.................KCCCCBBBBDDDDDDBBBBBBBBKK..............KKLLCCBBDEEKK....KBBBCBBBBDDK.....KKCCCCBBBDDDEDDDBBBBBBBBBK.............KKLLLCCBDDEEK.....KBCCCBBBBDDK.....................KKDDDDDDBBBBBBBBBBBCCCCBBBKK..................',
  '.................KCCCCBBBDDEEEEDBBBBBBBBBKK.............KLLLCCBBDEEK.....KKCCCCBBBBDKK....KCCCCCBBBDEEEEEDBBBBBBBBBKK............KLLLCCBBDDEKK.....KCCCCCBBBDDKK.....................KKEEEDDDDDBBBBBBBBBBBBBBBDKK.................',
  '.................KCCCCBBBDEEEEEDDBBBBBBBBBKK...........KKLLCCCBBDDDKK...KKKCCCCBBBBDDK....KCCCCCBBDDEEEEEDDBBBBBBBBBKK...........KLLLCCBBBDDBKKKKKKKLLCCCBBBBDDK......................KKKEEEEDDDDDDDBBBBBBBBBBDDK.................',
  '.................KCCCCBBDDEEEKEDDBBBBBBBBBBKK..........KLLLCCBBBBBBCKKKKKLOLLCCBBBBBDKK...KCCCCCBBDEEEKKKDDBBBBBBBBBBKK.........KKLLCCCBBBBBCLLLLLLOWLCCCBBBBDDKK.......................KKKEEEEEEEEDDBBBBBBBBBDDK.................',
  '.................KCCCCBBDEEEKKKKDDBBBBBBBBBBKK........KKLLCCCBBBBBCCLLLLLLWOCCCBBBBBDDK...KCCCCBBDDEEKK.KKDDBBBBBBBBBBKK........KLLLCCBBBBBBCLLLLLLOOCCCBBBBBBDDK.........................KKKEEEEEEEDBBBBBBBBBDDKK................',
  '.................KCCCCBBDEEEK..KDDDBBBBBBBBBBKK.......KLLLCCBBBBBBBCCCCCCCCCBBBBBBBBBDKK..KCCCCBBDDEEK...KKDDBBBBBBBBBBKK......KKLLCCCBBDDDDBBBBBBBBBBBBBBBBBBDDKK....................KKKKKKKKKKKKEDBBCCBBBBBBDDDK................',
  '.................KCCCCBBDDEKK..KKDDBBBBBBBBBBBKK.....KKLLCCCBBDDDDDDDDDDDDDDDDBBBBBBBDDK..KCCCCBBBDEEK....KDDBBBBBBBBBBBKK.....KLLLCCBBDDEEEEEEEEEEEEEDDBBBBBBBDDK..................KKKLLLCCKKKK.KKKCCCCBBBBBBDEEK................',
  '.................KCCCCBBDDEK....KKDDBBBBBBBBBBBKK....KLLLCCBBDEEEEEEEEEEEEEEEDDBBBBBBDDKK.KCCCCBBBDEEK....KKDDBBBBBBBBBBBKK...KKLLCCBBDDEEEEEEEEEEEEEEEDBBBBBBBDDKK................KKOWOLLCCCCCKKKOOOLCCCBBBBDDEEK................',
  '................KKCCCCBBDDEK.....KKDDBBBBBBBBBBBKK..KKLLCCBBDDEEEEEEEEEEEEEEEDDBBBBBBBDDK.KCCCCBBBDDEK.....KKDDBBBBBBBBBBBKK..KLLLCCBBDEEEEKKKKKKKKKKKEDBBBBBBBBDDK................KLLWOLCCCCCCLLLOWWLCCBBBBBDDEEK................',
  '................KCCCCCBBDDEK......KKDDBBBBBBBBBBBK..KLLLCCBBDEEEKKKKKKKKKKKKKDDBBBBBBBBDKKKCCCCBBBDDEK......KKDDBBBBBBBBBBDK.KKLLCCCBDDEEKKK.........KKDBBBBBBBBDDKK...............KLLLCCCCCCCCLLLOOLCCCBBBBDDEEKK................',
  '................KCCCCCBBDDEK.......KDDBBBBBBBBBBDKKKKLLCCCBDDEEKK...........KKBBBCBBBBBDDKKCCCCBBBDEEK.......KKDDBBBBBBBBBDKKKLLLCCBBDEEEK............KKBBBBBBBBBDDK...............KCCCCCCCCCCCCCCCCCCCBBBBBDEEEK.................',
  '................KCCCCCBBBDEKK......KKDDBBBBBBBBBDDKKLLLCCBBDDEEK.............KBBCCCBBBBBDKKCCCCBBBDEEK........KDDBBBBBBBBDDDKLLLCCCBBDEEKK.............KBBBBBBBBBDDKK..............KBCCBBBBBCCCCCCCCCCBBBBBDDEEEK.................',
  '................KCCCCBBBDDEEK.......KKDDBBBBBBBDDEKKLLCCCBBDEEEK.............KKBCCCBBBBBDDKCCCBBBDDEEK........KKDDBBBBBBBDEEKLLLCCBBDDEEK..............KKBBCBBBBBDDDK..............KBBBBBBBBBBBCCCCBBBBBBBDDEEEKK.................',
  '................KCCCCBBBDDEEK........KKDDBBBBBBDEEKCCCCCBBBDEEKK..............KBCCCBBBBBDEKBBBBBDDEEEK.........KKDBBBBBBDDEEKCCCCCBBDDEEK...............KBBBBBBBBDEEK..............KDBBBBBBBBBBBBBBBBBBBBDDEEEEK..................',
  '................KBBBBBBDDEEKK.........KKDBBBBBDEEEKCCCCBBBDDEEK...............KBBCCBBBBDEEKDDDDDDEEEEK..........KKDBBBBDDEEEKBBCBBBBDEEEK...............KBBBBBBBDDEEK..............KKDDDBBBBBBBBBBBBBBBDDDEEEEKK..................',
  '................KKBBBBBDEEEK...........KDBBBBDDEEEKBBBBBBBDEEEK...............KBBBBBBBDDEEKKDDEEEEEEKK...........KBBBBBDEEEKKBBBBBBDDEEKK...............KBBBBBBDDEEEK...............KKDDDDDBBBBBBBBBDDDDEEEEEKK...................',
  '.................KBBBBBDEEEK...........KKDDBDDEEEKKKBBBBBDDEEKK...............KKBBBBBDDEEEKKKEEEEEEKK............KKBBBDDEEEKKKBBBBBDEEEK................KKBBBBDDEEEKK................KKEEDDDBBBBBDDDDEEEEEEEKK....................',
  '.................KKBBBBDEEKK............KDDDDEEEKK.KDDDBBDEEEK.................KBBBBBDEEEKK.KKKKKKKK..............KDDDDEEEKK.KDBBBBDEEEK.................KBBBDEEEEKK..................KKEEEDDBBDDDEEEEEEEEKKK.....................',
  '..................KBBBDEEEK.............KKDEEEEEK..KKDDDDDEEEK.................KKBBBDEEEEK........................KKDEEEEKK..KKDBBBDEEKK.................KKDDEEEEEK....................KKKEEDDDDEEEEEEEEKKK.......................',
  '..................KBBBDEEKK..............KKKEEKKK...KKDDDEEEKK..................KBBBDEEEKK.........................KKEEEKK....KBBBBDEEK...................KDEEEEKKK......................KKEEEEEEEEEEKKKK.........................',
  '..................KKDDEEEK.................KKKK......KKEEEEEK...................KBCBDEEKK...........................KKKKK.....KKBBDEEEK...................KKKKKKK.........................KKKEEEEEKKKK............................',
  '...................KDEEEKK............................KKKKKKK...................KCCBDEEK.......................................KDDEEEKK.....................................................KKKKKKK...............................',
  '...................KKKKKK.......................................................KBBDEEEK.......................................KKEEEEK............................................................................................',
  '.........KKKKKKKK.................................KKKKK............KKKKK........KKDEEEKK......KKKKK.............................KKKKKK...................................................KKKKKKKKKKKKKKKKKK..........KKKKK........',
  '........KKWLLLLCKK.........KKKKKKKKKKKKKK........KKWLCKK..........KKWLCKK.KKKKKKKKKEEKKKKKKK.KKWLCKK..........KKKKKK..KKKKKKKKKKKKKKKKKKKK..KKKKKK..........KKKKKK.KKKKKKKKKKKKKKKK......KWOLLLLLLLLLLLLLCKK.....KKKKKLLLKKKK.....',
  '........KLWOLLCCBKK.......KKWLLLLOOLLCCCKKK......KLWLBBK..........KLWLBDKKKWOLLLLLLLLLLLLCCKKKLWLCBKK.........KOWCBK.KKWLLLLLLLLLLLLLLLLCKK.KOOCBK.........KKWLBBKKKWOLLLLLOOLLCCCKK....KKLOLCCLLLLLLLLLCBDK...KKKWOOLLLLCCCKK....',
  '........KLLCCCCBDDK.......KLOLCCLLLCCCCCCCKKK....KCCCBBKK........KKLLCDEKKLLLCCCLLLLLLLLCCBDKKCLCCBBKK........KLLBDKKKLOLLLLLLLCCCCCLLLCBDK.KLLBDK.........KLLCBDKKLOOCCLLLLLCCCCCCKKK..KCCCCCCCCCCCCCCCBDEK..KKWWWOLCCCCCCCBKK...',
  '.......KKLCCBBBBDDK.......KCCCCCCCCBCCCCCCCBKK...KBBBBBDK........KLLCBEEKKCCCCBBBBBBBBBBBBDEKKCCCBBBBKK.......KCCBDDKKCCBBBBBBCCCBBBBBBBDEKKKCCBDK.........KCCCDDKKCCCCCCCCCCBCCCCCBBKK.KCCCBBDDDDDDDDDDEEEK..KOWOLCCBBBBBBBDDK...',
  '.......KLLCBBBBBBDKK......KCCCBDDDDDDBBBCCCBBKK..KKBBBBDKK......KKLLBDEEKKCCCBDDEEEEEEEEEEEEKKCCCBBBBBKK......KCCBDEKKBDEEEEDDBBBDDEEEEEEEKKCCCBDKK........KCCBDEKKCCCBDDDDDDDBBBCCBBBK.KCCCBDEEEEEEEEEEEEKK.KKLOCCBDDDDDDDDEEK...',
  '......KKLCBDDDBBBDDK......KCCBDEEEEEEEDDBBCBBBKK..KBBBBBDKK.....KLLCBEEKKKCCCBEEEEEEEEEEEEEKKKCCCBBBBBBKK....KKCCBDEKKKEEEEEEDBBBDEEEEEEEKKKCCCBDDK........KCCBDEKKCCCBDEEEEEEDDBBBBBDKKKKCCBDEKKKKKKKKKKKK..KLLCCBDEEEEEEEEEEK...',
  '......KLLCBEEEDBBBDKK.....KCCBDEEKEEEEEDDBBBBBBK..KKBBBBBDK....KKLLBDEEK.KCCCBEEKKKKKKKKKKKK.KCCCBBBBBBBKK...KCCCBDEK.KKKKKKKBCBBEEKKKKKKK.KCCCBDEK........KCCBDEKKCCCBEEKKKEEEDDBBBBDDK.KCCBDEK.............KCCCBBDEEKKKEEEEKK...',
  '.....KKLLCDEEKBBBBBDK.....KCCBDEKKKKKKKDDBBBBBBKK..KBBBBBDKK...KLLCBEEKK.KCCCBDEK............KCCCBBBBBCBBKK..KCCCBDEK.......KCCCBDEK.......KCCCBDEK........KCCBDDKKCCCBEEK.KKKKKBBBBBDDKKKCCBDDKK............KCCCBBBDKKKKKKKKK....',
  '.....KLLCBDEKKBBBBBDKK....KCCBDEK.....KKDBBBBBDDK..KBBBBBBDK..KKLCBDEEK..KCCCBDDKK...........KCCCBBBBBBBBBKK.KCCCBDEK.......KCCCBDEK.......KCCCBDEK........KCCBDDKKCCCBDEK.....KCCCBBDEKKCCCBBBCKKKKKKKKK....KCCBBBBBCCLCKKKK.....',
  '....KKLLCDEEKKKBBBBBDK....KCCBDEK......KKBBBBBDDK..KKBBBBBDKKKKLLCBEEKK..KCCCBBBCKKKKKKKKK...KCCCBDDDDBBBBBKKKCCCBDEK.......KCCCBDDK.......KCCCBDDK........KCCBDDKKCCCBDDK.KKKKKLCCBBDEKKCCCCBCCLLLLLLCBKK...KBBBBBBCCCCCCCCKKK...',
  '....KLLCBDEEK.KBBCBBDKK...KCCBDEK.......KBBCBBBDKK..KBBBBBBBKKLLCBDEEK...KCCCBBCLLLLLLCCBK...KCCCBEEEDBBBBBBKKLCCBDEK.......KCCCBDEK......KKLCCBDDKK......KKCCBBDDKCCCBBBKKKLLOWOCCBDEEKKCCCCBCCCCCCCCBDDK...KBBBBBBCCCCCCCCCCKK..',
  '...KKLLCBDEKK.KCCCBBBDK...KCCBDDKK......KKCCCBBDDK..KKBBBBBBKKOLCBEEKK...KCCCBBCCCCCCCCBDK...KCCBDEEKDDBBBBBCOOLCBDEK.......KCCCBDEK......KCCCCBBDDK......KLCCBBDDKCCCBBCCLOOLLLCCBBDEEKKCCCBBBDDDDDDDDEEK...KKDDBBBBBBCCCCCCBBKK.',
  '...KLLCCBDDKKKKLCCCBBDKK..KCCBBDDK......KKCCCBDDEK...KBBBBBCCOOCBDEEK....KCCCBBDDDDDDDDEEK...KCCBBDEKKDDBBBCCLOCCBDDK.......KCCCBDEK......KCCCCBBDDK......KLCCBBDDLCCCBBCCCLCCCCCBBDEEKKKCCCBDDEEEEEEEEEKK....KKDDDDBBBBBBBCCBBBK.',
  '..KKLLCBBBBCLLOWLCBBBBDK..KCCBBDEK......KLLCCBDEEK...KKBBBCCCLCCBDEEK....KCCCBDEEEEEEEEEEK...KCCBBDEKKKDDBBCCCCCBBDEK.......KCCCBDEK......KCCCBBBDDKK....KKLCCBBDDCCCCBBBCCCCCCBBBDEEEK.KCCCBDEEEKKKKKKKK......KKDEEDDDDBBBBBBBDKK',
  '..KLLCCBDDBCCCCCBBBBBBDKK.KCCBBDEK.....KKLLCBBDEKK....KBBBBCCCCBDEEKK....KCCBBDEEKKKKKKKKK...KCCCBDEK.KKDBBBCCCBBBDEK.......KCCCBDEK......KKBCBBBBBBKK..KKOLCCBDDEKCCCBBBBBBBBBBBBDEEKK.KCCCBDEKKK..............KKKDEEEEDBBBBBBDDK',
  '.KKLLCBDEEEEEEEEEDBBBBBDK.KCCBBDDK..KKKKOOCCBDDEK.....KKBBBBBBBBDEEK.....KCCBBDEKK...........KCCBBDEK..KKDBBBBBBBBDEK.......KCCCBDEK.......KBBBBBBBBCKKKKWWLCBBDEEKCCBBBDEEDDBBBBBDDDK..KCCCBBDBKKKKKKKKKKK...KKKKKKKKDDBBCBBBBDDK',
  '.KLLCCBDEEEEEEEEEDBBBBBDKKKCCBBDBKKKKOOWOCCBBDEEK......KBBBBBBBDEEKK.....KCCCBBBKKKKKKKKKKKK.KCCBBDEK...KDDBBBBBBBDDK.......KCCCBDEK.......KBBBBBBCCCLLLWWLCCBDDEEKCCCBDEEEEDDBBBBBBBKK.KCCCBBBCCLLLLLLLLCKK..KWWLLCCLKWLCCBBBBDEK',
  'KKLLCBDEEKKKKKKKKKBBBBBBDKCCCCBBCCLLLOOLCCBBDEEEK......KBBBBBBBDEEK.....KKCCCBBBCLLLLLLLLCCKKKCCBBDEK...KKDDBBBBBBDDKK......KCCCBDDK.......KKBBBBBBCCCCLLCCCBBDEEKKCCCBDEEKKEDDBBBBBBBKKKCCCBBCCLLLLLLLLLCBKKKKLOLCCCLLOOCCBBBDEEK',
  'KLLCCBDEEK.......KBBCBBBDKLCCCBCCCLLLCCCCBBDDEEKK......KKBCCBBBDEKK.....KCCCCBBCCLLLLLLLLCCBKCCCBBDDK....KKDDBBBBBBDDK......KCCCBDDK........KDBBBBBBCCCCCCBBBDEEEKKCCCBDEKKKKKDDBBBBCBBKKCCCBBCCCCCCCCCCCCBDKKCCCCCCCCCCCCCBBBDEEK',
  'KCCCBBDEKK.......KBBCBBBDCCCCBBBCCCCCCCBBBDDEEKK........KBBBBBDEEK......KCCCCBBCCCCCCCCCCCBDBCCCBBDEK.....KKDBBBBBBDEK......KCCCBDDKK.......KKDDBBBBBBBBBBBBDEEEKKKCCCBDDK...KKDDBBBBBBBCCCBBBBBBBBCCCBBBBDEKKBBBBBBCCCCCBBBBDEEKK',
  'KCCBBDEEK........KKBBBBDEDCCCBBBBBBBBBBBBDEEEEK.........KBBBBBDEEK......KCCCBBBBBBBBBBBBBBDDDBBBBDDEK......KKBBBBBDEEK......KCCBBDEEK........KKDDDBBBBBBBBDDEEEKK.KCCBBDEK....KKDDBBBBDDBBBBBBDDDBBBBBBBDDEEKKKBBBBBBBBBBBBBDEEEK.',
  'KBBBBDEEK.........KBBBDEEKBBBBBBBBBBBBBDDEEEKKK.........KKBBBDEEEK......KBBBBBBBBBBBDDDDDDEEEKBBBDEEK.......KDDDDDEEEK......KBBBBDEKK.........KKDDDDBBBBDDEEEEKK..KBBBBDEK.....KKDDBDDEEKDDDDEEEEDDBBDDEEEEEK.KDDDBBBBBBBBDDEEEKK.',
  'KKDBBEEKK.........KBBDEEEKDDDDDEEDDBBBDEEEEKK............KBBBDEEKK......KKDDDEDDBBDDEEEEEEEEKKBBBEEKK.......KKDEEEEEKK......KBBBDEEK...........KKEEDDBBDEEEEKKK...KBBBDEEK......KKDDEEEEKKEEEEEEEEDBDEEEEEEKK.KKDDDDBBBDDEEEEEKK..',
  '.KDBDEEK..........KBDEEEKKKDEEEEEEDDBDEEEKKK.............KKBBEEKK........KKEEEEEDDDEEEEEEEEKKKKBBEEK.........KKKEEEKK.......KBBBDEEK............KKKDDBDEEEKKK.....KBBBDEEK.......KKEEEEKKKKKKKKKKKDDDEEKKKKK...KKKEDDBDEEEEEKKK...',
  '.KKBBEKK..........KKEEEKK.KKKKKKKKDDBDEEKK................KDDEEK..........KKKKKKDDEEKKKKKKKK..KBDEKK...........KKKKK........KKBBEEKK..............KKKDDEEKK.......KKBBDEKK........KKKKKK.........KKDEEKK.........KKDDBDEEEKKK.....',
  '..KKCDK............KKKKK.........KKBBDEKK.................KKEEKK...............KKBEKK.........KKEEK..........................KBBEEK.................KDEEKK.........KKBDEK.........................KKEKK...........KKBBDEKKK.......',
  '..KCCDK...........................KKDEEK...................KKKK................KKCDKK..........KKKK..........................KKCEKK.................KKKKK...........KCDKK..........................KKK.............KKCDEK.........',
  '..KBDEK............................KEEKK.......................................KCCDDK.........................................KCDK..................................KCBDK...........................................KCDEK.........',
  '..KKEEK............................KKKK........................................KBDEKK........................................KKCDKK.................................KCDDK...........................................KDEEK.........',
  '...KKKK........................................................................KKEEK.........................................KCCDEK.................................KDEEK...........................................KKEKK.........',
  '................................................................................KKKK.........................................KBDEEK.................................KDEKK............................................KKK..........',
  '.............................................................................................................................KKEEKK.................................KKKK..........................................................',
  '..............................................................................................................................KKKK................................................................................................',
];
export const TAILLE_LOGO = { l: 226, h: 81 } as const;

export const logo = (): Calque => depuisTexte(LOGO, PALETTE_LOGO);

/** Le même, deux tons plus clair : c'est ce que le reflet découvre en passant. Le contour ne brille pas. */
export function logoEclaire(): Calque {
  const tons = Object.values(PALETTE_LOGO);
  const suite = new Map(tons.map((ton, i) => [couleur(ton), i < 2 ? 0 : couleur(tons[Math.min(tons.length - 1, i + 2)]!)]));
  const c = logo();
  c.pixels.forEach((p, i) => p !== 0 && (c.pixels[i] = suite.get(p)!));
  return c;
}
