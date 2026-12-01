import React, { useState } from 'react';
import {
  FaPhone,
  FaEnvelope,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaPaperPlane,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useStore } from '../../Context/StoreContext';
import { submitContact } from '../../services/api';

const Contact = () => {
  const { store } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.warning('Please enter your name and message.');
      return;
    }
    try {
      setSubmitting(true);
      const res = await submitContact(form);
      toast.success(res?.message || 'Message sent successfully!');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          'Failed to send message. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-text-2-500 mb-2">
              Contact Us
            </h1>
            <p className="text-text-4-500 text-sm">
              Have a question about an order or product? Reach out to our team.
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <FaMapMarkerAlt className="text-sec-500 text-lg mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-gray-800">Address</p>
                <p className="text-gray-600">{store.contact.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FaPhone className="text-sec-500 text-lg mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-gray-800">Phone</p>
                <a
                  href={`tel:${store.contact.phone}`}
                  className="text-sec-500 hover:underline"
                >
                  {store.contact.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FaWhatsapp className="text-green-500 text-lg mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-gray-800">WhatsApp</p>
                <a
                  href={store.contact.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sec-500 hover:underline"
                >
                  {store.contact.whatsapp}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FaEnvelope className="text-sec-500 text-lg mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-gray-800">Email</p>
                <a
                  href={`mailto:${store.contact.email}`}
                  className="text-sec-500 hover:underline"
                >
                  {store.contact.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-text-2-500 mb-4">
            Send a Message
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Your name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message *
              </label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                rows="4"
                placeholder="How can we help you?"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-green-600"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-sec-500 hover:bg-sec-hover-500 disabled:opacity-60 text-white py-2.5 px-4 rounded-md font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <FaPaperPlane />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
