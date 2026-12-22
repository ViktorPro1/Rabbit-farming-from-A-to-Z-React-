import type { Session } from "@supabase/supabase-js";
import Hero from "../components/Hero/Hero";
import SectionCards from "../components/SectionCards/SectionCards";
import LeadMagnetWidget from "../components/LeadMagnet/LeadMagnetWidget";

// Додано: session передається в SectionCards для плитки обліку
const Home = ({ session = null }: { session?: Session | null }) => {
  return (
    <main>
      <Hero />
      <SectionCards session={session} />

      <LeadMagnetWidget />
    </main>
  );
};

export default Home;
