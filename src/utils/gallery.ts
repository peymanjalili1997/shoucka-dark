import { resolveAssetPath } from './assetPath';
import type { Product, ProductCategory, VisualType } from './storeLogic';

export interface GallerySlide {
  id: string;
  image: string;
  visualType: VisualType;
  caption: string;
}

const IMG = {
  heroStones: 'src/assets/images/hero_shoucka_stones_1797853726019.jpg',
  heroPearls: 'src/assets/images/hero_shoucka_pearls_1797853727895.jpg',
  chrysocolla: 'src/assets/images/prod_bracelet_chrysocolla_1797853728899.jpg',
  mensStone: 'src/assets/images/prod_bracelet_mens_stone_1797853727602.jpg',
  lapisPearl: 'src/assets/images/prod_bracelet_lapis_pearl_1797853729373.jpg',
  sunstone: 'src/assets/images/prod_bracelet_sunstone_1797853755865.jpg',
  tigereye: 'src/assets/images/prod_bracelet_tigereye_1797853756084.jpg',
  chalcedony: 'src/assets/images/prod_bracelet_chalcedony_1797853779972.jpg',
  pastelTeen: 'src/assets/images/prod_bracelet_pastel_teen_1797853779793.jpg',
  ringFlower: 'src/assets/images/prod_ring_gold_flower_1797853755791.jpg',
  earringsPearl: 'src/assets/images/prod_earrings_pearl_1797853756018.jpg',
  necklaceStone: 'src/assets/images/prod_necklace_stone_1797853755799.jpg',
  broochFloral: 'src/assets/images/prod_brooch_floral_1797853756257.jpg',
  setMoonlight: 'src/assets/images/prod_set_moonlight_1797853757065.jpg',
  hairAccessory: 'src/assets/images/prod_hair_accessory_1797853758118.jpg',
  giftBox: 'src/assets/images/prod_gift_card_gold_1797853782881.jpg',
  minerals: 'src/assets/images/article_minerals_editorial_1797853757977.jpg',
};

const CATEGORY_EXTRAS: Record<ProductCategory, { image: string; caption: string }[]> = {
  bracelets: [
    { image: IMG.heroStones, caption: 'کلکسیون دستبندهای سنگ طبیعی شوکا روی تراورتن و ابریشم' },
    { image: IMG.giftBox, caption: 'بسته‌بندی کادویی فاخر شوکا با کارت اصالت و روبان طلایی' },
    { image: IMG.minerals, caption: 'کانی‌های طبیعی و راف منتخب پیش از تراش و مونتاژ دستی' },
  ],
  rings: [
    { image: IMG.heroPearls, caption: 'ست‌کردن انگشتر با گوشواره مروارید و گردنبند میناکاری شوکا' },
    { image: IMG.giftBox, caption: 'جعبه هدیه فاخر و ارسال بیمه‌شده به سراسر کشور' },
    { image: IMG.earringsPearl, caption: 'هماهنگی ظریف با گوشواره‌های مروارید طبیعی' },
  ],
  earrings: [
    { image: IMG.heroPearls, caption: 'نمایش کلکسیون مروارید طبیعی و یراق‌آلات طلایی شوکا' },
    { image: IMG.ringFlower, caption: 'ترکیب پیشنهادی با انگشتر گل مارپیچ شوکا' },
    { image: IMG.giftBox, caption: 'بسته‌بندی کادویی محافظت‌شده و آماده هدیه‌دادن' },
  ],
  necklaces: [
    { image: IMG.heroPearls, caption: 'نمای مکمل گردنبند در استایل روزمره و مجلسی' },
    { image: IMG.giftBox, caption: 'ارائه در جعبه هدیه شوکا به همراه کارت مراقبت از سنگ' },
    { image: IMG.setMoonlight, caption: 'قابل ست‌کردن با نیم‌ست‌ها و آویزهای سنگ طبیعی' },
  ],
  brooches: [
    { image: IMG.heroPearls, caption: 'جلوه درخشان سنجاق سینه روی پارچه‌های لطیف و شال' },
    { image: IMG.giftBox, caption: 'بسته‌بندی کادویی مخصوص اکسسوری‌های فاخر' },
    { image: IMG.earringsPearl, caption: 'همراهی هماهنگ با گوشواره‌های مروارید شوکا' },
  ],
  sets: [
    { image: IMG.heroPearls, caption: 'ترکیب سه‌تکه هماهنگ با جلا و تراش یکسان' },
    { image: IMG.giftBox, caption: 'جعبه هدیه لوکس و آماده تقدیم با روبان طلایی' },
    { image: IMG.minerals, caption: 'اصالت سنگ‌های نیمه‌قیمتی به‌کاررفته در کالکشن شوکا' },
  ],
  hair: [
    { image: IMG.heroPearls, caption: 'اکسسوری‌های مو با طراحی مینیمال و تزئین مروارید' },
    { image: IMG.giftBox, caption: 'بسته‌بندی مرتب و هدیه‌پسند شوکا' },
    { image: IMG.broochFloral, caption: 'هماهنگی ظریف با سنجاق سینه‌های گل و مروارید' },
  ],
};

export function buildProductGallery(product: Product): GallerySlide[] {
  const seen = new Set<string>();
  const slides: GallerySlide[] = [];

  const pushUnique = (rawImage: string | undefined, caption: string, visualType: VisualType = 'image') => {
    const resolved = rawImage ? resolveAssetPath(rawImage) : '';
    if (!resolved || seen.has(resolved)) return;
    seen.add(resolved);
    slides.push({
      id: `${product.id}-slide-${slides.length + 1}`,
      image: resolved,
      visualType,
      caption,
    });
  };

  pushUnique(product.image, `${product.name} — نمای اصلی استودیویی`, product.visualType);

  if (Array.isArray(product.gallery)) {
    product.gallery.forEach((src, i) => {
      pushUnique(src, `${product.name} — نمای ${i + 2}`, 'image');
    });
  }

  const extras = CATEGORY_EXTRAS[product.category] ?? [];
  for (const extra of extras) {
    if (slides.length >= 4) break;
    pushUnique(extra.image, extra.caption, 'image');
  }

  return slides;
}
