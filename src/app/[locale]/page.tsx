"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { CategoryTabs } from "@/components/CategoryTabs";

export default function Home() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("auth_access_token");
    if (!token) {
      router.replace(`/${locale}/auth/login`);
      return;
    }
    setIsCheckingAuth(false);
  }, [locale, router]);

  if (isCheckingAuth) {
    return (
      <div className="p-8">
        <p className="text-lg text-gray-600">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <main id="home" className="bg-white">
      {/* Category Tabs Section */}
      <CategoryTabs />
    </main>
  );
}
