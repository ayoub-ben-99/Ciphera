import { AnimatedText } from "./AnimatedText";

export function PageHeading({
  number,
  section,
  title,
  description,
}: {
  number: string;
  section: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-heading reveal mb-9 max-w-[690px] [&_h1]:my-3 [&_h1]:text-[32px] [&_h1]:font-normal [&_h1]:leading-snug [&_h1]:tracking-tight sm:[&_h1]:text-5xl [&_p]:text-[15px] [&_p]:leading-relaxed [&_p]:text-neutral-500 dark:[&_p]:text-neutral-400">
      <span className="eyebrow text-[11px] font-semibold tracking-wider text-neutral-500 dark:text-neutral-400">
        {number} / {section}
      </span>
      <h1>
        <AnimatedText text={title} />
      </h1>
      <p>{description}</p>
    </div>
  );
}
