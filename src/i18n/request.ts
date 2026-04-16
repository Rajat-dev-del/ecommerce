import { getRequestConfig } from 'next-intl/server';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';

const messages: { [key: string]: any } = { en, fr };

export default getRequestConfig(async ({ locale }) => {
  // Ensure locale has a default value
  const activeLocale = (locale as string) || 'en';
  
  return {
    locale: activeLocale,
    messages: messages[activeLocale],
  };
});
