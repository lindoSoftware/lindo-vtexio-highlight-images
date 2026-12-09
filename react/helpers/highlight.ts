import { Product } from 'vtex.product-context/react/ProductTypes'

import { FILES_PATH } from '../utils/config'

export type HighlightType = 'offer' | 'teaser' | 'collection'

export type Highlight = {
  type: HighlightType
  // Lo que identifica a la cucarda: el texto entre paréntesis de la promo, o el id de la colección
  key: string
  // Nombre del archivo en /arquivos (sin template): la key, o cluster-<id> para las colecciones
  name: string
}

const getRegexHighlight = (highlightName: string) => {
  const regExp = /\((.*)\)/
  const matches = regExp.exec(highlightName)

  return matches ? matches[1] : ''
}

export const getHighlights = (
  product: Product | undefined,
  types: string[],
  collectionPick: 'first' | 'last' = 'first'
) => {
  if (!product) return []

  const highlights: Highlight[] = []

  types.forEach((type) => {
    switch (type) {
      case 'offer': {
        const offers = product.items?.[0]?.sellers?.[0]?.commertialOffer?.discountHighlights ?? []

        offers.forEach((hl) => {
          const key = getRegexHighlight(hl.name)

          highlights.push({ type, key, name: key })
        })
        break
      }

      case 'teaser': {
        const teasers = product.items?.[0]?.sellers?.[0]?.commertialOffer?.teasers ?? []

        teasers.forEach((hl) => {
          const key = getRegexHighlight(hl.name)

          highlights.push({ type, key, name: key })
        })
        break
      }

      case 'collection': {
        const clusters = product.clusterHighlights ?? []
        const cluster = collectionPick === 'last' ? clusters[clusters.length - 1] : clusters[0]

        if (cluster) {
          highlights.push({ type, key: cluster.id, name: `cluster-${cluster.id}` })
        }

        break
      }

      default:
    }
  })

  return highlights
}

// En el template, la colección es "cluster", como la llama VTEX (m-cluster-179.png en modomarket)
const TEMPLATE_TYPE: Record<HighlightType, string> = {
  offer: 'offer',
  teaser: 'teaser',
  collection: 'cluster',
}

/**
 * URL de la imagen de la cucarda. Sin template, /arquivos/<name>.<ext> de la cuenta. Con template, se
 * reemplazan {type} (offer, teaser o cluster), {name} (texto de la promo o id de la colección) y {ext}.
 */
export const buildHighlightSrc = (
  highlight: Highlight,
  srcTemplate: string | undefined,
  imageExtension: string
) => {
  if (!srcTemplate) return `${FILES_PATH}/${highlight.name}.${imageExtension}`

  return srcTemplate
    .replace(/\{type\}/g, TEMPLATE_TYPE[highlight.type])
    .replace(/\{name\}/g, highlight.key)
    .replace(/\{ext\}/g, imageExtension)
}
