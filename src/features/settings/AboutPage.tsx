import { categories, contentManifest } from '../../content/catalog'
import { APP_VERSION, BUILD_DATE } from '../../lib/version'
import { promptInstall, usePwa } from '../../app/pwa'
import { PageHeader, btn } from '../../components/PageHeader'
import { BrandSymbol, Wordmark } from '../../components/Wordmark'
import { DownloadIcon } from '../../components/icons'

const REPO = 'https://github.com/ErdemYy/ufuk'

function detectPlatform(): 'ios' | 'android' | 'other' {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return 'other'
}

export function AboutPage() {
  const { installEvent, standalone } = usePwa()
  const platform = detectPlatform()
  const m = contentManifest
  return (
    <div className="pb-12">
      <PageHeader title="Ufuk Hakkında" fallback="/profil" />
      <div className="mx-[22px] mt-6 space-y-8 md:mx-0 md:max-w-[620px]">
        <div className="flex items-center gap-4">
          <BrandSymbol className="h-[30px] w-auto" />
          <div>
            <Wordmark as="p" className="text-[40px]" />
            <p className="ufuk-serif text-[15px] text-ink-soft italic">Öğren, keşfet, derinleş.</p>
          </div>
        </div>
        <p className="text-[14.5px] text-ink-soft">
          Sürüm {APP_VERSION}
          {BUILD_DATE ? ` · derleme ${BUILD_DATE}` : ''} · İçerik {m.contentHash}
        </p>

        <section aria-labelledby="icerik">
          <h2 id="icerik" className="text-[20px] font-[600]">
            İçerik ve kaynaklar
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-body">
            Kütüphanede {categories.length} kategoride {m.articleCount} makale ve {m.questionCount} test sorusu, {m.sourceCount} kaynakla birlikte yer alıyor.
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-body">
            Makaleler yapay zekâ desteğiyle Türkçe olarak hazırlanmış taslaklardır ve şu an bir insan uzman tarafından incelenmemiştir. Her makalede kaynaklar
            listelenir; kaynakların erişilebilirliği ve konuyla eşleşmesi otomatik olarak denetlenir, ancak bu denetim her cümlenin kaynak tarafından
            desteklendiğini kanıtlamaz. Önemli kararlar için kaynakların kendisine başvur. Hata bildirmek için:{' '}
            <a href={`${REPO}/issues`} target="_blank" rel="noreferrer noopener" className="text-bronze-text underline underline-offset-2">
              GitHub Issues
            </a>
            .
          </p>
          <p className="mt-2 text-[13px] text-ink-muted">
            Editoryal durum: {m.editorialStatus['ai-draft'] ?? 0} yapay zekâ taslağı · {m.editorialStatus['human-reviewed'] ?? 0} insan incelemeli
          </p>
        </section>

        <section aria-labelledby="gizlilik">
          <h2 id="gizlilik" className="text-[20px] font-[600]">
            Gizlilik
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-ink-body">
            <li>Hesap, e-posta veya parola yok.</li>
            <li>Profilin, notların ve geçmişin yalnızca bu cihazda saklanır; sunucuya gönderilmez.</li>
            <li>Analitik, reklam veya izleme kodu yok. Kaynak bağlantılarını açtığında yalnızca o siteye gidersin.</li>
            <li>Verilerini istediğin an yedekleyebilir veya silebilirsin (Profil › Verilerim).</li>
          </ul>
        </section>

        <section aria-labelledby="kurulum">
          <h2 id="kurulum" className="text-[20px] font-[600]">
            Ana ekrana ekle
          </h2>
          {standalone ? (
            <p className="mt-2 text-[15px] text-ink-body">Ufuk bu cihazda uygulama olarak çalışıyor.</p>
          ) : (
            <>
              {installEvent && (
                <button type="button" onClick={() => void promptInstall()} className={`${btn.primary} mt-3`}>
                  <DownloadIcon size={18} /> Ufuk’u yükle
                </button>
              )}
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-body">
                <details open={platform === 'ios'} className="rounded-[14px] border border-line-soft bg-surface px-4 py-3">
                  <summary className="cursor-pointer font-medium">iPhone ve iPad (Safari)</summary>
                  <ol className="mt-2 list-decimal space-y-1 pl-5">
                    <li>Ufuk’u Safari’de aç.</li>
                    <li>Paylaş düğmesine dokun (yukarı oklu kare).</li>
                    <li>“Ana Ekrana Ekle”yi seç ve “Ekle”ye dokun.</li>
                  </ol>
                </details>
                <details open={platform === 'android'} className="rounded-[14px] border border-line-soft bg-surface px-4 py-3">
                  <summary className="cursor-pointer font-medium">Android (Chrome)</summary>
                  <ol className="mt-2 list-decimal space-y-1 pl-5">
                    <li>Yukarıdaki “Ufuk’u yükle” düğmesi görünüyorsa ona dokun.</li>
                    <li>Görünmüyorsa Chrome menüsünden (⋮) “Uygulamayı yükle” veya “Ana ekrana ekle”yi seç.</li>
                  </ol>
                </details>
                <details open={platform === 'other'} className="rounded-[14px] border border-line-soft bg-surface px-4 py-3">
                  <summary className="cursor-pointer font-medium">Bilgisayar (Chrome, Edge)</summary>
                  <p className="mt-2">Adres çubuğundaki yükle simgesine veya tarayıcı menüsündeki “Uygulamayı yükle” seçeneğine tıkla.</p>
                </details>
              </div>
            </>
          )}
        </section>

        <section aria-labelledby="lisans">
          <h2 id="lisans" className="text-[20px] font-[600]">
            Lisans ve künyeler
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-body">
            Ufuk açık kaynaklıdır (MIT lisansı). Görsellerin lisansları ve yazarları her makalenin sonunda ve depodaki ASSET_LICENSES.md dosyasında yer alır. Yazı
            tipleri: Source Serif 4 ve Inter (SIL Open Font License).
          </p>
          <a href={REPO} target="_blank" rel="noreferrer noopener" className="mt-2 inline-block text-[15px] text-bronze-text underline underline-offset-2">
            Kaynak kodu: github.com/ErdemYy/ufuk
          </a>
        </section>
      </div>
    </div>
  )
}
