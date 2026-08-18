import ReCAPTCHA from 'react-google-recaptcha';

import useBodyScrollLock from '../../hooks/useBodyScrollLock';
import useContactForm from '../../hooks/useContactForm';
import FloatingLabelInput from './FloatingLabelInput';
import ProductChecklist from './ProductChecklist';

const EMAIL_PATTERN = '[a-zA-Z0-9_\\-\\.]+@[a-zA-Z0-9_\\-\\.]+\\.[a-zA-Z]{2,5}';

/**
 * "Connect Us" enquiry dialog.
 *
 * @param {object} props
 * @param {boolean} props.isOpen Whether the dialog is visible.
 * @param {() => void} props.onClose Dismiss the dialog.
 */
export default function ContactModal({ isOpen, onClose }) {
  const {
    formData,
    isSubmitting,
    recaptchaRef,
    handleFieldChange,
    handleProductToggle,
    handleRecaptchaChange,
    handleSubmit,
  } = useContactForm(onClose);

  useBodyScrollLock(isOpen);

  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div className="bg-white mx-2 md:mx-auto my-3 p-5 rounded-md shadow-lg max-w-5xl relative">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact form"
            className="text-3xl leading-none cursor-pointer text-gray-400 hover:text-black"
          >
            &times;
          </button>
        </div>

        <h2 id="contact-modal-title" className="sr-only">
          Connect with us
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4 mx-auto">
          <div className="flex flex-col md:flex-row gap-3 md:gap-8 w-11/12">
            <FloatingLabelInput
              id="floating_fname"
              name="first_name"
              label="First Name"
              value={formData.first_name}
              onChange={handleFieldChange}
              required
            />
            <FloatingLabelInput
              id="floating_lname"
              name="last_name"
              label="Last Name"
              value={formData.last_name}
              onChange={handleFieldChange}
              required
            />
          </div>

          <div className="flex flex-col md:flex-row gap-3 md:gap-8 w-11/12">
            <FloatingLabelInput
              id="floating_cname"
              name="company"
              label="Company Name"
              value={formData.company}
              onChange={handleFieldChange}
              required
            />
            <FloatingLabelInput
              id="floating_email"
              name="email"
              type="email"
              label="Email"
              value={formData.email}
              onChange={handleFieldChange}
              required
              pattern={EMAIL_PATTERN}
            />
          </div>

          <ProductChecklist selected={formData.project} onToggle={handleProductToggle} />

          {siteKey ? (
            <ReCAPTCHA ref={recaptchaRef} sitekey={siteKey} onChange={handleRecaptchaChange} />
          ) : (
            <p className="text-sm text-red-600">
              Captcha is not configured. Set VITE_RECAPTCHA_SITE_KEY to enable this form.
            </p>
          )}

          <label htmlFor="contact-message" className="sr-only">
            Your message
          </label>
          <textarea
            id="contact-message"
            name="message"
            placeholder="Enter Your Message..."
            required
            value={formData.message}
            onChange={handleFieldChange}
            className="resize-none h-24 overflow-y-auto w-11/12 p-1 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={isSubmitting || !siteKey}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-600/25 transition-all duration-300 p-2 text-lg border-none rounded-md cursor-pointer w-11/12 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}
