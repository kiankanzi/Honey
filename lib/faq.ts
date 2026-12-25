import { money } from "./format";
import type { Both, Lang } from "./i18n";
import type { Settings } from "./settings";

export type Faq = {
  q: string;
  a: string;
  /** Other words people search for. Not shown. */
  also?: string;
};
type Group = { title: string; items: Faq[] };

/** Answers use the Markdown subset from components/store/prose.tsx. */
export const faq = (lang: Lang, s: Settings): Group[] => questions[lang](s);

const questions: Both<(s: Settings) => Group[]> = {
  fa: (s) => [
    {
      title: "سفارش و پرداخت",
      items: [
        {
          q: "چطور پرداخت کنم؟",
          a: "پرداخت آنلاین هنوز فعال نیست. با ثبت سفارش، کالاها برایتان کنار گذاشته می‌شود و یک شمارهٔ سفارش می‌گیرید؛ پولی هم کم نمی‌شود. بعد برای هماهنگی پرداخت با شما تماس می‌گیریم و تا آن وقت چیزی فرستاده نمی‌شود.",
          also: "پول کارت درگاه بانکی کارت به کارت خرید اینترنتی",
        },
        {
          q: "باید حساب بسازم؟",
          a: "نه. می‌توانید مهمان سفارش بدهید و نشانی صفحهٔ تأیید سفارش را نگه دارید. با حساب کاربری، سفارش‌های قبلی را هم می‌بینید، محصول‌ها را نشان می‌کنید و نظر می‌نویسید.",
          also: "ثبت نام عضویت اکانت ورود مهمان",
        },
        {
          q: "می‌شود سفارش را تغییر داد یا لغو کرد؟",
          a: "بله، تا وقتی بسته‌بندی نشده باشد. با شمارهٔ سفارش [به ما پیام بدهید](/contact).",
          also: "کنسل پشیمان انصراف عوض کردن",
        },
      ],
    },
    {
      title: "ارسال",
      items: [
        {
          q: "هزینهٔ ارسال چقدر است؟",
          a: `ارسال عادی ${money("fa", s.standard)} است${s.freeOver > 0 ? ` و برای سفارش‌های ${money("fa", s.freeOver)} به بالا رایگان` : ""}. ارسال سریع ${money("fa", s.express)} است.`,
          also: "پست پیک کرایه قیمت ارسال رایگان",
        },
        {
          q: "چقدر طول می‌کشد؟",
          a: "ارسال عادی ۳ تا ۵ روز کاری بعد از فرستادن می‌رسد و ارسال سریع ۱ تا ۲ روز کاری.",
          also: "زمان کی می‌رسد تحویل چند روز",
        },
        {
          q: "به کجا می‌فرستید؟",
          a: "به همهٔ استان‌های ایران. فعلاً به خارج از کشور نمی‌فرستیم؛ هر کشوری برای عسل قانون خودش را دارد.",
          also: "شهرستان استان خارج کشور شهر",
        },
        {
          q: "اگر شیشه شکسته رسید چه کنم؟",
          a: "از آن عکس بگیرید و تا ۱۴ روز [به ما خبر بدهید](/contact). هرکدام را که بخواهید: یکی دیگر می‌فرستیم یا پولتان را برمی‌گردانیم.",
          also: "خراب شکستگی مرجوع پس دادن نشتی",
        },
      ],
    },
    {
      title: "خود عسل",
      items: [
        {
          q: "عسلم سفت شده. هنوز خوب است؟",
          a: "بله. عسل خام با گذشت زمان شکرک می‌زند و بعضی‌ها چندهفته‌ای این کار را می‌کنند. شیشهٔ دربسته را در آب گرم بگذارید تا باز شود؛ آبی که دستتان راحت تحملش کند. [بیشتر دربارهٔ شکرک زدن](/journal/why-honey-sets).",
          also: "شکرک رس بستن کریستال بلور دانه خراب تقلبی سفت غلیظ مایکروویو آب کردن",
        },
        {
          q: "عسل را چطور نگه دارم؟",
          a: "در کابینت، با درِ بسته و دور از اجاق. یخچال نمی‌خواهد و سرما فقط زودتر سفتش می‌کند.",
          also: "نگهداری یخچال کابینت تاریخ انقضا",
        },
        {
          q: "چه کسانی نباید بخورند؟",
          a: "عسل برای بچهٔ زیر یک سال مناسب نیست. اگر به گردهٔ گل، نیش زنبور یا فراورده‌های زنبور حساسیت دارید، پیش از امتحان گرده، بره‌موم یا شانهٔ عسل از پزشک بپرسید.",
          also: "نوزاد کودک بچه بارداری حساسیت آلرژی",
        },
        {
          q: "مقیاس رنگ یعنی چه؟",
          a: "همان مقیاس پفوند است که تیرگیِ عسل را با میلی‌متر می‌سنجد. عسل روشن‌تر معمولاً ملایم‌تر است و عسل تیره‌تر پرطعم‌تر. دربارهٔ کیفیت چیزی نمی‌گوید. [بیشتر بخوانید](/journal/what-honey-colour-tells-you).",
          also: "پفوند رنگ روشن تیره میلی متر کیفیت",
        },
      ],
    },
  ],
  en: (s) => [
    {
      title: "Orders and payment",
      items: [
        {
          q: "How do I pay?",
          a: "Online payment isn't switched on yet. Checkout reserves your items and gives you an order number, and nothing is charged. We contact you to arrange payment, and nothing ships before that's done.",
          also: "card bank transfer toman",
        },
        {
          q: "Do I need an account?",
          a: "No. You can order as a guest and keep the link to your confirmation page. With an account you can also see past orders, save products and leave reviews.",
          also: "register sign up login guest",
        },
        {
          q: "Can I change or cancel an order?",
          a: "Yes, until it has been packed. [Send us a message](/contact) with your order number.",
          also: "refund edit",
        },
      ],
    },
    {
      title: "Shipping",
      items: [
        {
          q: "What does shipping cost?",
          a: `Standard shipping is ${money("en", s.standard)}${s.freeOver > 0 ? `, and free on orders of ${money("en", s.freeOver)} or more` : ""}. Express is ${money("en", s.express)}.`,
          also: "postage delivery price free",
        },
        {
          q: "How long does it take?",
          a: "Standard takes 3 to 5 working days once it has been dispatched, and express 1 to 2.",
          also: "delivery time when arrive days",
        },
        {
          q: "Where do you ship?",
          a: "To every province in Iran. We don't ship abroad for now, because each country has its own rules on honey.",
          also: "international country city tehran abroad",
        },
        {
          q: "What if a jar arrives broken?",
          a: "Take a photo of it and [tell us](/contact) within 14 days. We'll send another or give you your money back, whichever you prefer.",
          also: "damaged leaking smashed return",
        },
      ],
    },
    {
      title: "The honey",
      items: [
        {
          q: "My honey has gone solid. Is it still good?",
          a: "Yes. Raw honey sets with time, and some kinds do it within weeks. Stand the closed jar in warm water, no hotter than your hand can bear, until it loosens. [More on why honey sets](/journal/why-honey-sets).",
          also: "crystals crystallised hard sugary thick microwave melt fake",
        },
        {
          q: "How should I store it?",
          a: "In a cupboard, with the lid on, away from the cooker. It doesn't need a fridge, and cold makes it set faster.",
          also: "keep refrigerator expiry shelf life",
        },
        {
          q: "Who shouldn't eat it?",
          a: "Honey isn't suitable for babies under 12 months. If you're allergic to pollen, bee stings or bee products, ask a doctor before trying pollen, propolis or raw honeycomb.",
          also: "infant child allergy pregnant",
        },
        {
          q: "What does the colour scale mean?",
          a: "It's the Pfund scale, which measures how dark a honey is in millimetres. Paler honeys tend to taste milder and darker ones stronger. It says nothing about quality. [Read more](/journal/what-honey-colour-tells-you).",
          also: "color dark light mm grade",
        },
      ],
    },
  ],
};
