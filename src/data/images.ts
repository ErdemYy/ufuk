import type { ResponsiveImage } from '../types/content'

import galaxy720 from '../assets/images/galaxy-720.webp'
import galaxy1280 from '../assets/images/galaxy-1280.webp'
import earth800 from '../assets/images/earth-800.webp'
import earth1600 from '../assets/images/earth-1600.webp'
import blackhole800 from '../assets/images/blackhole-800.webp'
import blackhole1600 from '../assets/images/blackhole-1600.webp'
import blackholeSq from '../assets/images/blackhole-square-480.webp'
import statue800 from '../assets/images/statue-800.webp'
import statue1600 from '../assets/images/statue-1600.webp'
import statueSq from '../assets/images/statue-square-480.webp'
import robot800 from '../assets/images/robot-800.webp'
import robot1600 from '../assets/images/robot-1600.webp'
import robotSq from '../assets/images/robot-square-480.webp'
import parthenon800 from '../assets/images/parthenon-800.webp'
import parthenon1600 from '../assets/images/parthenon-1600.webp'
import parthenonSq from '../assets/images/parthenon-square-480.webp'

/** Lisans kayıtları: docs/ASSET_LICENSES.md */
export const images = {
  galaxy: {
    src: galaxy720,
    srcSet: `${galaxy720} 720w, ${galaxy1280} 1280w`,
    alt: 'Hubble Uzay Teleskobu ile görüntülenen M81 sarmal galaksisi; parlak çekirdeğin çevresinde mavi kollar',
    focus: '58% 45%',
    creditId: 'galaxy-m81',
  },
  earth: {
    src: earth800,
    srcSet: `${earth800} 800w, ${earth1600} 1600w`,
    alt: 'Uluslararası Uzay İstasyonu’ndan gece tarafı görünen Dünya; ufukta şafak ışığı ve şehir ışıkları',
    focus: '50% 40%',
    creditId: 'earth-iss072e340644',
    glow: { x: '50%', y: '57%' },
  },
  blackhole: {
    src: blackhole800,
    srcSet: `${blackhole800} 800w, ${blackhole1600} 1600w`,
    alt: 'Bir kara deliğin çevresindeki parlak birikim diskinin NASA görselleştirmesi',
    focus: '50% 50%',
    creditId: 'blackhole-svs14146',
  },
  blackholeThumb: {
    src: blackholeSq,
    alt: 'Kara delik ve turuncu birikim diski görselleştirmesi',
    creditId: 'blackhole-svs14146',
  },
  statue: {
    src: statue800,
    srcSet: `${statue800} 800w, ${statue1600} 1600w`,
    alt: 'Pentelikon mermerinden Apollon başı; dalgalı saçlar ve sakin bir yüz ifadesi',
    focus: '50% 40%',
    creditId: 'statue-apollo-kassel',
  },
  statueThumb: {
    src: statueSq,
    alt: 'Mermer Apollon başının yakın çekimi',
    creditId: 'statue-apollo-kassel',
  },
  robot: {
    src: robot800,
    srcSet: `${robot800} 800w, ${robot1600} 1600w`,
    alt: 'İnsansı robot Sophia’nın yakın plan portresi',
    focus: '40% 35%',
    creditId: 'robot-sophia-itu',
  },
  robotThumb: {
    src: robotSq,
    alt: 'İnsansı robot Sophia’nın yüzü',
    creditId: 'robot-sophia-itu',
  },
  parthenon: {
    src: parthenon800,
    srcSet: `${parthenon800} 800w, ${parthenon1600} 1600w`,
    alt: 'Atina Akropolisi’ndeki Parthenon’un Dor sütunları ve mavi gökyüzü',
    focus: '50% 40%',
    creditId: 'parthenon-south',
  },
  parthenonThumb: {
    src: parthenonSq,
    alt: 'Parthenon’un köşe sütunları',
    creditId: 'parthenon-south',
  },
} satisfies Record<string, ResponsiveImage>
