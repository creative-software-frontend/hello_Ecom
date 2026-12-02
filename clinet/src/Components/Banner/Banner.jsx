import React, { useEffect, useState } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { fetchBanners } from '../../services/api';
import { handleImageError, resolveImageUrl } from '../../data/catalog';

const Banner = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBanners()
      .then(list => {
        if (active) setBanners(Array.isArray(list) ? list : []);
      })
      .catch(err => {
        console.error('Error fetching banners:', err);
        if (active) setBanners([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto mt-5">
        <div className="w-full h-[400px] bg-gray-100 animate-pulse rounded-2xl" />
      </div>
    );
  }

  if (banners.length === 0) return null;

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
        {banners.map((banner, i) => (
          <div key={banner.id ?? i}>
            <img
              src={resolveImageUrl(banner.photo || banner.image, 'banner')}
              alt={banner.title || `Banner ${i + 1}`}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="w-full h-[400px] object-cover rounded-2xl"
            />
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default Banner;
