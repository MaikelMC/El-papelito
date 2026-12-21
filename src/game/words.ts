/** Lista negra: artículos, preposiciones, pronombres, conjunciones y palabras vacías. */
const BLACKLIST = [
  // artículos
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'lo', 'al', 'del',
  // preposiciones
  'de', 'a', 'en', 'con', 'por', 'para', 'sin', 'sobre', 'bajo', 'entre',
  'hacia', 'hasta', 'desde', 'contra', 'según', 'tras', 'durante', 'mediante',
  // pronombres
  'yo', 'tu', 'el', 'ella', 'nosotros', 'nosotras', 'vosotros', 'vosotras',
  'ellos', 'ellas', 'me', 'te', 'se', 'nos', 'os', 'le', 'les', 'mi', 'mis',
  'tus', 'sus', 'nuestro', 'nuestra', 'vuestro', 'vuestra', 'este', 'esta',
  'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'aquel', 'aquella',
  'aquellos', 'aquellas', 'alguien', 'nadie', 'algo', 'nada', 'quien',
  'quienes', 'cual', 'cuales', 'cuanto', 'cuanta', 'cuantos', 'cuantas',
  'otro', 'otra', 'otros', 'otras', 'mismo', 'misma', 'todo', 'toda',
  'todos', 'todas', 'ti', 'si', 'consigo', 'esto', 'eso', 'aquello',
  // conjunciones
  'y', 'e', 'o', 'u', 'ni', 'pero', 'sino', 'que', 'como', 'cuando', 'porque',
  'pues', 'aunque', 'mas', 'más', 'además', 'también', 'tampoco', 'luego',
  // verbos auxiliares y vacías
  'ser', 'estar', 'es', 'son', 'era', 'fue', 'hay', 'ha', 'han', 'he',
  'muy', 'ya', 'no', 'si', 'sí', 'tan', 'tal', 'cada', 'otro',
];

/** Nombres de pila comunes. */
const FIRST_NAMES = [
  'juan', 'jose', 'maria', 'carlos', 'lucia', 'pedro', 'ana', 'luis', 'marta',
  'pablo', 'laura', 'javier', 'sara', 'david', 'elena', 'sergio', 'carmen',
  'diego', 'raquel', 'alvaro', 'irene', 'miguel', 'nuria', 'raul', 'paula',
  'andres', 'cristina', 'jorge', 'silvia', 'alberto', 'beatriz', 'fernando',
  'rocio', 'antonio', 'lorena', 'manuel', 'patricia', 'francisco', 'rosa',
  'alejandro', 'isabel', 'daniel', 'lola', 'adrian', 'clara', 'ivan', 'alba',
  'jesus', 'nerea', 'oscar', 'sofia', 'hugo', 'martin', 'lucas', 'mateo',
  'leo', 'mario', 'ruben', 'victor', 'sandra', 'monica', 'susana', 'tomas',
  'julia', 'elisa', 'garcia', 'gomez', 'lopez', 'martinez', 'sanchez',
];

/** Países y ciudades comunes. */
const PLACES = [
  'espana', 'francia', 'italia', 'portugal', 'alemania', 'grecia', 'mexico',
  'argentina', 'chile', 'colombia', 'peru', 'brasil', 'china', 'japon',
  'india', 'egipto', 'marruecos', 'canada', 'rusia', 'inglaterra', 'irlanda',
  'madrid', 'barcelona', 'sevilla', 'valencia', 'bilbao', 'malaga', 'zaragoza',
  'granada', 'toledo', 'lisboa', 'paris', 'roma', 'londres', 'berlin',
  'nueva', 'york', 'tokio', 'pekin', 'el cairo', 'buenos', 'aires', 'lima',
  'bogota', 'santiago', 'atenas', 'moscu', 'dublin', 'estambul',
];

/** Normaliza: minúsculas y sin tildes. */
export function normalizeWord(word: string): string {
  return word
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ñ/g, 'n');
}

/** Palabras vacías en forma normalizada. */
export const COMMON_WORDS: ReadonlySet<string> = new Set(BLACKLIST.map(normalizeWord));

/** Nombres propios (de pila, países y ciudades) en forma normalizada. */
export const PROPER_NOUNS: ReadonlySet<string> = new Set(
  [...FIRST_NAMES, ...PLACES].map(normalizeWord),
);
