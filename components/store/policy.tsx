import { PageHeader } from "./page-header";
import { Prose } from "./prose";

export function Policy({ title, text }: { title: string; text: string }) {
  return (
    <>
      <PageHeader title={title}>
        <p className="text-base">Draft. This needs a legal review before the shop opens.</p>
      </PageHeader>
      <div className="shell pb-20 md:pb-28">
        <Prose text={text} className="max-w-[44rem] border-t pt-8 text-base! md:text-lg!" />
      </div>
    </>
  );
}
