import { buildTsQuery } from './search.util';

for (const s of ['neon', '  Sơn  Tùng!! ', "'; DROP TABLE x;--", '!!!', 'a b c d e f g h i j']) {
  console.log(JSON.stringify(s), '=>', buildTsQuery(s));
}