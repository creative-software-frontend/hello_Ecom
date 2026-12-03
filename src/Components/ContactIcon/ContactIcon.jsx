import React, { useEffect, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { FaArrowUp } from 'react-icons/fa6';
import { fetchContactInfo } from '../../services/api';

const formatWhatsappNumber = raw => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('88')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return digits;
};

const ContactIcon = () => {
  const [whatsappNumber, setWhatsappNumber] = useState('');

  useEffect(() => {
    let active = true;
    fetchContactInfo()
      .then(info => {
        if (!active || !info) return;
        const formatted = formatWhatsappNumber(info.whatsapp || info.call_use);
        if (formatted) setWhatsappNumber(formatted);
      })
      .catch(err => console.error('Error fetching contact info:', err));
    return () => {
      active = false;
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className="fixed bottom-5 right-10 z-50">
      <div className="flex items-center flex-col-reverse gap-6">
        {whatsappNumber && (
          <div>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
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
