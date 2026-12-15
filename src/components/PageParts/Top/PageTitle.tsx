type PageTitleProps = {
  children: React.ReactNode;
  className: string;
};

export default function PageTitle({ children, className }: PageTitleProps) {
  return (
    <h1
      className={`mb-3 shrink-0 px-3 text-center font-pressStart2P leading-pixel text-pretty sm:mb-4 sm:px-4 md:mb-6 ${className}`}
    >
      {children}
    </h1>
  );
}
