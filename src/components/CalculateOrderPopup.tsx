import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { hasText, measurement, validEmail } from '../../supabase/functions/_shared/contactValidation';
import { X } from "lucide-react";

interface CalculateOrderPopupProps {
  children: React.ReactNode;
  productDetails?: {
    productName: string;
    surfaceTreatment: string;
    dimension: string;
    colorName: string;
  };
}

const emptyOrder = { length: '', width: '', square: '', message: '', email: '' };
const fields = [
  { key: 'length', label: 'Längd', unit: 'mm' },
  { key: 'width', label: 'Bredd', unit: 'mm' },
  { key: 'square', label: 'Yta', unit: 'm²' },
  { key: 'message', label: 'Övriga önskemål', unit: '' },
  { key: 'email', label: 'E-post', unit: '' },
] as const;

const CalculateOrderPopup: React.FC<CalculateOrderPopupProps> = ({ children, productDetails }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState(emptyOrder);
  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const errors = {
    length: !measurement(formData.length) && 'Ange en längd större än 0.',
    width: !measurement(formData.width) && 'Ange en bredd större än 0.',
    square: !measurement(formData.square) && 'Ange en yta större än 0.',
    message: !hasText(formData.message) && 'Beskriv kort dina önskemål.',
    email: !validEmail(formData.email) && 'Ange en giltig e-postadress.',
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'email' || name === 'message') return;

    setCalculatedPrice(null);
    if (name === 'length' || name === 'width') {
      const length = measurement(name === 'length' ? value : formData.length);
      const width = measurement(name === 'width' ? value : formData.width);
      const square = (length * width) / 1000000;
      if (Number.isFinite(square) && square > 0) {
        setFormData(prev => ({ ...prev, square: square.toFixed(2) }));

        // Calculate approximate price based on route 
        const isSpecialCladdingRoute = ['/cladding/f-1', '/cladding/f-2', '/cladding/f-3', '/cladding/f-4', '/cladding/f-5', '/cladding/f-6', '/cladding/f-8', '/cladding/f-10', '/cladding/shp-s', '/cladding/shp' ].includes(location.pathname);
        // const isSpecialRoute = ['/cladding/f-9', '/cladding/f-7'].includes(location.pathname);//Deco must be added to the list
        const basePrice = isSpecialCladdingRoute ? 21.5 : 25;
        const kurs = 11.15;
        // setCalculatedPrice(square*basePrice*1.25*1.5*kurs);
        if (
          productDetails?.colorName !== 'Obehandlat trä' &&
          productDetails?.colorName !== 'Natural' &&
          (productDetails?.surfaceTreatment === 'Borstad' || productDetails?.surfaceTreatment === 'Finely sawn')
        ) {
            // Якщо колір "Colors" і обробка "Brushed" або "Finely sawn"
              setCalculatedPrice((basePrice + 2.5) * 1.35 * 1.5 * kurs * square);
              // setCalculatedPrice(1000);
        } 
        else if (
          productDetails?.colorName !== 'Obehandlat trä' &&
          productDetails?.colorName !== 'Natural'
        ) {
            // Якщо тільки колір "Colors"
              setCalculatedPrice(basePrice * 1.35 * 1.5 * kurs * square);
              // setCalculatedPrice(2000);
        } 
        else if (
          productDetails?.surfaceTreatment === 'Borstad' || productDetails?.surfaceTreatment === 'Finely sawn'
        ) {
            // Якщо тільки обробка "Brushed" або "Finely sawn"
              setCalculatedPrice((basePrice + 2.5) * 1.25 * 1.5 * kurs * square);
              // setCalculatedPrice(3000);
        } else {
            // Якщо ні колір, ні обробка не підпадають під умови
              setCalculatedPrice(basePrice * 1.25 * 1.5 * kurs * square);
              
        }
      
      } 
      else {
        // Clear square and price when either field is empty or invalid
        setFormData(prev => ({
          ...prev,
          square: ''
        }));
        setCalculatedPrice(null);
      }
    }
    
    // Handle direct square input
    if (name === 'square') {
      const squareValue = measurement(value);
      if (!isNaN(squareValue)) {
        const isSpecialCladdingRoute = ['/cladding/f-1', '/cladding/f-2', '/cladding/f-3', '/cladding/f-4', '/cladding/f-5', '/cladding/f-6', '/cladding/f-8', '/cladding/f-10', '/cladding/shp-s', '/cladding/shp' ].includes(location.pathname);
        const basePrice = isSpecialCladdingRoute ? 21.5 : 25;
        const kurs = 11.15;
        if (
          productDetails?.colorName !== 'UObehandlat trä' &&
          productDetails?.colorName !== 'Natural' &&
          // (productDetails?.surfaceTreatment === 'Brushed' || productDetails?.surfaceTreatment === 'Finely sawn')
          (productDetails?.surfaceTreatment === 'Slät Hyvlad' || productDetails?.surfaceTreatment === 'Borstad')
        ) {
            // Якщо колір "Colors" і обробка "Brushed" або "Finely sawn"
              setCalculatedPrice((basePrice + 2.5+7.0) * 1.25 * 1.5 * kurs * squareValue);
              // setCalculatedPrice(1000);
        } 
        else if (
          productDetails?.colorName !== 'Obehandlat trä' &&
          productDetails?.colorName !== 'Natural'
        ) {
            // Якщо тільки колір "Colors"
              setCalculatedPrice((basePrice+7.0) * 1.25 * 1.5 * kurs * squareValue);
              // setCalculatedPrice(2000);
        } 
        else if (
          productDetails?.surfaceTreatment === 'Borstad' || productDetails?.surfaceTreatment === 'Finely sawn'
        ) {
            // Якщо тільки обробка "Brushed" або "Finely sawn"
              setCalculatedPrice((basePrice + 2.5) * 1.25 * 1.5 * kurs * squareValue);
              // setCalculatedPrice(3000);
        } else {
            // Якщо ні колір, ні обробка не підпадають під умови
              setCalculatedPrice(basePrice * 1.25 * 1.5 * kurs * squareValue);
              
        }
      }
    }
  };

  const handleContactUs = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const invalid = fields.find(({ key }) => errors[key]);
    if (invalid) {
      setShowErrors(true);
      event.currentTarget.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${invalid.key}"]`)?.focus();
      return;
    }
    if (!Number.isFinite(calculatedPrice)) {
      toast({ title: "Kontrollera måtten och försök igen." });
      return;
    }

    setIsSubmitting(true);
    try {
      const emailData = {
        // Keep the existing mail template compatible until the Edge Function is updated.
        name: "Price Calculation Request",
        phone: "Not provided",
        email: formData.email.trim(),
        message: formData.message.trim(),
        productDetails: {
          productName: productDetails?.productName,
          surfaceTreatment: productDetails?.surfaceTreatment,
          dimension: productDetails?.dimension,
          colorName: productDetails?.colorName,
          length: formData.length,
          width: formData.width,
          square: formData.square,
          estimatedPrice: calculatedPrice ? `${calculatedPrice.toFixed(0)} SEK` : undefined
        }
      };

      const response = await fetch('https://gcfxfjazoyzxtevangwh.supabase.co/functions/v1/send-contact-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData),
      });

      if (response.ok) {
        handleClose();
        toast({
          title: "Request Sent",
          description: "We'll get back to you with an exact calculation.",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to send request. Please try again.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send request. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(emptyOrder);
    setShowErrors(false);
    setCalculatedPrice(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto max-w-2xl w-full bg-[#F3F0E7] rounded-[28px] p-8 border-0 [&>button]:hidden">
        <DialogTitle className="sr-only">Beräkna din beställning</DialogTitle>
        <DialogDescription className="sr-only">Fill out the form to get an approximate estimate for your order</DialogDescription>
        <form noValidate onSubmit={handleContactUs} className="relative">
          {/* Close Button */}
          <button
            type="button"
            onClick={handleClose}
            className="absolute -top-3 -right-3 min-w-[40px] min-h-[40px] w-10 h-10 bg-white flex items-center justify-center hover:bg-gray-100 transition-colors shadow-md border border-gray-200 max-sm:w-8 max-sm:h-8 max-sm:min-w-[32px] max-sm:min-h-[32px] max-sm:-top-2 max-sm:-right-2"
            style={{ borderRadius: '50%', aspectRatio: '1/1' }}
            aria-label="Close calculator"
          >
            <X size={18} className="text-gray-600 max-sm:w-4 max-sm:h-4" />
          </button>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[#454545] mb-2">
            Beräkna <span className="text-[#DCB481]">din</span> beställning
            </h2>
            <p className="text-gray-600">Fyll i formuläret för att få en ungefärlig prisuppskattning.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              {fields.map(({ key, label, unit }) => {
                const error = showErrors && errors[key];
                const fieldProps = {
                  required: true,
                  name: key,
                  'aria-label': label,
                  'aria-invalid': Boolean(error),
                  'aria-describedby': error ? `order-${key}-error` : undefined,
                  value: formData[key],
                  onChange: handleInputChange,
                };
                return (
                  <div key={key}>
                    <div className="relative">
                      {key === 'message' ? (
                        <label className="block text-sm font-medium text-gray-700">
                          {label} *
                          <Textarea
                            {...fieldProps}
                            rows={3}
                            placeholder="Beskriv kort dina önskemål, t.ex. om leverans eller ytbehandling."
                            className="mt-1 resize-y rounded-2xl border-0 bg-white px-4 py-3 font-normal shadow-sm aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-600"
                          />
                        </label>
                      ) : (
                        <Input
                          {...fieldProps}
                          type={key === 'email' ? 'email' : 'text'}
                          placeholder={label + ' *'}
                          inputMode={unit ? 'decimal' : undefined}
                          className="w-full h-12 px-4 pr-12 rounded-full border-0 bg-white placeholder-gray-500 text-gray-700 shadow-sm aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-600"
                        />
                      )}
                      {unit && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">{unit}</span>}
                    </div>
                    {error && <p id={`order-${key}-error`} role="alert" className="mt-1 px-3 text-sm text-red-700">{error}</p>}
                  </div>
                );
              })}
            </div>

            {/* Price Section */}
            <div className="flex flex-col justify-center items-center lg:items-start">
              <h3 className="text-xl font-semibold text-[#454545] mb-4">Ditt pris är:</h3>
              <div className="text-4xl font-bold text-[#DCB481] mb-4">
                {calculatedPrice ? `${calculatedPrice.toFixed(0)} SEK*` : '-- SEK*'}
              </div>
              <p className="text-sm text-gray-500 text-center lg:text-left">
              * Beräkningen är ungefärlig. Skicka en förfrågan så återkommer vi med en exakt beräkning av din beställning.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-start mt-8">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-white hover:bg-gray-50 text-[#454545] py-3 px-8 rounded-full font-medium border border-gray-200 transition-colors"
            >
              Kontakta oss
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CalculateOrderPopup;
