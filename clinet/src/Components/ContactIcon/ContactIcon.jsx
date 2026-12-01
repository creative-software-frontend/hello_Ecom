import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { FaArrowUp } from 'react-icons/fa6';
import { useStore } from '../../Context/StoreContext';

const ContactIcon = () => {
  const { store } = useStore();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className="fixed bottom-5 right-6 sm:right-10 z-50">
      <div className="flex items-center flex-col-reverse gap-4">
        {/* WhatsApp Button */}
        <div>
          <a
            href={store?.contact?.whatsappLink || 'https://wa.me/8801400456785'}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg transition-transform transform hover:scale-110 flex items-center justify-center w-14 h-14"
          >
            <FaWhatsapp size={28} />
          </a>
        </div>

        {/* Scroll to Top Button */}
        <div>
          <button
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="bg-sec-500 hover:bg-sec-hover-500 p-4 rounded-full shadow-lg transition-transform transform hover:scale-110 flex items-center justify-center w-14 h-14"
          >
            <FaArrowUp size={26} color="white" className="animate-bounce" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContactIcon;
