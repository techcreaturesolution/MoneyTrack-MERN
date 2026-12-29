import { useEffect, useRef } from 'react';
import { ExternalLink, Megaphone } from 'lucide-react';

const ACCENT_STYLES = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
};

function GoogleAdSenseUnit({ client, slot }) {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!client || !slot) return;
    const scriptId = 'google-adsense-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        client
      )}`;
      document.head.appendChild(script);
    }

    if (!pushedRef.current) {
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // AdSense push can throw when ad blockers are active
      }
    }
  }, [client, slot]);

  return (
    <div className="rounded-2xl bg-white border border-[#e5e2d9] p-3 shadow-xs overflow-hidden">
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
        Advertisement
      </div>
      <ins
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}

export default function SponsoredAdSlot({ ads = [], placement = 'banner' }) {
  const adsenseClient = (import.meta.env.VITE_ADSENSE_CLIENT || '').trim();
  const adsenseSlot =
    placement === 'banner'
      ? (import.meta.env.VITE_ADSENSE_SLOT_BANNER || '').trim()
      : (import.meta.env.VITE_ADSENSE_SLOT_FOOTER || '').trim();

  if (adsenseClient && adsenseSlot) {
    return (
      <section className={placement === 'banner' ? 'my-7' : 'mt-8 pt-6 border-t border-[#e5e2d9]'}>
        <GoogleAdSenseUnit client={adsenseClient} slot={adsenseSlot} />
      </section>
    );
  }

  if (placement === 'banner') {
    const bannerAd = ads.find((a) => a.placement === 'banner') || ads[0];
    if (!bannerAd) return null;

    return (
      <section className="my-7">
        <div className="rounded-2xl bg-white border border-[#e5e2d9] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-800 border-amber-200">
              <Megaphone className="w-3 h-3" />
              {bannerAd.badge}
            </div>
            <h3 className="text-base font-extrabold text-[#162032]">{bannerAd.title}</h3>
            <p className="text-xs text-slate-600 max-w-2xl">{bannerAd.description}</p>
          </div>
          <a
            href={bannerAd.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center justify-center gap-1.5 shrink-0 rounded-full bg-[#162032] hover:bg-[#1f2d45] text-white px-5 py-2.5 text-xs font-bold transition"
          >
            {bannerAd.cta}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    );
  }

  const gridAds = ads.filter((a) => a.placement === 'grid');
  if (gridAds.length === 0) return null;

  return (
    <section className="mt-8 pt-6 border-t border-[#e5e2d9]">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-lg font-extrabold text-[#162032] flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-amber-600" />
          Suggested Finance &amp; Saving Websites
        </h2>
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Sponsored Ads
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {gridAds.map((ad) => (
          <a
            key={ad.id}
            href={ad.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="group bg-white rounded-2xl border border-[#e5e2d9] hover:border-amber-400 p-4 flex flex-col justify-between gap-3 transition shadow-xs hover:shadow-md"
          >
            <div>
              <span
                className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mb-2 ${
                  ACCENT_STYLES[ad.accent] || ACCENT_STYLES.amber
                }`}
              >
                {ad.badge}
              </span>
              <h3 className="text-sm font-extrabold text-[#162032] group-hover:text-amber-700 transition">
                {ad.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{ad.description}</p>
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-[#162032] pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-400 font-medium">{ad.domain}</span>
              <span className="inline-flex items-center gap-1 text-amber-700">
                {ad.cta}
                <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
