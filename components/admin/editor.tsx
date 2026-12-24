"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormNote, Submit, TextField } from "@/components/store/form";
import { Button } from "@/components/ui/button";
import { saveArticle, saveCategory, saveProduct, saveRecipe, saveSettings, saveStock } from "@/lib/actions/admin";
import { ingredientsText, listText, specsText } from "@/lib/admin/schemas";
import type { articles, categories, products, recipes, variants } from "@/lib/db/schema";
import type { Settings } from "@/lib/settings";
import type { FormState } from "@/lib/validation";
import { Panel } from "./bits";
import { CoverField, ImagesField, SelectField, SwitchField, VariantsField } from "./fields";

type Product = typeof products.$inferSelect & { variants: (typeof variants.$inferSelect)[] };
type Article = typeof articles.$inferSelect;
type Recipe = typeof recipes.$inferSelect;

const useForm = (action: (s: FormState, d: FormData) => Promise<FormState>) => useActionState<FormState, FormData>(action, {});

function Frame({
  action,
  state,
  pending,
  back,
  what,
  main,
  side,
}: {
  action: (d: FormData) => void;
  state: FormState;
  pending: boolean;
  back: string;
  what: string;
  main: React.ReactNode;
  side: React.ReactNode;
}) {
  return (
    <form action={action} noValidate className="grid gap-6">
      <div className="empty:hidden">
        <FormNote state={state} />
      </div>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid grid-cols-1 gap-6">{main}</div>
        <div className="grid grid-cols-1 gap-6">{side}</div>
      </div>
      <div className="sticky bottom-0 z-10 -mx-5 flex gap-2.5 border-t bg-background px-5 py-4 lg:-mx-10 lg:px-10">
        <Submit pending={pending} busy="Saving" size="default">
          Save {what}
        </Submit>
        <Button asChild variant="outline">
          <Link href={back}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

const Body = ({ children }: { children: React.ReactNode }) => <div className="grid gap-5 p-5">{children}</div>;
const slugHint = "The end of the web address. Leave empty to make one from the name.";

export function ProductForm({ product, categories }: { product?: Product; categories: { id: string; name: string }[] }) {
  const [state, action, pending] = useForm(saveProduct.bind(null, product?.id ?? null));
  const p = product;
  return (
    <Frame
      {...{ action, state, pending }}
      back="/admin/products"
      what="product"
      main={
        <>
          <Panel title="Basics">
            <Body>
              <TextField name="name" label="Name" state={state} defaultValue={p?.name} maxLength={80} />
              <TextField name="summary" label="Short description" state={state} defaultValue={p?.summary} maxLength={160} hint="One line, shown on cards and in search results." />
              <TextField name="description" label="Description" multiline rows={7} state={state} defaultValue={p?.description} hint="The first paragraph is shown large. Leave an empty line between paragraphs." />
            </Body>
          </Panel>
          <Panel title="Sizes, prices and stock">
            <Body>
              <VariantsField initial={p?.variants ?? []} state={state} />
            </Body>
          </Panel>
          <Panel title="Images">
            <Body>
              <ImagesField initial={p?.images ?? []} state={state} />
            </Body>
          </Panel>
          <Panel title="Details">
            <Body>
              <div className="grid gap-5 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <TextField name="pfund" label="Colour, mm" inputMode="numeric" optional state={state} defaultValue={p?.pfund ?? ""} hint="Pfund scale, 0 to 140" />
                <TextField name="tasting" label="Tastes of" optional state={state} defaultValue={p?.tasting ?? ""} />
              </div>
              <TextField name="origin" label="Origin and harvest" multiline rows={3} optional state={state} defaultValue={p?.origin} />
              <TextField name="storage" label="Storage" multiline rows={3} optional state={state} defaultValue={p?.storage} />
              <TextField name="specs" label="Specifications" multiline rows={5} optional state={state} defaultValue={specsText(p?.specs ?? [])} hint="One per line, like Harvest: July" />
              <TextField name="contents" label="What's inside" multiline rows={4} optional state={state} defaultValue={listText(p?.contents ?? [])} hint="For sets. One item per line." />
            </Body>
          </Panel>
        </>
      }
      side={
        <>
          <Panel title="Visibility">
            <Body>
              <SelectField name="status" label="Status" state={state} defaultValue={p?.status ?? "draft"} options={[{ value: "active", label: "On sale" }, { value: "draft", label: "Hidden" }]} />
              <SwitchField name="isSeasonal" label="Seasonal" hint="Features it on the home page" state={state} defaultChecked={p?.isSeasonal ?? false} />
              <SwitchField name="isSample" label="Sample listing" hint="Tells visitors the details aren't verified" state={state} defaultChecked={p?.isSample ?? false} />
            </Body>
          </Panel>
          <Panel title="Organise">
            <Body>
              <SelectField name="categoryId" label="Category" state={state} defaultValue={p?.categoryId} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
              <TextField name="rank" label="Position" inputMode="numeric" state={state} defaultValue={p?.rank ?? 100} hint="Lower comes first until sales decide the order." />
              <TextField name="slug" label="Address" optional state={state} defaultValue={p?.slug} hint={slugHint} />
            </Body>
          </Panel>
        </>
      }
    />
  );
}

export function ArticleForm({ article: a, today }: { article?: Article; today: string }) {
  const [state, action, pending] = useForm(saveArticle.bind(null, a?.id ?? null));
  return (
    <Frame
      {...{ action, state, pending }}
      back="/admin/articles"
      what="article"
      main={
        <Panel title="Article">
          <Body>
            <TextField name="title" label="Title" state={state} defaultValue={a?.title} maxLength={120} />
            <TextField name="excerpt" label="Summary" multiline rows={2} state={state} defaultValue={a?.excerpt} maxLength={300} />
            <TextField name="body" label="Text" multiline rows={22} state={state} defaultValue={a?.body} hint="Leave an empty line between paragraphs. Start a line with ## for a heading, - for a list or > for a quote. **Bold** and [links](/shop) work too." />
          </Body>
        </Panel>
      }
      side={
        <>
          <Panel title="Publish">
            <Body>
              <SelectField name="status" label="Status" state={state} defaultValue={a?.status ?? "draft"} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />
              <TextField name="publishedAt" label="Date" type="date" state={state} defaultValue={a ? a.publishedAt.toISOString().slice(0, 10) : today} />
              <SwitchField name="featured" label="Lead story" hint="Replaces the current one" state={state} defaultChecked={a?.featured ?? false} />
              <SwitchField name="isSample" label="Sample content" state={state} defaultChecked={a?.isSample ?? false} />
              <TextField name="category" label="Category" state={state} defaultValue={a?.category} hint="For example Tasting, Keeping or Beekeeping" />
              <TextField name="slug" label="Address" optional state={state} defaultValue={a?.slug} hint={slugHint} />
            </Body>
          </Panel>
          <Panel title="Cover image">
            <Body>
              <CoverField initial={a?.cover} state={state} />
              <TextField name="coverAlt" label="What does it show?" state={state} defaultValue={a?.cover.alt} />
            </Body>
          </Panel>
        </>
      }
    />
  );
}

export function RecipeForm({ recipe: r, products }: { recipe?: Recipe; products: { slug: string; name: string }[] }) {
  const [state, action, pending] = useForm(saveRecipe.bind(null, r?.id ?? null));
  return (
    <Frame
      {...{ action, state, pending }}
      back="/admin/recipes"
      what="recipe"
      main={
        <>
          <Panel title="Recipe">
            <Body>
              <TextField name="title" label="Title" state={state} defaultValue={r?.title} maxLength={120} />
              <TextField name="excerpt" label="Summary" multiline rows={2} state={state} defaultValue={r?.excerpt} maxLength={300} />
              <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
                <TextField name="prepMinutes" label="Prep, minutes" inputMode="numeric" state={state} defaultValue={r?.prepMinutes} />
                <TextField name="cookMinutes" label="Cook, minutes" inputMode="numeric" state={state} defaultValue={r?.cookMinutes ?? 0} />
                <TextField name="serves" label="Serves" state={state} defaultValue={r?.serves} />
                <SelectField name="difficulty" label="Difficulty" state={state} defaultValue={r?.difficulty ?? "Easy"} options={["Easy", "Medium", "Involved"].map((v) => ({ value: v, label: v }))} />
              </div>
            </Body>
          </Panel>
          <Panel title="Ingredients and method">
            <Body>
              <TextField name="ingredients" label="Ingredients" multiline rows={10} state={state} defaultValue={ingredientsText(r?.ingredients ?? [])} hint="One per line. End a line with a colon to start a group, like For the dressing:" />
              <TextField name="steps" label="Steps" multiline rows={10} state={state} defaultValue={listText(r?.steps ?? [])} hint="One step per line. They're numbered for you." />
              <TextField name="note" label="Note" multiline rows={3} optional state={state} defaultValue={r?.note ?? ""} />
            </Body>
          </Panel>
        </>
      }
      side={
        <>
          <Panel title="Publish">
            <Body>
              <SelectField name="status" label="Status" state={state} defaultValue={r?.status ?? "draft"} options={[{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }]} />
              <SwitchField name="featured" label="Featured recipe" hint="Replaces the current one" state={state} defaultChecked={r?.featured ?? false} />
              <SwitchField name="isSample" label="Sample content" state={state} defaultChecked={r?.isSample ?? false} />
              <TextField name="category" label="Category" state={state} defaultValue={r?.category} hint="For example Breakfast, Mains or Baking" />
              <SelectField name="productSlug" label="Honey to use" state={state} defaultValue={r?.productSlug ?? "none"} options={[{ value: "none", label: "None" }, ...products.map((p) => ({ value: p.slug, label: p.name }))]} />
              <TextField name="slug" label="Address" optional state={state} defaultValue={r?.slug} hint={slugHint} />
            </Body>
          </Panel>
          <Panel title="Cover image">
            <Body>
              <CoverField initial={r?.cover} state={state} />
              <TextField name="coverAlt" label="What does it show?" state={state} defaultValue={r?.cover.alt} />
            </Body>
          </Panel>
        </>
      }
    />
  );
}

export function CategoryForm({ category: c, onSaved }: { category?: typeof categories.$inferSelect; onSaved?: () => void }) {
  const [state, action, pending] = useForm(async (s, d) => {
    const result = await saveCategory(c?.id ?? null, s, d);
    if (result.ok) onSaved?.();
    return result;
  });
  return (
    <form action={action} noValidate className="grid gap-5">
      <FormNote state={state} />
      <TextField name="name" label="Name" state={state} defaultValue={c?.name} />
      <TextField name="description" label="Description" multiline rows={2} optional state={state} defaultValue={c?.description} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="slug" label="Address" optional state={state} defaultValue={c?.slug} />
        <TextField name="position" label="Position" inputMode="numeric" state={state} defaultValue={c?.position ?? 10} />
      </div>
      <Submit pending={pending} busy="Saving" size="default" className="justify-self-start">
        Save category
      </Submit>
    </form>
  );
}

export function StockForm({ children }: { children: React.ReactNode }) {
  const [state, action, pending] = useForm(saveStock);
  return (
    <form action={action} noValidate>
      <div className="mb-5 empty:hidden">
        <FormNote state={state} />
      </div>
      {children}
      <div className="sticky bottom-0 -mx-5 mt-6 border-t bg-background px-5 py-4 lg:-mx-10 lg:px-10">
        <Submit pending={pending} busy="Saving" size="default">
          Save stock
        </Submit>
      </div>
    </form>
  );
}

export function SettingsForm({ settings: s }: { settings: Settings }) {
  const [state, action, pending] = useForm(saveSettings);
  const dollars = (cents: number) => (cents / 100).toFixed(2);
  return (
    <form action={action} noValidate className="grid max-w-3xl gap-6">
      <div className="empty:hidden">
        <FormNote state={state} />
      </div>
      <Panel title="Contact">
        <Body>
          <TextField name="contactEmail" label="Contact email" type="email" state={state} defaultValue={s.contactEmail} hint="Shown in the footer, on the contact page and in the policies." />
          <TextField name="instagram" label="Instagram" optional type="url" placeholder="https://" state={state} defaultValue={s.instagram} hint="Social links stay hidden until they have an address." />
          <TextField name="pinterest" label="Pinterest" optional type="url" placeholder="https://" state={state} defaultValue={s.pinterest} />
          <TextField name="facebook" label="Facebook" optional type="url" placeholder="https://" state={state} defaultValue={s.facebook} />
        </Body>
      </Panel>
      <Panel title="Shipping, in dollars">
        <div className="grid gap-5 p-5 sm:grid-cols-3">
          <TextField name="standard" label="Standard" inputMode="decimal" state={state} defaultValue={dollars(s.standardCents)} />
          <TextField name="express" label="Express" inputMode="decimal" state={state} defaultValue={dollars(s.expressCents)} />
          <TextField name="freeOver" label="Free from" inputMode="decimal" state={state} defaultValue={dollars(s.freeOverCents)} hint="0 turns this off" />
        </div>
      </Panel>
      <Panel title="Opening">
        <Body>
          <SwitchField name="sampleNotice" label="Show the sample notice" hint="A line in the footer saying the catalogue is a sample. Turn it off when the shop opens." state={state} defaultChecked={s.sampleNotice} />
        </Body>
      </Panel>
      <Submit pending={pending} busy="Saving" size="default" className="justify-self-start">
        Save settings
      </Submit>
    </form>
  );
}
