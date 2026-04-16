'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from 'next-intl';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function Home() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_access_token');
    if (!token) {
      router.replace(`/${locale}/auth/login`);
      return;
    }
    setIsCheckingAuth(false);
  }, [locale, router]);

  function handleLogout() {
    localStorage.removeItem('auth_access_token');
    localStorage.removeItem('auth_refresh_token');
    localStorage.removeItem('auth_user_email');
    localStorage.removeItem('auth_user_name');
    localStorage.removeItem('auth_user_address');
    router.push(`/${locale}/auth/login`);
  }

  if (isCheckingAuth) {
    return (
      <div className="p-8">
        <p className="text-lg text-gray-600">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <main id="home" className="p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <LanguageSwitcher />
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Logout
        </button>
      </div>
      
      <h1 className="text-4xl font-bold mb-4">{t('header.title')}</h1>
      <p className="text-lg text-gray-600 mb-8">{t('header.tagline')}</p>
      
      <nav className="mb-8">
        <ul className="flex gap-6">
          <li><a href="#home" className="text-blue-600 hover:underline">{t('navigation.home')}</a></li>
          <li>
            <Link href={`/${locale}/products`} className="text-blue-600 hover:underline">
              {t('navigation.products')}
            </Link>
          </li>
          <li><a href="#about" className="text-blue-600 hover:underline">{t('navigation.about')}</a></li>
          <li><a href="#contact" className="text-blue-600 hover:underline">{t('navigation.contact')}</a></li>
        </ul>
      </nav>

      <div className="bg-green-100 p-4 rounded-lg">
        <p className="text-green-800">{t('common.welcome')}</p>
      </div>

      <section id="about" className="mt-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-900">{t('navigation.about')}</h2>
        <p className="mt-2 text-slate-600">{t('header.tagline')}</p>
      </section>

      <section id="contact" className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-900">{t('navigation.contact')}</h2>
        <p className="mt-2 text-slate-600">support@example.com</p>
      </section>
    </main>
  );
}
