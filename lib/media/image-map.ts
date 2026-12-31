/**
 * Centralized Editorial Image Registry for G NEWS 24 UK AND UP.
 * All primary thumbnails point to local high-resolution editorial photographs
 * under /public/images/news/ with crisp SVG fallbacks under /public/images/.
 */

export const NEWS_PHOTO_MAP = {
  lucknowMetro: '/images/news/lucknow-metro.jpg',
  dehradunWeather: '/images/news/dehradun-weather.jpg',
  varanasiGhats: '/images/news/varanasi-ghats.jpg',
  educationSmart: '/images/news/education-smart.jpg',
  businessTech: '/images/news/business-tech.jpg',
  indiaPolitics: '/images/news/india-politics.jpg',
  sportsCricket: '/images/news/sports-cricket.jpg',
  liveStudio: '/images/news/live-studio.jpg',
  crimePolice: '/images/news/crime-police.jpg',
  agriculture: '/images/news/agriculture-farms.jpg',
  expressway: '/images/news/highway-expressway.jpg',
  healthcare: '/images/news/health-hospital.jpg',
} as const;

export const CATEGORY_FALLBACK_IMAGE: Record<string, string> = {
  politics: NEWS_PHOTO_MAP.indiaPolitics,
  crime: '/images/art-crime.svg',
  education: NEWS_PHOTO_MAP.educationSmart,
  sports: NEWS_PHOTO_MAP.sportsCricket,
  business: NEWS_PHOTO_MAP.businessTech,
  entertainment: '/images/art-entertainment.svg',
  technology: NEWS_PHOTO_MAP.businessTech,
  infrastructure: NEWS_PHOTO_MAP.lucknowMetro,
  agriculture: '/images/art-agri.svg',
  health: '/images/art-health.svg',
  weather: NEWS_PHOTO_MAP.dehradunWeather,
  tourism: NEWS_PHOTO_MAP.varanasiGhats,
  lifestyle: NEWS_PHOTO_MAP.varanasiGhats,
  opinion: NEWS_PHOTO_MAP.indiaPolitics,
};
