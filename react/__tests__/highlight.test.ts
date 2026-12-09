import { buildHighlightSrc, getHighlights } from '../helpers/highlight'

const product = (clusterIds: string[], offers: string[] = [], teasers: string[] = []) =>
  ({
    clusterHighlights: clusterIds.map((id) => ({ id, name: `col-${id}` })),
    items: [
      {
        sellers: [
          {
            commertialOffer: {
              discountHighlights: offers.map((name) => ({ name })),
              teasers: teasers.map((name) => ({ name })),
            },
          },
        ],
      },
    ],
  } as any)

describe('getHighlights', () => {
  it('takes the first collection by default', () => {
    expect(getHighlights(product(['179', '487']), ['collection'])).toEqual([
      { type: 'collection', key: '179', name: 'cluster-179' },
    ])
  })

  it('takes the last collection when asked', () => {
    expect(getHighlights(product(['179', '487']), ['collection'], 'last')).toEqual([
      { type: 'collection', key: '487', name: 'cluster-487' },
    ])
  })

  it('reads the name between parentheses of offers and teasers', () => {
    expect(
      getHighlights(product([], ['Promo (25descuento)'], ['2x1 (2x1)']), ['offer', 'teaser'])
    ).toEqual([
      { type: 'offer', key: '25descuento', name: '25descuento' },
      { type: 'teaser', key: '2x1', name: '2x1' },
    ])
  })
})

describe('buildHighlightSrc', () => {
  const cluster = { type: 'collection', key: '179', name: 'cluster-179' } as const
  const offer = { type: 'offer', key: '25descuento', name: '25descuento' } as const

  it('keeps the /arquivos path without a template', () => {
    expect(buildHighlightSrc(cluster, undefined, 'png')).toBe('/arquivos/cluster-179.png')
    expect(buildHighlightSrc(offer, undefined, 'jpeg')).toBe('/arquivos/25descuento.jpeg')
  })

  it('fills {type}, {name} and {ext} in the template, with collection as cluster', () => {
    const template = 'https://static.example.com/hl/m-{type}-{name}.{ext}'

    expect(buildHighlightSrc(cluster, template, 'png')).toBe(
      'https://static.example.com/hl/m-cluster-179.png'
    )
    expect(buildHighlightSrc(offer, template, 'png')).toBe(
      'https://static.example.com/hl/m-offer-25descuento.png'
    )
  })
})
