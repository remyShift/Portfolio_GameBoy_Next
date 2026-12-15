'use client';

import Link from 'next/link';
import { LuMail } from 'react-icons/lu';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { contactFormSchema, type ContactFormValues } from '@/schemas/contactForm';
import { useTranslations, useLocale } from 'next-intl';
import PageTitle from '@/components/PageParts/Top/PageTitle';

const inputClasses =
  'rounded w-full h-1/2 text-xs sm:text-sm md:text-base lg:text-lg sm:h-auto bg-gray-300 border-[0.09rem] px-1 md:py-1 font-gillSans border-gray-400 focus:border-gray-800 focus:outline-hidden';
const labelClasses = 'font-pressStart2P leading-pixel text-[0.6rem] sm:text-xs md:text-xs lg:text-sm';

export default function ContactPage() {
  const t = useTranslations('contact');
  const locale = useLocale();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isValid, isSubmitting },
  } = useForm<ContactFormValues>({
    mode: 'onChange',
    resolver: zodResolver(contactFormSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const response = await fetch('/api/contact/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, locale }),
      });
      if (!response.ok) {
        toast.error(t('error'));
        return;
      }
      reset();
      toast.success(t('success'));
    } catch {
      toast.error(t('error'));
    }
  };

  return (
    <div className="flex h-full w-full flex-col">
      <PageTitle className="pt-4 text-xs sm:pt-5 sm:text-sm md:pt-6 md:text-2xl lg:pt-8">{t('title')}</PageTitle>

      <div className="flex min-h-0 w-full flex-1 flex-row">
        <nav className="flex w-1/3 flex-col items-center justify-center">
          <ul className="ml-2 flex flex-col gap-4 sm:gap-6 md:gap-10 lg:gap-14">
            <li>
              <Link
                href="https://github.com/remyShift"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 py-1.5 font-pressStart2P text-pixel-nav hover:underline"
              >
                <FaGithub aria-hidden="true" className="h-4 w-4 sm:h-6 sm:w-6 lg:h-8 lg:w-8" />
                Github
              </Link>
            </li>
            <li>
              <Link
                href="https://www.linkedin.com/in/remy-cassagne?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 py-1.5 font-pressStart2P text-pixel-nav hover:underline"
              >
                <FaLinkedin aria-hidden="true" className="h-4 w-4 sm:h-6 sm:w-6 lg:h-8 lg:w-8" />
                Linkedin
              </Link>
            </li>
            <li>
              <Link
                href="mailto:contact@remy-shift.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 py-1.5 font-pressStart2P text-pixel-nav hover:underline"
              >
                <LuMail aria-hidden="true" className="h-4 w-4 sm:h-6 sm:w-6 lg:h-8 lg:w-8" />
                Mail
              </Link>
            </li>
          </ul>
        </nav>

        <div className="w-1/3" aria-hidden="true" />

        <div className="relative z-1 flex w-1/3 flex-col">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="hidden w-[95%] flex-1 flex-col justify-end gap-1 sm:w-[90%] md:flex md:gap-2"
          >
            <div aria-hidden="true" className="absolute top-[-9999px] left-[-9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="company">Ne pas remplir</label>
              <input type="text" id="company" tabIndex={-1} autoComplete="off" {...register('company')} />
            </div>
            <div className="flex w-full flex-col justify-center">
              <label htmlFor="lastName" className={labelClasses}>
                {t('lastName')}
              </label>
              <input
                type="text"
                id="lastName"
                placeholder="Doe"
                autoComplete="family-name"
                required
                maxLength={100}
                className={inputClasses}
                {...register('lastName')}
              />
            </div>

            <div className="flex w-full flex-col justify-center">
              <label htmlFor="firstName" className={labelClasses}>
                {t('firstName')}
              </label>
              <input
                type="text"
                id="firstName"
                placeholder="John"
                autoComplete="given-name"
                required
                maxLength={100}
                className={inputClasses}
                {...register('firstName')}
              />
            </div>

            <div className="flex w-full flex-col justify-center">
              <label htmlFor="email" className={labelClasses}>
                {t('email')}
              </label>
              <input
                type="email"
                id="email"
                placeholder="john.doe@example.com"
                autoComplete="email"
                required
                maxLength={254}
                className={inputClasses}
                {...register('email')}
              />
            </div>

            <div className="flex w-full flex-col justify-center">
              <label htmlFor="message" className={labelClasses}>
                {t('message')}
              </label>
              <textarea
                id="message"
                placeholder="Hello, I'm interested in your work..."
                required
                maxLength={5000}
                className={`${inputClasses} resize-none md:h-24 lg:h-32`}
                {...register('message')}
              />
            </div>

            <div className="mb-2 flex w-full items-center justify-center">
              <button
                type="submit"
                disabled={!isValid || isSubmitting}
                className={`h-auto w-[70%] rounded p-1 text-center font-pressStart2P text-[0.5rem] text-wrap text-cream outline-hidden focus:outline-black sm:text-[0.7rem] md:text-xs lg:text-base ${isValid && !isSubmitting ? 'ease bg-wine transition duration-300 hover:bg-wine/80' : 'bg-greyTextInfo/50'}`}
              >
                {isSubmitting ? t('submitting') : t('submit')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
