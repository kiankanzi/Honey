import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/admin/actions";
import { AdminHeader, Nothing, Panel, Tag } from "@/components/admin/bits";
import { Stars } from "@/components/store/stars";
import { setReviewStatus } from "@/lib/actions/admin";
import { listReviews } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { shortDate } from "@/lib/format";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsPage() {
  await requireAdmin();
  const rows = await listReviews();
  return (
    <>
      <AdminHeader title="Reviews" note="Only paying customers can write one, and none shows until you approve it." />
      <Panel>
        {rows.length ? (
          <ul className="divide-y">
            {rows.map(({ review: r, product, slug, author }) => (
              <li key={r.id} className="flex flex-wrap items-start gap-x-8 gap-y-4 px-5 py-5">
                <div className="min-w-64 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <Stars average={r.rating} />
                    <Tag tone={r.status === "pending" ? "wait" : r.status === "approved" ? "go" : "off"}>
                      {r.status === "pending" ? "To check" : r.status === "approved" ? "Approved" : "Rejected"}
                    </Tag>
                  </div>
                  <p className="mt-2 font-medium">{r.title}</p>
                  <p className="mt-1 max-w-[70ch] whitespace-pre-wrap">{r.body}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {author ?? "Deleted account"} on{" "}
                    {slug ? (
                      <Link href={`/shop/${slug}`} className="textlink">
                        {product}
                      </Link>
                    ) : (
                      "a deleted product"
                    )}
                    , {shortDate(r.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {r.status !== "approved" && <ActionButton action={setReviewStatus.bind(null, r.id, "approved")}>Approve</ActionButton>}
                  {r.status !== "rejected" && <ActionButton variant="ghost" action={setReviewStatus.bind(null, r.id, "rejected")}>Reject</ActionButton>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing>No reviews yet.</Nothing>
        )}
      </Panel>
    </>
  );
}
