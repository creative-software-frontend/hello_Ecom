import React, { useEffect, useState } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { fetchBanners } from '../../services/api';
import { resolveImageUrl } from '../../data/catalog';
import Banner1 from '../../assets/banner1.png';
import Banner2 from '../../assets/banner2.png';
import Banner3 from '../../assets/banner3.png';
import Banner4 from '../../assets/banner4.png';

const FALLBACK_BANNERS = [Banner2, Banner1, Banner3, Banner4];

const DEFAULT_BANNERS = FALLBACK_BANNERS.map((img, idx) => ({
  id: `fallback-${idx}`,
  photo: img,
  title: `Banner ${idx + 1}`,
  isFallback: true,
}));

const canLoadImage = url =>
  new Promise(resolve => {
    if (!url) {
      resolve(false);
      return;
    }
    const probe = new Image();
    probe.referrerPolicy = 'no-referrer';
    probe.onload = () => resolve(true);
    probe.onerror = () => resolve(false);
    probe.src = url;
  });

const Banner = () => {
  const [banners, setBanners] = useState(DEFAULT_BANNERS);

  useEffect(() => {
    let active = true;
    fetchBanners()
      .then(async list => {
        if (!active || !Array.isArray(list) || list.length === 0) return;

        // Probe remote URLs before swapping so a 403/broken image never flashes on refresh.
        const resolved = await Promise.all(
          list.map(async (banner, idx) => {
            const rawSrc = resolveImageUrl(
              banner.photo || banner.image,
              'banner'
            );
            const ok = await canLoadImage(rawSrc);
            return ok
              ? { ...banner, resolvedPhoto: rawSrc }
              : {
                  ...banner,
                  resolvedPhoto:
                    FALLBACK_BANNERS[idx % FALLBACK_BANNERS.length],
                  isFallback: true,
                };
          })
        );

        if (!active) return;
        const liveBanners = resolved.filter(item => !item.isFallback);
        setBanners(
          liveBanners.length > 1 ? liveBanners : DEFAULT_BANNERS
        );
      })
      .catch(err => {
        console.error('Error fetching banners:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  const hasMultiple = banners.length > 1;
  const settings = {
    dots: hasMultiple,
    infinite: hasMultiple,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: hasMultiple,
    autoplaySpeed: 3000,
    arrows: hasMultiple,
  };

  return (
    <div className="w-full max-w-7xl mx-auto mt-5">
      <Slider {...settings}>
        {banners.map((banner, i) => {
          const fallbackSrc = FALLBACK_BANNERS[i % FALLBACK_BANNERS.length];
          const src = banner.resolvedPhoto || banner.photo || fallbackSrc;

          return (
            <div key={banner.id ?? i}>
              <img
                src={src}
                alt={banner.title || `Banner ${i + 1}`}
                referrerPolicy="no-referrer"
                onError={e => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied) return;
                  img.dataset.fallbackApplied = '1';
                  img.src = fallbackSrc;
                }}
                className="w-full h-[400px] object-cover rounded-2xl"
              />
            </div>
          );
        })}
      </Slider>
    </div>
  );
};

export default Banner;
