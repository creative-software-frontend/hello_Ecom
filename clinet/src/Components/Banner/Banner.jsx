import React, { useEffect, useState } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import Banner1 from '../../assets/banner1.png';
import Banner2 from '../../assets/banner2.png';
import Banner3 from '../../assets/banner3.png';
import Banner4 from '../../assets/banner4.png';
import { getApiBaseUrl } from '../../data/catalog';
import { fetchBanners } from '../../services/api';

const FALLBACK_BANNERS = [
  { id: 'local-2', photo: Banner2, title: 'Fresh Arrivals' },
  { id: 'local-1', photo: Banner1, title: 'Special Offers' },
  { id: 'local-3', photo: Banner3, title: 'Quality Products' },
  { id: 'local-4', photo: Banner4, title: 'Fast Delivery' },
];

const Banner = () => {
  const hasApi = Boolean(getApiBaseUrl());
  const [banners, setBanners] = useState(hasApi ? [] : FALLBACK_BANNERS);
  const [loading, setLoading] = useState(hasApi);

  useEffect(() => {
    if (!hasApi) return;
    let active = true;
    fetchBanners()
      .then(list => {
        if (!active) return;
        const valid = list.filter(item => item?.photo);
        setBanners(valid);
      })
      .catch(err => {
        console.error('Error fetching banners, using fallback:', err);
        if (active) setBanners([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hasApi]);

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto mt-5">
        <div className="w-full h-[300px] sm:h-[400px] bg-gray-200 animate-pulse rounded-2xl" />
      </div>
    );
  }

  const displayBanners = banners.length > 0 ? banners : FALLBACK_BANNERS;
  const hasMultiple = displayBanners.length > 1;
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
        {displayBanners.map((banner, i) => (
          <div key={banner.id || i} className="relative">
            <img
              src={banner.photo}
              alt={banner.title || `Slide ${i + 1}`}
              referrerPolicy="no-referrer"
              onError={e => {
                if (e.currentTarget.dataset.fallback) return;
                e.currentTarget.dataset.fallback = '1';
                e.currentTarget.src =
                  FALLBACK_BANNERS[i % FALLBACK_BANNERS.length].photo;
              }}
              className="w-full h-[300px] sm:h-[400px] object-cover rounded-2xl"
            />
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default Banner;
