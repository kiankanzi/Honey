import { money } from "./format";
import type { Both, Lang } from "./i18n";
import type { Settings } from "./settings";

export type Policy = {
  title: string;
  /** One or two sentences under the title. */
  intro: string;
  /** The Markdown subset from components/store/prose.tsx. */
  body: string;
};

/** Drafts. They need a legal review before the shop opens, and the pages say so. */
export const policies: Record<"shipping" | "privacy" | "terms", (lang: Lang, s: Settings) => Policy> = {
  shipping: (lang, s) => shipping[lang](s),
  privacy: (lang, s) => privacy[lang](s),
  terms: (lang) => terms[lang],
};

const shipping: Both<(s: Settings) => Policy> = {
  fa: (s) => ({
    title: "ارسال و بازگرداندن",
    intro: "هزینهٔ ارسال، زمان رسیدن، و کاری که باید بکنید اگر چیزی درست نبود.",
    body: `
## هزینه

- **عادی:** ${money("fa", s.standard)}${s.freeOver > 0 ? `، و برای سفارش‌های ${money("fa", s.freeOver)} به بالا رایگان` : ""}. ۳ تا ۵ روز کاری بعد از فرستادن.
- **سریع:** ${money("fa", s.express)}. ۱ تا ۲ روز کاری بعد از فرستادن.

به همهٔ استان‌های ایران می‌فرستیم. سفارش بعد از هماهنگی پرداخت راهی می‌شود. کد پستی ده‌رقمی را درست بنویسید تا بسته سرگردان نشود.

## اگر چیزی شکسته یا اشتباه رسید

عکس بگیرید و تا ۱۴ روز با شمارهٔ سفارشتان [به ما پیام بدهید](/contact). هرکدام را که بخواهید: دوباره می‌فرستیم یا پولتان را برمی‌گردانیم. لازم نیست شیشهٔ شکسته را پس بفرستید.

## اگر نظرتان عوض شد

شیشه‌های بازنشده را تا ۳۰ روز بعد از تحویل پس بفرستید و پولی را که برایشان داده‌اید بگیرید. هزینهٔ پس فرستادن با شماست. چون خوراکی است، چیزی را که باز شده باشد نمی‌توانیم پس بگیریم.

## لغو سفارش

تا پیش از بسته‌بندی هر وقت بخواهید می‌توانید سفارش را لغو کنید. با شمارهٔ سفارش [به ما پیام بدهید](/contact).
`,
  }),
  en: (s) => ({
    title: "Shipping and returns",
    intro: "What shipping costs, how long it takes, and what to do if something isn't right.",
    body: `
## What it costs

- **Standard:** ${money("en", s.standard)}${s.freeOver > 0 ? `, or free on orders of ${money("en", s.freeOver)} or more` : ""}. 3 to 5 working days once dispatched.
- **Express:** ${money("en", s.express)}. 1 to 2 working days once dispatched.

We ship to every province in Iran. Orders go out after payment has been arranged. Check the ten-digit postal code, because parcels go astray without it.

## If something arrives broken or wrong

Take a photo and [send us a message](/contact) within 14 days, with your order number. We'll replace it or refund you, whichever you prefer. You don't need to send broken glass back.

## If you change your mind

You can return unopened jars within 30 days of delivery for a refund of what you paid for them. Return postage is yours to cover. Because it's food, we can't take back anything that has been opened.

## Cancelling

You can cancel any time before the order is packed. [Send us a message](/contact) with your order number.
`,
  }),
};

const privacy: Both<(s: Settings) => Policy> = {
  fa: (s) => ({
    title: "حریم خصوصی",
    intro: "دسترنج چه چیزی از شما نگه می‌دارد، چرا، و چطور می‌توانید پاکش کنید.",
    body: `
فقط چیزی را می‌گیریم که برای فرستادن عسل و جواب دادن به پیامتان لازم است. تبلیغ نشان نمی‌دهیم، از ابزار آمارگیری و ردیابی استفاده نمی‌کنیم و اطلاعاتتان را نمی‌فروشیم.

## چه نگه می‌داریم

- **سفارش‌ها:** نام، ایمیل، شمارهٔ موبایل اگر داده باشید، نشانی و کد پستی، چیزهایی که سفارش داده‌اید و یادداشتتان.
- **حساب کاربری:** نام، ایمیل، نشانی ذخیره‌شده، محصول‌های نشان‌شده و نظرهایتان. رمز عبور به‌شکل یک‌طرفه رمزنگاری می‌شود و ما هم نمی‌توانیم آن را بخوانیم.
- **پیام‌ها:** هرچه در فرم تماس بنویسید، با نام و ایمیلتان.
- **خبرنامه:** ایمیلتان، اگر عضو شوید.
- **جلوگیری از سوءاستفاده:** تعداد دفعه‌هایی که از نشانی اینترنتی شما وارد حساب شده‌اند، سفارش داده‌اند یا فرم فرستاده‌اند. این عدد ظرف یک ساعت از اعتبار می‌افتد و بعد پاک می‌شود.

در این سایت اطلاعات کارت نمی‌گیریم، چون پرداخت آنلاین هنوز فعال نیست.

## چه در مرورگر شما می‌ماند

سبد خرید و محصول‌های نشان‌شده در حافظهٔ مرورگر خودتان ذخیره می‌شوند. اگر وارد حساب شوید، دو کوکی تا ۳۰ روز شما را واردشده نگه می‌دارند. برای کار کردن حساب لازم‌اند و مصرف دیگری ندارند.

## صفحه‌ای که از جای دیگر هم بار می‌شود

صفحهٔ «شیشهٔ عسل در چهار صحنه» عکس‌ها و قلم‌هایش را از سرویس‌های بیرونی، از جمله Google Fonts، می‌گیرد. وقتی آن صفحه باز می‌شود، آن‌ها نشانی اینترنتی شما را می‌بینند. باقی سایت همه‌چیز را از نشانی خود ما می‌گیرد.

## تا کِی نگه می‌داریم

سابقهٔ سفارش‌ها را تا وقتی قانون مالیات بخواهد نگه می‌داریم. باقی را تا وقتی خودتان بخواهید پاکش کنیم.

## انتخاب‌های شما

به ${s.contactEmail} بنویسید تا ببینید چه از شما داریم، اصلاحش کنید، پاکش کنید یا خبرنامه را قطع کنید. نام و نشانی و رمز عبور را خودتان در [حساب کاربری](/account) عوض می‌کنید.
`,
  }),
  en: (s) => ({
    title: "Privacy policy",
    intro: "What Dastranj stores about you, why, and how to have it removed.",
    body: `
We collect what we need to send you honey and answer your messages. We don't run ads, we don't use analytics or tracking, and we don't sell your details.

## What we store

- **Orders:** your name, email, mobile number if you give one, address and postal code, what you ordered and any note.
- **Account:** your name, email, saved address, wishlist and reviews. Your password is stored as a one-way hash, so we can't read it.
- **Messages:** whatever you write in the contact form, with your name and email.
- **Letter:** your email address, if you sign up for it.
- **Abuse protection:** a count of attempts from your network address when you sign in, order or send a form. It expires within an hour and is then cleared.

We don't take card details on this site, because online payment isn't switched on.

## What stays in your browser

Your cart and wishlist are saved in your browser's own storage. If you sign in, two cookies keep you signed in for up to 30 days. They're needed for the account to work and aren't used for anything else.

## A page that loads from elsewhere

The page called "The jar in four scenes" loads its pictures and fonts from outside services, including Google Fonts. They can see your network address when that page loads. The rest of the site loads everything from our own address.

## How long we keep it

Order records are kept for as long as tax law requires. Everything else is kept until you ask us to remove it.

## Your choices

Write to ${s.contactEmail} to see what we hold about you, correct it, have it deleted, or stop the letter. You can change your name, address and password yourself in [your account](/account).
`,
  }),
};

const terms: Both<Policy> = {
  fa: {
    title: "شرایط فروش",
    intro: "شرایطی که وقتی از دسترنج سفارش می‌دهید برقرار است.",
    body: `
این شرایط برای هر سفارشی است که از این سایت می‌دهید.

## سفارش

با ثبت سفارش، کالاها برایتان کنار گذاشته می‌شود. وقتی پرداخت را با هم هماهنگ کردیم و سفارش را تأیید کردیم، خرید قطعی می‌شود. تا آن وقت هرکدام از ما می‌تواند آن را لغو کند و کسی به دیگری بدهکار نیست.

اگر چیزی که سفارش داده‌اید موجود نبود یا قیمتش اشتباه نوشته شده بود، پیش از گرفتن هر پولی به شما می‌گوییم.

## قیمت‌ها

قیمت‌ها به تومان است. هزینهٔ ارسال پیش از ثبت سفارش نشان داده می‌شود. مالیات در قیمت‌ها حساب نشده و اگر مالیاتی باشد، پیش از پرداخت به شما می‌گوییم.

## محصول‌ها

عسل محصولی طبیعی است. رنگ و بافت و طعمش از برداشتی به برداشت دیگر فرق می‌کند و عسل خام با گذشت زمان شکرک می‌زند. هیچ‌کدام ایراد نیست.

عسل برای بچهٔ زیر یک سال مناسب نیست. اگر به گردهٔ گل، نیش زنبور یا فراورده‌های زنبور حساسیت دارید، پیش از امتحان گرده، بره‌موم یا شانهٔ عسل از پزشک بپرسید. هیچ‌چیز در این سایت توصیهٔ پزشکی نیست.

## تحویل و بازگرداندن

صفحهٔ [ارسال و بازگرداندن](/shipping-returns) را ببینید.

## نظرها

نظرها را کسانی می‌نویسند که محصول را خریده‌اند. پیش از انتشار همه را می‌خوانیم و نظری را که توهین‌آمیز یا خلاف قانون باشد یا به محصول ربطی نداشته باشد منتشر نمی‌کنیم. نظر منفی را برای منفی بودنش حذف نمی‌کنیم.

## حساب کاربری شما

رمز عبورتان را به کسی ندهید و اگر فکر می‌کنید کس دیگری از حسابتان استفاده کرده به ما خبر بدهید.
`,
  },
  en: {
    title: "Terms of sale",
    intro: "The terms that apply when you order from Dastranj.",
    body: `
These terms apply when you order from this site.

## Orders

Placing an order reserves the items for you. It becomes a sale once we've agreed payment with you and confirmed it. Until then either of us can cancel, and nothing is owed.

If something you ordered turns out not to be available, or was listed at the wrong price by mistake, we'll tell you before taking any payment.

## Prices

Prices are in toman. Shipping is shown before you place the order. Tax isn't included, and we'll tell you if any applies before you pay.

## The products

Honey is a natural product. Colour, texture and flavour change from batch to batch, and raw honey sets over time. Neither is a fault.

Honey isn't suitable for babies under 12 months. If you're allergic to pollen, bee stings or bee products, ask a doctor before trying pollen, propolis or raw honeycomb. Nothing on this site is medical advice.

## Delivery and returns

See [shipping and returns](/shipping-returns).

## Reviews

Reviews come from people who bought the product. We read each one before it goes up, and leave out anything abusive, unlawful or about something else. We don't remove a review for being negative.

## Your account

Keep your password to yourself, and tell us if you think someone else has used your account.
`,
  },
};
