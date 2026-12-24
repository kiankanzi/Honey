import Link from "next/link";
import { AdminHeader } from "@/components/admin/bits";
import { Button } from "@/components/ui/button";

/** An order, product or story that was deleted, or a mistyped address. */
export default function AdminNotFound() {
  return (
    <>
      <AdminHeader title="This isn’t here any more" note="It may have been deleted, or the address has a typo." />
      <Button asChild>
        <Link href="/admin">Go to the overview</Link>
      </Button>
    </>
  );
}
