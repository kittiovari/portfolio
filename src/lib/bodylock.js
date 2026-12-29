// Számlálós görgetészár az egész oldalnak: több egymásra nyíló ablaknál is csak az utolsó bezárása
// oldja fel, bármilyen sorrendben zárulnak – így nem ragad be a „nem lehet görgetni” állapot.
let locks = 0
export function lockBody() {
  locks += 1
  document.body.style.overflow = 'hidden'
}
export function unlockBody() {
  locks = Math.max(0, locks - 1)
  if (!locks) document.body.style.overflow = ''
}
