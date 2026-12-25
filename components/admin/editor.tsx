"use client";

import { createContext, use, useActionState } from "react";
import { FormNote, Submit, TextField } from "@/components/store/form";
import { Link, Say, useLang, useTwo } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveArticle, saveCategory, saveProduct, saveRecipe, saveSettings, saveStock } from "@/lib/actions/admin";
import { dayField } from "@/lib/admin/dates";
import { ingredientsText, listText, own, specsText } from "@/lib/admin/fields";
import type { articles, categories, products, recipes, variants } from "@/lib/db/schema";
import { articleCategories, difficulties, recipeCategories } from "@/lib/editorial";
import { digits, number, type Lang } from "@/lib/i18n";
import type { Settings } from "@/lib/settings";
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { Panel } from "./bits";
import { CategoryField, CoverField, ImagesField, NumberField, script, SelectField, SwitchField, VariantsField } from "./fields";

type Product = typeof products.$inferSelect & { variants: (typeof variants.$inferSelect)[] };
type Article = typeof articles.$inferSelect;
type Recipe = typeof recipes.$inferSelect;

const useForm = (action: (s: FormState, d: FormData) => Promise<FormState>) => useActionState<FormState, FormData>(action, {});

/** Server actions can't see which language the page is in, so every form says so. */
const Spoken = () => <input type="hidden" name="lang" value={useLang()} />;

function Frame({
  action,
  state,
  pending,
  back,
  save,
  main,
  side,
}: {
  action: (d: FormData) => void;
  state: FormState;
  pending: boolean;
  back: string;
  save: string;
  main: React.ReactNode;
  side: React.ReactNode;
}) {
  const t = useTwo();
  return (
    <form action={action} noValidate className="grid gap-6">
      <Spoken />
      <div className="empty:hidden">
        <FormNote state={state} />
      </div>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid grid-cols-1 gap-6">{main}</div>
        <div className="grid grid-cols-1 gap-6">{side}</div>
      </div>
      <div className="sticky bottom-0 z-10 -mx-5 flex gap-2.5 border-t bg-background px-5 py-4 lg:-mx-10 lg:px-10">
        <Submit pending={pending || !!state.go} busy={t("در حال ذخیره", "Saving")} size="default">
          {save}
        </Submit>
        <Button asChild variant="outline">
          <Link href={back}>{t("انصراف", "Cancel")}</Link>
        </Button>
      </div>
    </form>
  );
}

const Body = ({ children, text }: { children: React.ReactNode; /** The language its fields are written in. */ text?: Lang }) => (
  <div className={cn("grid gap-5 p-5", text && script[text])}>{children}</div>
);

function SlugField({ state, slug }: { state: FormState; slug?: string }) {
  const t = useTwo();
  return (
    <TextField
      name="slug"
      label={t("نشانی صفحه", "Address")}
      latin
      optional
      maxLength={80}
      state={state}
      defaultValue={slug}
      hint={t("آخرِ نشانی وب، با حروف انگلیسی. خالی بماند، از روی نام ساخته می‌شود.", "The end of the web address. Leave empty to make one from the name.")}
    />
  );
}

/** What the English half of a form says about itself. */
const useEnglish = () => {
  const t = useTwo();
  return {
    title: t("متن انگلیسی", "English text"),
    note: t("همه‌اش اختیاری است. هر چه خالی بماند، در سایت انگلیسی به فارسی دیده می‌شود.", "All of it is optional. What you leave empty shows in Persian on the English site."),
  };
};

export function ProductForm({ product: p, categories }: { product?: Product; categories: { id: string; name: string }[] }) {
  const t = useTwo();
  const english = useEnglish();
  const [state, action, pending] = useForm(saveProduct.bind(null, p?.id ?? null));
  const fa = p?.fa;
  return (
    <Frame
      {...{ action, state, pending }}
      back="/admin/products"
      save={t("ذخیرهٔ محصول", "Save product")}
      main={
        <>
          <Panel title={t("متن فارسی", "Persian text")}>
            <Body text="fa">
              <TextField name="nameFa" label={t("نام", "Name")} state={state} defaultValue={fa?.name} maxLength={80} />
              <TextField name="summaryFa" label={t("توضیح کوتاه", "Short description")} state={state} defaultValue={fa?.summary} maxLength={160} hint={t("یک خط، برای کارت محصول و نتیجهٔ جست‌وجو.", "One line, shown on cards and in search results.")} />
              <TextField name="descriptionFa" label={t("توضیح", "Description")} multiline rows={7} state={state} defaultValue={fa?.description} hint={t("بند اول درشت نوشته می‌شود. بین بندها یک خط خالی بگذارید.", "The first paragraph is shown large. Leave an empty line between paragraphs.")} />
            </Body>
          </Panel>
          <Panel title={t("اندازه، قیمت و موجودی", "Sizes, prices and stock")}>
            <Body>
              <VariantsField initial={p?.variants ?? []} state={state} />
            </Body>
          </Panel>
          <Panel title={t("تصویرها", "Images")}>
            <Body>
              <ImagesField images={p?.images ?? []} alts={fa?.alts ?? []} state={state} />
            </Body>
          </Panel>
          <Panel title={t("جزئیات به فارسی", "Details in Persian")}>
            <Body text="fa">
              <TextField name="tastingFa" label={t("طعم", "Tastes of")} optional state={state} defaultValue={fa?.tasting} maxLength={200} />
              <TextField name="originFa" label={t("خاستگاه و برداشت", "Origin and harvest")} multiline rows={3} optional state={state} defaultValue={fa?.origin} maxLength={1000} />
              <TextField name="storageFa" label={t("نگهداری", "Storage")} multiline rows={3} optional state={state} defaultValue={fa?.storage} maxLength={1000} />
              <TextField name="specsFa" label={t("مشخصات", "Specifications")} multiline rows={5} optional state={state} defaultValue={specsText(fa?.specs ?? [])} hint={t("هر کدام در یک خط، مثل «بافت: روان»", "One per line, like «بافت: روان»")} />
              <TextField name="contentsFa" label={t("داخل بسته", "What's inside")} multiline rows={3} optional state={state} defaultValue={listText(fa?.contents ?? [])} hint={t("برای بسته‌های هدیه. هر قلم در یک خط.", "For sets. One item per line.")} />
            </Body>
          </Panel>
          <Panel {...english}>
            <Body text="en">
              <TextField name="name" label={t("نام", "Name")} state={state} defaultValue={own(p?.name, fa?.name)} maxLength={80} />
              <TextField name="summary" label={t("توضیح کوتاه", "Short description")} state={state} defaultValue={own(p?.summary, fa?.summary)} maxLength={160} />
              <TextField name="description" label={t("توضیح", "Description")} multiline rows={7} state={state} defaultValue={own(p?.description, fa?.description)} />
              <TextField name="tasting" label={t("طعم", "Tastes of")} state={state} defaultValue={p?.tasting ?? ""} maxLength={200} />
              <TextField name="origin" label={t("خاستگاه و برداشت", "Origin and harvest")} multiline rows={3} state={state} defaultValue={p?.origin} maxLength={1000} />
              <TextField name="storage" label={t("نگهداری", "Storage")} multiline rows={3} state={state} defaultValue={p?.storage} maxLength={1000} />
              <TextField name="specs" label={t("مشخصات", "Specifications")} multiline rows={5} state={state} defaultValue={specsText(p?.specs ?? [])} hint={t("مثل Texture: Runny", "One per line, like Texture: Runny")} />
              <TextField name="contents" label={t("داخل بسته", "What's inside")} multiline rows={3} state={state} defaultValue={listText(p?.contents ?? [])} />
            </Body>
          </Panel>
        </>
      }
      side={
        <>
          <Panel title={t("نمایش", "Visibility")}>
            <Body>
              <SelectField
                name="status"
                label={t("وضعیت", "Status")}
                state={state}
                defaultValue={p?.status ?? "draft"}
                options={[
                  { value: "active", label: t("در فروش", "On sale") },
                  { value: "draft", label: t("پنهان", "Hidden") },
                ]}
              />
              <SwitchField name="isSeasonal" label={t("فصلی", "Seasonal")} hint={t("در صفحهٔ اول معرفی می‌شود", "Features it on the home page")} state={state} defaultChecked={p?.isSeasonal ?? false} />
              <SwitchField name="isSample" label={t("نمونه", "Sample listing")} hint={t("به بازدیدکننده می‌گوید جزئیات تأیید نشده", "Tells visitors the details aren't verified")} state={state} defaultChecked={p?.isSample ?? false} />
            </Body>
          </Panel>
          <Panel title={t("جای محصول", "Organise")}>
            <Body>
              <SelectField name="categoryId" label={t("دسته", "Category")} state={state} defaultValue={p?.categoryId} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
              <NumberField name="pfund" label={t("رنگ عسل، میلی‌متر", "Honey colour, mm")} optional state={state} defaultValue={p?.pfund} hint={t("روی مقیاس فاند، از ۰ تا ۱۴۰. برای چیزی که عسل نیست خالی بماند.", "Pfund scale, 0 to 140. Leave empty for anything that isn't honey.")} />
              <NumberField name="rank" label={t("ترتیب", "Position")} state={state} defaultValue={p?.rank ?? 100} hint={t("تا وقتی فروش ترتیب را روشن کند، عدد کوچک‌تر جلوتر است.", "Lower comes first until sales decide the order.")} />
              <SlugField state={state} slug={p?.slug} />
            </Body>
          </Panel>
        </>
      }
    />
  );
}

function Publishing({ state, status }: { state: FormState; status?: string }) {
  const t = useTwo();
  return (
    <SelectField
      name="status"
      label={t("وضعیت", "Status")}
      state={state}
      defaultValue={status ?? "draft"}
      options={[
        { value: "published", label: t("منتشرشده", "Published") },
        { value: "draft", label: t("پیش‌نویس", "Draft") },
      ]}
    />
  );
}

function Cover({ state, row }: { state: FormState; row?: Article | Recipe }) {
  const t = useTwo();
  return (
    <Panel title={t("تصویر اصلی", "Cover image")}>
      <Body>
        <CoverField initial={row?.cover} state={state} />
        <div className={script.fa}>
          <TextField name="coverAltFa" label={t("چه چیزی دیده می‌شود؟", "What does it show, in Persian?")} state={state} defaultValue={row?.fa?.alt} maxLength={200} />
        </div>
        <div className={script.en}>
          <TextField name="coverAlt" label={t("به انگلیسی", "In English")} optional state={state} defaultValue={own(row?.cover.alt, row?.fa?.alt)} maxLength={200} />
        </div>
      </Body>
    </Panel>
  );
}

export function ArticleForm({ article: a, today }: { article?: Article; /** Milliseconds, for a new one. */ today: number }) {
  const lang = useLang();
  const t = useTwo();
  const english = useEnglish();
  const [state, action, pending] = useForm(saveArticle.bind(null, a?.id ?? null));
  const fa = a?.fa;
  return (
    <Frame
      {...{ action, state, pending }}
      back="/admin/articles"
      save={t("ذخیرهٔ یادداشت", "Save article")}
      main={
        <>
          <Panel title={t("متن فارسی", "Persian text")}>
            <Body text="fa">
              <TextField name="titleFa" label={t("عنوان", "Title")} state={state} defaultValue={fa?.title} maxLength={120} />
              <TextField name="excerptFa" label={t("خلاصه", "Summary")} multiline rows={2} state={state} defaultValue={fa?.excerpt} maxLength={300} />
              <TextField
                name="bodyFa"
                label={t("متن", "Text")}
                multiline
                rows={22}
                state={state}
                defaultValue={fa?.body}
                hint={t(
                  "بین بندها یک خط خالی بگذارید. خطی که با ## شروع شود عنوان است، با - فهرست و با > نقل‌قول. **پررنگ** و [پیوند](/shop) هم کار می‌کند.",
                  "Leave an empty line between paragraphs. Start a line with ## for a heading, - for a list or > for a quote. **Bold** and [links](/shop) work too.",
                )}
              />
            </Body>
          </Panel>
          <Panel {...english}>
            <Body text="en">
              <TextField name="title" label={t("عنوان", "Title")} state={state} defaultValue={own(a?.title, fa?.title)} maxLength={120} />
              <TextField name="excerpt" label={t("خلاصه", "Summary")} multiline rows={2} state={state} defaultValue={own(a?.excerpt, fa?.excerpt)} maxLength={300} />
              <TextField name="body" label={t("متن", "Text")} multiline rows={16} state={state} defaultValue={own(a?.body, fa?.body)} />
            </Body>
          </Panel>
        </>
      }
      side={
        <>
          <Panel title={t("انتشار", "Publish")}>
            <Body>
              <Publishing state={state} status={a?.status} />
              <TextField
                name="publishedAt"
                label={t("تاریخ", "Date")}
                {...(lang === "en" && { type: "date" })}
                state={state}
                defaultValue={dayField(lang, a?.publishedAt ?? new Date(today))}
                hint={t("سال، ماه و روز شمسی", "")}
              />
              <SwitchField name="featured" label={t("یادداشت اول", "Lead story")} hint={t("جای یادداشت اول فعلی را می‌گیرد", "Replaces the current one")} state={state} defaultChecked={a?.featured ?? false} />
              <SwitchField name="isSample" label={t("نمونه", "Sample content")} state={state} defaultChecked={a?.isSample ?? false} />
              <CategoryField known={articleCategories} value={a?.category} state={state} />
              <SlugField state={state} slug={a?.slug} />
            </Body>
          </Panel>
          <Cover state={state} row={a} />
        </>
      }
    />
  );
}

export function RecipeForm({ recipe: r, products }: { recipe?: Recipe; products: { slug: string; name: string }[] }) {
  const lang = useLang();
  const t = useTwo();
  const english = useEnglish();
  const [state, action, pending] = useForm(saveRecipe.bind(null, r?.id ?? null));
  const fa = r?.fa;
  return (
    <Frame
      {...{ action, state, pending }}
      back="/admin/recipes"
      save={t("ذخیرهٔ دستور", "Save recipe")}
      main={
        <>
          <Panel title={t("متن فارسی", "Persian text")}>
            <Body text="fa">
              <TextField name="titleFa" label={t("عنوان", "Title")} state={state} defaultValue={fa?.title} maxLength={120} />
              <TextField name="excerptFa" label={t("خلاصه", "Summary")} multiline rows={2} state={state} defaultValue={fa?.excerpt} maxLength={300} />
              <TextField name="servesFa" label={t("برای چند نفر", "Serves")} state={state} defaultValue={fa?.serves} maxLength={60} placeholder="۴ نفر" />
              <TextField name="ingredientsFa" label={t("مواد لازم", "Ingredients")} multiline rows={10} state={state} defaultValue={ingredientsText(fa?.ingredients ?? [])} hint={t("هر کدام در یک خط. خطی که با دونقطه تمام شود یک گروه تازه است، مثل «برای سس:»", "One per line. End a line with a colon to start a group, like «برای سس:»")} />
              <TextField name="stepsFa" label={t("روش پخت", "Steps")} multiline rows={10} state={state} defaultValue={listText(fa?.steps ?? [])} hint={t("هر مرحله در یک خط. شماره‌ها خودشان گذاشته می‌شوند.", "One step per line. They're numbered for you.")} />
              <TextField name="noteFa" label={t("نکته", "Note")} multiline rows={3} optional state={state} defaultValue={fa?.note} maxLength={1000} />
            </Body>
          </Panel>
          <Panel {...english}>
            <Body text="en">
              <TextField name="title" label={t("عنوان", "Title")} state={state} defaultValue={own(r?.title, fa?.title)} maxLength={120} />
              <TextField name="excerpt" label={t("خلاصه", "Summary")} multiline rows={2} state={state} defaultValue={own(r?.excerpt, fa?.excerpt)} maxLength={300} />
              <TextField name="serves" label={t("برای چند نفر", "Serves")} state={state} defaultValue={own(r?.serves, fa?.serves)} maxLength={60} />
              <TextField name="ingredients" label={t("مواد لازم", "Ingredients")} multiline rows={8} state={state} defaultValue={ingredientsText(own(r?.ingredients, fa?.ingredients) ?? [])} />
              <TextField name="steps" label={t("روش پخت", "Steps")} multiline rows={8} state={state} defaultValue={listText(own(r?.steps, fa?.steps) ?? [])} />
              <TextField name="note" label={t("نکته", "Note")} multiline rows={3} state={state} defaultValue={r?.note ?? ""} maxLength={1000} />
            </Body>
          </Panel>
        </>
      }
      side={
        <>
          <Panel title={t("انتشار", "Publish")}>
            <Body>
              <Publishing state={state} status={r?.status} />
              <SwitchField name="featured" label={t("دستور اول", "Featured recipe")} hint={t("جای دستور اول فعلی را می‌گیرد", "Replaces the current one")} state={state} defaultChecked={r?.featured ?? false} />
              <SwitchField name="isSample" label={t("نمونه", "Sample content")} state={state} defaultChecked={r?.isSample ?? false} />
              <CategoryField known={recipeCategories} value={r?.category} state={state} />
              <SelectField
                name="productSlug"
                label={t("عسلش", "Honey to use")}
                state={state}
                defaultValue={r?.productSlug ?? "none"}
                options={[{ value: "none", label: t("هیچ‌کدام", "None") }, ...products.map((p) => ({ value: p.slug, label: p.name }))]}
              />
              <SlugField state={state} slug={r?.slug} />
            </Body>
          </Panel>
          <Panel title={t("زمان و سختی", "Time and difficulty")}>
            <Body>
              <div className="grid grid-cols-2 gap-5">
                <NumberField name="prepMinutes" label={t("آماده‌سازی، دقیقه", "Prep, minutes")} state={state} defaultValue={r?.prepMinutes} />
                <NumberField name="cookMinutes" label={t("پخت، دقیقه", "Cook, minutes")} state={state} defaultValue={r?.cookMinutes ?? 0} />
              </div>
              <SelectField name="difficulty" label={t("سختی", "Difficulty")} state={state} defaultValue={r?.difficulty ?? "Easy"} options={Object.entries(difficulties).map(([value, label]) => ({ value, label: label[lang] }))} />
            </Body>
          </Panel>
          <Cover state={state} row={r} />
        </>
      }
    />
  );
}

export function CategoryForm({ category: c, onSaved }: { category?: typeof categories.$inferSelect; onSaved?: () => void }) {
  const t = useTwo();
  const [state, action, pending] = useForm(async (s, d) => {
    const result = await saveCategory(c?.id ?? null, s, d);
    if (result.ok) onSaved?.();
    return result;
  });
  return (
    <form action={action} noValidate className="grid gap-5">
      <Spoken />
      <div className="empty:hidden">
        <FormNote state={state} />
      </div>
      <div className={cn("grid gap-5", script.fa)}>
        <TextField name="nameFa" label={t("نام", "Name in Persian")} state={state} defaultValue={c?.fa?.name} maxLength={60} />
        <TextField name="descriptionFa" label={t("توضیح", "Description in Persian")} multiline rows={2} optional state={state} defaultValue={c?.fa?.description} maxLength={300} />
      </div>
      <div className={cn("grid gap-5", script.en)}>
        <TextField name="name" label={t("نام انگلیسی", "Name in English")} optional state={state} defaultValue={own(c?.name, c?.fa?.name)} maxLength={60} />
        <TextField name="description" label={t("توضیح انگلیسی", "Description in English")} multiline rows={2} optional state={state} defaultValue={own(c?.description, c?.fa?.description)} maxLength={300} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="slug" label={t("نشانی صفحه", "Address")} latin optional state={state} defaultValue={c?.slug} maxLength={80} />
        <NumberField name="position" label={t("ترتیب", "Position")} state={state} defaultValue={c?.position ?? 10} />
      </div>
      <Submit pending={pending} busy={t("در حال ذخیره", "Saving")} size="default" className="justify-self-start">
        {t("ذخیرهٔ دسته", "Save category")}
      </Submit>
    </form>
  );
}

const StockState = createContext<FormState>({});

/** One size's stock. What was typed stays when the form comes back with a mistake in it. */
export function StockInput({ id, stock, label }: { id: string; stock: number; label: string }) {
  const lang = useLang();
  const { at, errors, values } = use(StockState);
  const name = `stock:${id}`;
  const error = errors?.[name];
  return (
    <>
      <input type="hidden" name={`was:${id}`} value={stock} />
      <Input
        key={`${stock} ${errors ? at : ""}`}
        name={name}
        defaultValue={errors ? values?.[name] : digits(lang, stock)}
        inputMode="numeric"
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className="h-10 px-3.5 text-end tabular-nums"
      />
      {error && (
        <span id={`${name}-error`} className="mt-1 block text-sm whitespace-normal text-destructive">
          <Say>{error}</Say>
        </span>
      )}
    </>
  );
}

export function StockForm({ children }: { children: React.ReactNode }) {
  const t = useTwo();
  const [state, action, pending] = useForm(saveStock);
  return (
    <form action={action} noValidate>
      <Spoken />
      <div className="mb-5 empty:hidden">
        <FormNote state={state} />
      </div>
      <StockState value={state}>{children}</StockState>
      <div className="sticky bottom-0 -mx-5 mt-6 border-t bg-background px-5 py-4 lg:-mx-10 lg:px-10">
        <Submit pending={pending} busy={t("در حال ذخیره", "Saving")} size="default">
          {t("ذخیرهٔ موجودی", "Save stock")}
        </Submit>
      </div>
    </form>
  );
}

export function SettingsForm({ settings: s }: { settings: Settings }) {
  const lang = useLang();
  const t = useTwo();
  const [state, action, pending] = useForm(saveSettings);
  return (
    <form action={action} noValidate className="grid max-w-3xl gap-6">
      <Spoken />
      <div className="empty:hidden">
        <FormNote state={state} />
      </div>
      <Panel title={t("تماس", "Contact")}>
        <Body>
          <TextField name="contactEmail" label={t("ایمیل", "Contact email")} type="email" latin state={state} defaultValue={s.contactEmail} hint={t("پایین هر صفحه، در صفحهٔ تماس و در قوانین دیده می‌شود.", "Shown in the footer, on the contact page and in the policies.")} />
          <TextField name="instagram" label={t("اینستاگرام", "Instagram")} optional type="url" latin placeholder="https://" state={state} defaultValue={s.instagram} hint={t("پیوندها تا نشانی نداشته باشند دیده نمی‌شوند.", "Social links stay hidden until they have an address.")} />
          <TextField name="pinterest" label={t("پینترست", "Pinterest")} optional type="url" latin placeholder="https://" state={state} defaultValue={s.pinterest} />
          <TextField name="facebook" label={t("فیس‌بوک", "Facebook")} optional type="url" latin placeholder="https://" state={state} defaultValue={s.facebook} />
        </Body>
      </Panel>
      <Panel title={t("هزینهٔ ارسال، به تومان", "Shipping, in toman")}>
        <div className="grid gap-5 p-5 sm:grid-cols-3">
          <TextField name="standard" label={t("ارسال معمولی", "Standard")} inputMode="numeric" state={state} defaultValue={number(lang, s.standard)} />
          <TextField name="express" label={t("ارسال سریع", "Express")} inputMode="numeric" state={state} defaultValue={number(lang, s.express)} />
          <TextField name="freeOver" label={t("رایگان از", "Free from")} inputMode="numeric" state={state} defaultValue={number(lang, s.freeOver)} hint={t("با ۰ خاموش می‌شود", "0 turns this off")} />
        </div>
      </Panel>
      <Panel title={t("باز شدن فروشگاه", "Opening")}>
        <Body>
          <SwitchField
            name="sampleNotice"
            label={t("نشان دادن یادداشت نمونه", "Show the sample notice")}
            hint={t("خطی پایین صفحه که می‌گوید محصولات نمونه‌اند. وقتی فروشگاه باز شد خاموشش کنید.", "A line in the footer saying the catalogue is a sample. Turn it off when the shop opens.")}
            state={state}
            defaultChecked={s.sampleNotice}
          />
        </Body>
      </Panel>
      <Submit pending={pending} busy={t("در حال ذخیره", "Saving")} size="default" className="justify-self-start">
        {t("ذخیرهٔ تنظیمات", "Save settings")}
      </Submit>
    </form>
  );
}
