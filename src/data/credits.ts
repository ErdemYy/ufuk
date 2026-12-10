/**
 * Görsel künyeleri — uygulama içinde gösterilen kısa atıf satırları.
 * Ayrıntılı lisans kaydı: docs/ASSET_LICENSES.md
 */
export interface Credit {
  author: string
  license: string
  source: string
  sourceUrl: string
  changes: string
}

export const credits: Record<string, Credit> = {
  'galaxy-m81': {
    author: 'NASA, ESA ve Hubble Heritage Team (STScI/AURA)',
    license: 'Kamu malı (NASA)',
    source: 'Wikimedia Commons — Messier 81 HST.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Messier_81_HST.jpg',
    changes: 'Kırpıldı, yeniden boyutlandırıldı, WebP’ye dönüştürüldü.',
  },
  'earth-iss072e340644': {
    author: 'NASA Johnson Space Center (ISS Expedition 72)',
    license: 'Kamu malı (NASA)',
    source: 'Wikimedia Commons — iss072e340644',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:An_orbital_sunrise_crowns_Earth%27s_horizon_(iss072e340644).jpg',
    changes: 'Üst kısma düz koyu uzay alanı eklendi, kırpıldı, WebP’ye dönüştürüldü; arayüzde dekoratif gün doğumu ışığı CSS ile eklenir.',
  },
  'blackhole-svs14146': {
    author: 'NASA Scientific Visualization Studio',
    license: 'Kamu malı (NASA)',
    source: 'Wikimedia Commons — SVS14146',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Black_Hole_Desktop_%26_Phone_Wallpapers_(SVS14146_-_BH_accretion_disk_viz_desktop).png',
    changes: 'Kare kırpım, yeniden boyutlandırma, WebP’ye dönüştürme.',
  },
  'statue-apollo-kassel': {
    author: 'Gary Todd',
    license: 'CC0 1.0',
    source: 'Wikimedia Commons / Flickr',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Pentelic_Marble_Head_of_Apollo,_Kassel_Type,_Roman_2nd_C._AD_Copy_of_Greek_Bronze_Original,_c._470-460_BC_(28268953276).jpg',
    changes: 'Kırpıldı, hafif sıcak ton ayarı yapıldı, WebP’ye dönüştürüldü.',
  },
  'robot-sophia-itu': {
    author: 'ITU Pictures',
    license: 'CC BY 2.0',
    source: 'Wikimedia Commons / Flickr — Sophia (robot).jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sophia_(robot).jpg',
    changes: 'Kırpıldı, yeniden boyutlandırıldı, WebP’ye dönüştürüldü.',
  },
  'parthenon-south': {
    author: 'Jebulon',
    license: 'CC0 1.0',
    source: 'Wikimedia Commons — Parthenon south edge Acropolis Athens.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Parthenon_south_edge_Acropolis_Athens.jpg',
    changes: 'Kırpıldı, hafif sıcak ton ayarı yapıldı, WebP’ye dönüştürüldü.',
  },
}
