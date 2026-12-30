import { notFound } from "next/navigation";

// Any address under a language that matches no page lands here, so the visitor sees the site's own
// "page not found" (with the menu) and the answer is a real 404.
export const dynamic = "force-dynamic";

export default function UnknownPage() {
  notFound();
}
