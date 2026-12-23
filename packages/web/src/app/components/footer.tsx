import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function Footer() {
    return (
        <footer className="w-full mt-auto py-4 flex flex-row justify-center items-center gap-4">
        <Link href="https://github.com/uncycler/sourcier" className="text-gray-400 text-sm hover:underline">About</Link>
        <Separator orientation="vertical" className="h-4" />
        <Link href="https://github.com/uncycler/sourcier/tree/main/docs" className="text-gray-400 text-sm hover:underline">Docs</Link>
        <Separator orientation="vertical" className="h-4" />
        <Link href="https://github.com/uncycler/sourcier" className="text-gray-400 text-sm hover:underline">Security</Link>
        <Separator orientation="vertical" className="h-4" />
        <Link href="https://github.com/uncycler/sourcier/issues" target="_blank" className="text-gray-400 text-sm hover:underline">Contact Us</Link>
    </footer>
    )
}