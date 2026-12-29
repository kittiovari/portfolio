// A szavas játékok szóforrása: a könyv szólistája, a B1–B2 kiegészítő szókincs, vagy mindkettő.
// A B1–B2 szavak ugyanúgy leckéhez kötöttek (l), így a unit- és leckeszűrés változatlanul működik.
export const WORD_SRC = [['book', 'Book'], ['b12', 'B1–B2'], ['both', 'Both']]
export const srcWords = (book = [], ext = [], src = 'both') => (src === 'book' ? book : src === 'b12' ? ext : [...book, ...ext])
