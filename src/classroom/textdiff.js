// szavankénti eltérés (LCS) két mondat között: { w, t: '' | 'del' | 'add' }
export function diff(a, b) {
  const x = a.split(/\s+/)
  const y = b.split(/\s+/)
  const L = Array.from({ length: x.length + 1 }, () => Array(y.length + 1).fill(0))
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const out = []
  let i = 0
  let j = 0
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { out.push({ w: y[j], t: '' }); i++; j++ } else if (i < x.length && (j >= y.length || L[i + 1][j] >= L[i][j + 1])) { out.push({ w: x[i], t: 'del' }); i++ } else { out.push({ w: y[j], t: 'add' }); j++ }
  }
  return out
}
