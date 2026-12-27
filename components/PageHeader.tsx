/** The opening of every inner page: the Kannada name, the English title, one line. */
export default function PageHeader({
  kn,
  title,
  children,
}: {
  kn: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="max-w-3xl mx-auto px-6 text-center mb-10 md:mb-14">
      <p lang="kn" className="font-serif text-2xl md:text-3xl text-vermillion leading-normal">{kn}</p>
      <h1 className="font-serif text-[2.6rem] md:text-6xl text-foreground leading-[1.05] tracking-[-0.015em] mt-3">{title}</h1>
      {children && (
        <p className="mt-4 md:mt-5 text-base md:text-lg text-gray-600 leading-relaxed max-w-[34rem] mx-auto text-pretty">{children}</p>
      )}
    </header>
  );
}
