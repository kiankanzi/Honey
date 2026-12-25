import { ActionButton, DeleteButton } from "@/components/admin/actions";
import { AdminHeader, Latin, Nothing, Panel, Tag } from "@/components/admin/bits";
import { deleteMessage, deleteSubscriber, setMessageStatus } from "@/lib/actions/admin";
import { listMessages, listSubscribers } from "@/lib/admin/data";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { count, shortDate } from "@/lib/format";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("پیام‌ها", "Messages");

/** The topics of the contact form, which are kept in English. */
const topicFa: Record<string, string> = {
  "An order": "یک سفارش",
  "A product": "یک محصول",
  Wholesale: "خرید عمده",
  "Something else": "موضوعی دیگر",
};

export default async function MessagesPage() {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const [messages, subscribers] = await Promise.all([listMessages(), listSubscribers()]);
  return (
    <>
      <AdminHeader title={t("پیام‌ها", "Messages")} note={t("از فرم تماس. هنوز چیزی برایتان ایمیل نمی‌شود، پس به اینجا سر بزنید.", "From the contact form. Nothing is emailed to you yet, so check here.")} />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel>
          {messages.length ? (
            <ul className="divide-y">
              {messages.map((m) => (
                <li key={m.id} className="px-5 py-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-medium">{m.name}</p>
                    <a href={`mailto:${m.email}`} className="textlink text-sm">
                      <Latin className="break-all">{m.email}</Latin>
                    </a>
                    <Tag tone={m.status === "new" ? "wait" : "off"}>{m.status === "new" ? t("تازه", "New") : t("رسیدگی شد", "Done")}</Tag>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t(topicFa[m.topic] ?? m.topic, m.topic)}
                    {t("،", ",")} {shortDate(lang, m.createdAt)}
                  </p>
                  <p dir="auto" className="mt-3 max-w-[70ch] break-words whitespace-pre-wrap">
                    {m.body}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <ActionButton action={setMessageStatus.bind(null, lang, m.id, m.status === "new" ? "done" : "new")}>
                      {m.status === "new" ? t("رسیدگی شد", "Mark as done") : t("دوباره تازه شود", "Mark as new")}
                    </ActionButton>
                    <DeleteButton what={t(`پیام ${m.name}`, `the message from ${m.name}`)} detail={t("دیگر برنمی‌گردد.", "It can't be brought back.")} action={deleteMessage.bind(null, lang, m.id)} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Nothing>{t("هنوز پیامی نیست.", "No messages yet.")}</Nothing>
          )}
        </Panel>
        <Panel title={t(`خبرنامه، ${count(lang, subscribers.length, "نشانی", "address")}`, `Newsletter, ${count(lang, subscribers.length, "نشانی", "address", "addresses")}`)}>
          {subscribers.length ? (
            <ul className="max-h-[32rem] divide-y overflow-y-auto">
              {subscribers.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2 ps-5 pe-2 text-sm">
                  <Latin className="break-all">{s.email}</Latin>
                  <DeleteButton what={s.email} detail={t("دیگر در فهرست نخواهد بود.", "They won't be on the list any more.")} action={deleteSubscriber.bind(null, lang, s.id)} />
                </li>
              ))}
            </ul>
          ) : (
            <Nothing>{t("هنوز کسی عضو نشده است.", "Nobody has signed up yet.")}</Nothing>
          )}
        </Panel>
      </div>
    </>
  );
}
