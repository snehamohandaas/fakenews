/** State and submission handling for the "Connect Us" form. */

import { useCallback, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import { connectUsAPI } from '../services/allAPI';

/** The product that is always selected and cannot be deselected. */
export const PINNED_PRODUCT = 'Fake News';

const emptyForm = () => ({
  first_name: '',
  last_name: '',
  company: '',
  email: '',
  message: '',
  project: [PINNED_PRODUCT],
  recaptcha_token: '',
});

/**
 * Manage contact-form fields, reCAPTCHA state and submission.
 *
 * @param {() => void} [onSuccess] Invoked after a successful submission.
 */
export default function useContactForm(onSuccess) {
  const [formData, setFormData] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const recaptchaRef = useRef(null);

  const handleFieldChange = useCallback((event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }, []);

  const handleProductToggle = useCallback((product, isChecked) => {
    if (product === PINNED_PRODUCT) {
      return;
    }

    setFormData((previous) => ({
      ...previous,
      project: isChecked
        ? [...previous.project, product]
        : previous.project.filter((name) => name !== product),
    }));
  }, []);

  const handleRecaptchaChange = useCallback((token) => {
    setFormData((previous) => ({ ...previous, recaptcha_token: token ?? '' }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(emptyForm());
    recaptchaRef.current?.reset();
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      // The original code warned about a missing token but carried on and
      // submitted anyway; the guard must stop submission.
      if (!formData.recaptcha_token) {
        toast.warning('Please complete the captcha verification.');
        return;
      }

      setIsSubmitting(true);
      try {
        const response = await connectUsAPI(formData);

        if (response.ok) {
          toast.success(response.data?.message ?? 'Form submitted successfully.');
          resetForm();
          onSuccess?.();
        } else {
          // Keep the user's input so they can correct and resubmit; only the
          // single-use captcha token is cleared.
          toast.error(response.error ?? 'Could not submit the form.');
          recaptchaRef.current?.reset();
          setFormData((previous) => ({ ...previous, recaptcha_token: '' }));
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, onSuccess, resetForm],
  );

  return {
    formData,
    isSubmitting,
    recaptchaRef,
    handleFieldChange,
    handleProductToggle,
    handleRecaptchaChange,
    handleSubmit,
  };
}
