import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { BookMarked, ClipboardClock, Contact, Star } from "lucide-react";
import Link from "next/link";

const highlights = [
  {
    icon: ClipboardClock,
    title: "Schedule a lesson",
    link: "/schedule",
    style:
      "border-yellow-200/80 bg-[linear-gradient(135deg,#fef3c7_0%,#fdba74_100%)] dark:border-yellow-500/20 dark:bg-[linear-gradient(135deg,rgba(242,150,19,1),rgba(184,88,1,0.24))]",
  },
  {
    icon: Star,
    title: "Customers reviews",
    link: "/review",
    style:
      "border-sky-200/80 bg-[linear-gradient(135deg,#e0f2fe_0%,#bfdbfe_100%)] dark:border-sky-500/20 dark:bg-[linear-gradient(135deg,rgba(231,48,120,1),rgba(192,18,113,0.18))]",
  },
  {
    icon: BookMarked,
    title: "My learning",
    link: "/learning",
    style:
      "border-emerald-200/80 bg-[linear-gradient(135deg,#dcfce7_0%,#bbf7d0_100%)] dark:border-emerald-500/20 dark:bg-[linear-gradient(135deg,rgba(35,206,161,1),rgba(14,132,116,0.18))]",
  },
  {
    icon: Contact,
    title: "Contact a teacher",
    link: "/contact",
    style:
      "border-fuchsia-200/80 bg-[linear-gradient(135deg,#fae8ff_0%,#e9d5ff_100%)] dark:border-fuchsia-500/20 dark:bg-[linear-gradient(135deg,rgba(26,183,224,1),rgba(14,120,182,0.18))]",
  },
];
export default function CardsDisplay() {
  return (
    <section id="fonctionnalites" className="mt-20 grid gap-5 lg:grid-cols-4">
      {highlights.map((item) => {
        const Icon = item.icon;

        return (
          <Link key={item.title} href={item.link}>
            <Card
              className={cn(
                "flex rounded-[2rem] py-0 backdrop-blur",
                item.style,
              )}
            >
              <CardHeader className="px-6 pt-6 items-center justify-center">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-white/70 text-slate-900 shadow-sm dark:bg-slate-950/35 dark:text-white">
                  <Icon className="size-5" />
                </div>
              </CardHeader>
              <CardTitle className="p-5 pt-3 text-center text-xl text-slate-950 dark:text-white">
                {item.title}
              </CardTitle>
            </Card>
          </Link>
        );
      })}
    </section>
  );
}
