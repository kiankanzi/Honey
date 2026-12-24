import type { Metadata } from "next";
import { ActionButton, DeleteButton } from "@/components/admin/actions";
import { AdminHeader, Nothing, Panel, Tag } from "@/components/admin/bits";
import { deleteMessage, deleteSubscriber, setMessageStatus } from "@/lib/actions/admin";
import { listMessages, listSubscribers } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { plural, shortDate } from "@/lib/format";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireAdmin();
  const [messages, subscribers] = await Promise.all([listMessages(), listSubscribers()]);
  return (
    <>
      <AdminHeader title="Messages" note="From the contact form. Nothing is emailed to you yet, so check here." />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel>
          {messages.length ? (
            <ul className="divide-y">
              {messages.map((m) => (
                <li key={m.id} className="px-5 py-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-medium">{m.name}</p>
                    <a href={`mailto:${m.email}`} className="textlink text-sm break-all">
                      {m.email}
                    </a>
                    <Tag tone={m.status === "new" ? "wait" : "off"}>{m.status === "new" ? "New" : "Done"}</Tag>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {m.topic}, {shortDate(m.createdAt)}
                  </p>
                  <p className="mt-3 max-w-[70ch] break-words whitespace-pre-wrap">{m.body}</p>
                  <div className="mt-4 flex gap-2">
                    <ActionButton action={setMessageStatus.bind(null, m.id, m.status === "new" ? "done" : "new")}>
                      {m.status === "new" ? "Mark as done" : "Mark as new"}
                    </ActionButton>
                    <DeleteButton what={`the message from ${m.name}`} detail="It can't be brought back." action={deleteMessage.bind(null, m.id)} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Nothing>No messages yet.</Nothing>
          )}
        </Panel>
        <Panel title={`Newsletter, ${plural(subscribers.length, "address", "addresses")}`}>
          {subscribers.length ? (
            <ul className="max-h-[32rem] divide-y overflow-y-auto">
              {subscribers.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2 ps-5 pe-2 text-sm">
                  <span className="break-all">{s.email}</span>
                  <DeleteButton label="Remove" what={s.email} detail="They won't be on the list any more." action={deleteSubscriber.bind(null, s.id)} />
                </li>
              ))}
            </ul>
          ) : (
            <Nothing>Nobody has signed up yet.</Nothing>
          )}
        </Panel>
      </div>
    </>
  );
}
