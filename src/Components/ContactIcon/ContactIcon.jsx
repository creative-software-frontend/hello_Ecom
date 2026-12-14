import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { FaArrowUp } from 'react-icons/fa6';
import { useSiteConfig } from '../../Context/SiteConfigContext';

const isDialableNumber = raw => /^[+\d][\d\s()-]+$/.test(String(raw || '').trim());

const formatWhatsappNumber = raw => {
  if (!isDialableNumber(raw)) return '';
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('88')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return digits;
};

const ContactIcon = () => {
  const { contact } = useSiteConfig();
  const formattedNumber = formatWhatsappNumber(
    contact.whatsapp || contact.phone
  );
  const whatsappHref =
    contact.whatsappLink ||
    (formattedNumber ? `https://wa.me/${formattedNumber}` : '');

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className="fixed bottom-5 right-10 z-50">
      <div className="flex items-center flex-col-reverse gap-6">
        {whatsappHref && (
          <div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg transition-transform transform hover:scale-110 flex items-center justify-center w-14 h-14"
            >
              <FaWhatsapp size={28} />
            </a>
          </div>
        )}

        <div>
          <button
            onClick={scrollToTop}
            className="bg-sec-500 hover:bg-sec-hover-500 p-4 rounded-full shadow-lg transition-transform transform hover:scale-110 flex items-center justify-center w-14 h-14"
          >
            <FaArrowUp size={30} color="white" className="animate-bounce" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContactIcon;
