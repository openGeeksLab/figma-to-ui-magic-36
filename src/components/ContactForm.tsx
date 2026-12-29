import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { validEmail, validPhone } from '../../supabase/functions/_shared/contactValidation';
interface FormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}
interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}
interface ProductSelection {
  product: string;
  surface: string;
  dimension: string;
  color: string;
}

const ContactForm = ({ selection }: { selection?: ProductSelection }) => {
  const productPage = Boolean(selection);
  const { t } = useTranslation();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = t('nameRequired');
    }
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = t('emailRequired');
    } else if (!validEmail(formData.email)) {
      newErrors.email = t('validEmailRequired');
    }
    
    // Phone validation
    if (!formData.phone.trim()) {
      newErrors.phone = t('phoneRequired');
    } else if (!validPhone(formData.phone)) {
      newErrors.phone = t('validPhoneRequired');
    }

    // Message validation
    if (!formData.message.trim()) {
      newErrors.message = t('messageRequired');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Format phone number as user types
    let formattedValue = value;
    if (name === 'phone') {
      // Remove all non-digit characters
      const digits = value.replace(/\D/g, '');
      
      // Format as phone number with spaces/dashes
      if (digits.length <= 3) {
        formattedValue = digits;
      } else if (digits.length <= 6) {
        formattedValue = `${digits.slice(0, 3)}-${digits.slice(3)}`;
      } else if (digits.length <= 10) {
        formattedValue = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
      } else {
        // For international numbers, just add spaces
        formattedValue = digits.slice(0, 15); // Limit to 15 digits
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: formattedValue
    }));

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSubmitting || !validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // productDetails is reserved for calculator requests with numeric measurements.
      const message = selection
        ? [
            `Produkt: ${selection.product}`,
            `Ytbehandling: ${selection.surface}`,
            `Dimensioner: ${selection.dimension || '–'}`,
            `Tonfärg: ${selection.color}`,
            '',
            formData.message.trim(),
          ].join('\n')
        : formData.message;
      const response = await fetch('https://gcfxfjazoyzxtevangwh.supabase.co/functions/v1/send-contact-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          
        },
        body: JSON.stringify({ ...formData, message, name: formData.name.trim(), email: formData.email.trim() }),
      });

      const text = await response.text();

//alert(`Status:, ${response.status}`);
//alert(`Response:, ${text}`);

const result = text ? JSON.parse(text) : {};
      if (!response.ok) {
        throw new Error(result.error || 'Failed to send email');
      }
      
      setIsSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: ''
      });
    } catch (error) {
      alert(`Error sending message: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  if (isSubmitted) {
    return <section className={productPage ? "flex justify-center px-4 py-16" : "flex h-[1053px] justify-center items-start w-full px-8 py-24 rounded-[28px] max-md:h-auto max-md:px-5 max-md:py-[60px] max-sm:px-4 max-sm:py-10"} id="contact">
        <div className="flex w-[1102px] flex-col justify-center items-center gap-8 max-md:w-full">
          <div className="w-[477px] text-[#454545] text-center text-[42px] font-bold max-md:w-full max-md:text-[32px] max-sm:text-2xl">
            <div className="text-[#454545]">{t('thankYouMessage')}</div>
            <div className="text-[#DCB481]">{t('messageHighlight')}</div>
          </div>
          <p className="text-[#454545] text-center text-lg font-normal leading-[26.28px] w-full max-sm:text-base">
            {t('thankYouDescription')}
          </p>
          <button onClick={() => setIsSubmitted(false)} className="flex h-11 justify-center items-center gap-2.5 bg-[#DCB481] px-6 py-4 rounded-[28px] text-[#454545] text-base font-normal hover:bg-[#c9a373] transition-colors">
            {t('sendAnotherMessage')}
          </button>
        </div>
      </section>;
  }
  return <section id="contact" className={productPage
          ? "mx-auto w-full max-w-[1166px] px-4 pb-12 pt-6 md:px-8 md:pb-[70px]"
          : "flex h-[1053px] justify-center items-start w-full px-8 rounded-[28px] max-md:h-auto max-md:px-5 max-sm:px-4 pt-[95px]"}>
      <div className={productPage
          ? "w-full"
          : "flex w-[1102px] flex-col justify-center items-center gap-8 max-md:w-full"}>
        {!productPage && (
        <header className="w-[477px] text-[#454545] text-center text-[42px] font-bold max-md:w-full max-md:text-[32px] max-sm:text-2xl">
          <h2>
            <span className="text-[#454545]">{t('experienceExcellence')} </span>
            <span className="text-[#DCB481]">{t('excellenceHighlight')}</span>
          </h2>
        </header>
        )}
        
        <div className="flex flex-col items-start gap-[5px] w-full">
          <p className={productPage
          ? "w-full text-center text-lg leading-[26.28px] text-[#454545] max-sm:text-base"
          : "text-[#454545] text-center text-lg font-normal leading-[26.28px] w-full max-sm:text-base my-[57px] py-0"}>
            {t('contactFormDescription')}
          </p>
          
          <div className={productPage
          ? "relative mt-6 w-full rounded-[28px] bg-[#E5E4E0] p-5 sm:p-8 lg:mt-[113px] lg:min-h-[577px] lg:p-0 lg:py-[50px]"
          : "flex justify-end items-start gap-6 w-full relative bg-[#E5E4E0] p-12 max-xl:p-8 rounded-[28px] max-lg:justify-center max-lg:p-8 max-md:p-6 max-sm:p-4 mx-0 mt-[56px] max-xl:px-0 px-[78px] py-0"}>
            <form noValidate onSubmit={handleSubmit} className={productPage
          ? "flex w-full flex-col items-start gap-6 lg:ml-[11.43%] lg:w-[42.56%]"
          : "flex w-[544px] max-xl:w-full max-xl:max-w-lg flex-col items-start gap-6 max-lg:w-full max-lg:max-w-md max-lg:mx-auto mx-[48px] max-xl:mx-0 my-[50px]"}>
              <div className="flex flex-col items-start gap-6 w-full">
                <div className="w-full">
                  <input type="text" name="name" required value={formData.name} onChange={handleInputChange} placeholder={t('namePlaceholder') + ' *'} className={`flex h-[58px] items-center gap-2.5 w-full border bg-white px-8 py-[18px] rounded-[28px] border-solid max-sm:px-5 max-sm:py-4 text-lg font-normal leading-[26.28px] max-sm:text-base focus:outline-none focus:ring-2 focus:ring-[#DCB481] ${errors.name ? 'border-red-500' : 'border-[#E5E4E0]'}`} aria-invalid={errors.name ? 'true' : 'false'} aria-describedby={errors.name ? 'name-error' : undefined} />
                  {errors.name && <p id="name-error" className="text-red-500 text-sm mt-1 px-2" role="alert">
                      {errors.name}
                    </p>}
                </div>
              </div>
              
              <div className="w-full">
                <input type="email" name="email" required value={formData.email} onChange={handleInputChange} placeholder={t('emailPlaceholder') + ' *'} className={`flex h-[58px] items-center gap-2.5 w-full border bg-white px-8 py-[18px] rounded-[28px] border-solid max-sm:px-5 max-sm:py-4 text-lg font-normal leading-[26.28px] max-sm:text-base focus:outline-none focus:ring-2 focus:ring-[#DCB481] ${errors.email ? 'border-red-500' : 'border-[#E5E4E0]'}`} aria-invalid={errors.email ? 'true' : 'false'} aria-describedby={errors.email ? 'email-error' : undefined} />
                {errors.email && <p id="email-error" className="text-red-500 text-sm mt-1 px-2" role="alert">
                    {errors.email}
                  </p>}
              </div>
              
              <div className="w-full">
                <input type="tel" name="phone" required value={formData.phone} onChange={handleInputChange} placeholder={t('phonePlaceholder') + ' *'} className={`flex h-[58px] items-center gap-2.5 w-full border bg-white px-8 py-[18px] rounded-[28px] border-solid max-sm:px-5 max-sm:py-4 text-lg font-normal leading-[26.28px] max-sm:text-base focus:outline-none focus:ring-2 focus:ring-[#DCB481] ${errors.phone ? 'border-red-500' : 'border-[#E5E4E0]'}`} aria-invalid={errors.phone ? 'true' : 'false'} aria-describedby={errors.phone ? 'phone-error' : undefined} />
                {errors.phone && <p id="phone-error" className="text-red-500 text-sm mt-1 px-2" role="alert">
                    {errors.phone}
                  </p>}
              </div>
              
              <div className="w-full">
                <textarea name="message" required value={formData.message} onChange={handleInputChange} placeholder={t('messagePlaceholder') + ' *'} rows={4} className={`flex h-[134px] items-start gap-2.5 w-full border bg-white px-8 py-6 rounded-[28px] border-solid max-sm:px-5 max-sm:py-4 text-lg font-normal leading-[26.28px] max-sm:text-base resize-none focus:outline-none focus:ring-2 focus:ring-[#DCB481] ${errors.message ? 'border-red-500' : 'border-[#E5E4E0]'}`} aria-invalid={errors.message ? 'true' : 'false'} aria-describedby={errors.message ? 'message-error' : undefined} />
                {errors.message && <p id="message-error" className="text-red-500 text-sm mt-1 px-2" role="alert">
                    {errors.message}
                  </p>}
              </div>
              
              <button type="submit" disabled={isSubmitting} className="flex w-[264px] h-[52px] justify-center items-center gap-2.5 bg-[#90837A] px-8 py-[18px] rounded-[28px] max-sm:w-full text-white text-xl font-normal hover:bg-[#7a6f66] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {isSubmitting ? t('sending') : t('send')}
              </button>
            </form>
            
            <div className={productPage
              ? "absolute right-[2.72%] top-[-73px] hidden h-[577px] w-[32.4%] lg:block"
              : "w-[414px] h-[577px] relative top-[-73px] left-12 hidden lg:block"}>
              <div className="relative w-full h-full">
                <img src="https://cdn.builder.io/api/v1/image/assets/TEMP/0bdaedf6a2b4b249871135b39b9604b32a3debd6?width=826" alt="Wood panel installation example" className="w-[413px] h-[577px] absolute object-cover rounded-[28px] left-0 top-[-25px]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>;
};
export default ContactForm;