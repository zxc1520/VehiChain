import Navbar from '@/app/components/Navbar';
import Hero from './components/landing/Hero';
import HowItWorks from '@/app/components/landing/HowItWorks';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
      </main>
      <footer className="border-t border-[#262d36] px-5 py-8 text-center text-sm text-[#8b95a3]">
        VehiChain runs on the Sepolia testnet. ETH on this network has no real-world value.
      </footer>
    </>
  );
}