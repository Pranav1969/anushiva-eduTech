import MobileNav from "../components/MobileNav";

export default function CurrentAffairsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <MobileNav />
    </>
  );
}
