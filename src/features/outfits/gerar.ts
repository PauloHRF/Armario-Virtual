import { CORES_NEUTRAS, ESTILOS, type Categoria, type Estacao, type Ocasiao, type Peca } from '../../shared/types'

export type Look = {
  cima: Peca
  baixo: Peca
  calcado: Peca
  explicacao: string
}

const GRUPOS: { categorias: Categoria[]; nome: string }[] = [
  { categorias: ['camiseta', 'camisa'], nome: 'uma camiseta ou camisa' },
  { categorias: ['calça', 'bermuda'], nome: 'uma calça ou bermuda' },
  { categorias: ['calçado'], nome: 'um calçado' },
]

const grupoDe = (p: Peca) => GRUPOS.findIndex((g) => g.categorias.includes(p.categoria))

const neutra = (p: Peca) => CORES_NEUTRAS.includes(p.cor)

function artigo(categoria: Categoria) {
  return categoria === 'calçado' ? 'do' : 'da'
}

function explicar(partes: Peca[]): string {
  const estilo = partes[0].estilo
  const fortes = partes.filter((p) => !neutra(p))
  if (fortes.length === 0) {
    return `Todas as peças são de cores neutras, que combinam entre si, e o estilo é ${estilo} em tudo.`
  }
  const f = fortes[0]
  return `O destaque é o ${f.cor} ${artigo(f.categoria)} ${f.categoria}; o resto é neutro, então a cor não briga, e o estilo é ${estilo} em tudo.`
}

export type Filtro = { estacao?: Estacao; ocasiao?: Ocasiao }

// Peça sem estações/ocasiões cadastradas serve para qualquer uma (não é excluída).
export const serve = <T extends string>(lista: T[] | undefined, v: T | undefined) => !v || !lista?.length || lista.includes(v)

// Todas as combinações válidas: 1 de cima + 1 de baixo + calçado,
// mesmo estilo, no máximo uma cor forte e, se pedido, para a estação/ocasião escolhida.
export function gerarLooks(todas: Peca[], filtro: Filtro = {}): Look[] {
  const pecas = todas.filter((p) => !p.cuidado && serve(p.estacoes, filtro.estacao) && serve(p.ocasioes, filtro.ocasiao))
  const cimas = pecas.filter((p) => grupoDe(p) === 0)
  const baixos = pecas.filter((p) => grupoDe(p) === 1)
  const calcados = pecas.filter((p) => grupoDe(p) === 2)
  const looks: Look[] = []
  for (const cima of cimas)
    for (const baixo of baixos)
      for (const calcado of calcados) {
        const partes = [cima, baixo, calcado]
        if (!partes.every((p) => p.estilo === cima.estilo)) continue
        if (partes.filter((p) => !neutra(p)).length > 1) continue
        looks.push({ cima, baixo, calcado, explicacao: explicar(partes) })
      }
  return looks
}

// Escolher uma peça neutra por grupo, quando possível, maximiza os grupos
// que cabem no mesmo look com apenas uma peça de cor forte.
export function orientarPrimeiroLook(pecas: Peca[]) {
  const disponiveis = pecas.filter((p) => !p.cuidado)
  const opcoes = ESTILOS.map((estilo) => {
    const doEstilo = disponiveis.filter((p) => p.estilo === estilo)
    let temForte = false
    const faltam = GRUPOS.filter((_, i) => {
      const candidatas = doEstilo.filter((p) => grupoDe(p) === i)
      if (candidatas.some(neutra)) return false
      if (candidatas.length === 0 || temForte) return true
      temForte = true
      return false
    })
    return { estilo, faltam, temForte }
  })
  const { estilo, faltam, temForte } = opcoes.sort((a, b) => a.faltam.length - b.faltam.length)[0]
  if (faltam.length === 0) return { pronto: true, texto: 'Você já tem peças para um look completo.' }
  if (faltam.length === GRUPOS.length) {
    return { pronto: false, texto: 'Junte uma camiseta ou camisa, uma calça ou bermuda e um calçado do mesmo estilo. Use no máximo uma peça de cor forte e escolha peças fora de cuidado.' }
  }
  const falta = faltam[0]
  const cor = temForte ? ' de cor neutra' : ''
  return {
    pronto: false,
    texto: `Para completar um look de estilo ${estilo}, comece com ${falta.nome}${cor}.`,
    categoria: falta.categorias[0],
    estilo,
  }
}

export function idDoLook(l: Look): string {
  return [l.cima.id, l.baixo.id, l.calcado.id].join('+')
}

export function embaralhar<T>(lista: T[]): T[] {
  const r = [...lista]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
