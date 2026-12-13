"use client"

import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';

function Logo() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="size-7"
            fill="none"
            stroke="#f5a524"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect x="1.5" y="1.5" width="21" height="21" rx="6" stroke="#262d36" />
            <path d="M6.5 8l5.5 9 5.5-9" />
        </svg>
    );
}

export default function Navbar() {
    return (
        <header className="sticky top-0 z-40 border-b border-[#262d36] bg-[#0e1217]/85 backdrop-blur">
            <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
                <Link
                    href="/" 
                    className="flex items-center gap-2 text-lg font-semibold tracking-tight"
                >
                    <Logo />
                    VehiChain
                </Link>
                <div className="hidden items-center gap-8 text-sm text-[#8b95a3] md:flex">
                    <Link href="/#cara-kerja" className="hover:text-[#e6eaf0]">
                        How it Works
                    </Link>
                    <Link href="/register" className="hover:text-[#e6eaf0]">
                        Register as a Partner
                    </Link>
                </div>

                <ConnectButton 
                    showBalance={false}
                    chainStatus="icon"
                    accountStatus={{ smallScreen: "avatar", largeScreen: "full" }} 
                />
            </nav>
        </header>
    );
}