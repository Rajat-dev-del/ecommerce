'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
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
    <div className="p-8">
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
          <li><a href="#" className="text-blue-600 hover:underline">{t('navigation.home')}</a></li>
          <li>
            <Link href={`/${locale}/products`} className="text-blue-600 hover:underline">
              {t('navigation.products')}
            </Link>
          </li>
          <li><a href="#" className="text-blue-600 hover:underline">{t('navigation.about')}</a></li>
          <li><a href="#" className="text-blue-600 hover:underline">{t('navigation.contact')}</a></li>
        </ul>
      </nav>

      <div className="bg-green-100 p-4 rounded-lg">
        <p className="text-green-800">{t('common.welcome')}</p>
      </div>
    </div>
  );
}
