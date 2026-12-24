import logoDarkLarge from "@/public/sourcier_logo_dark_large.png";
import logoLightLarge from "@/public/sourcier_logo_light_large.png";
import logoDarkSmall from "@/public/sourcier_logo_dark_small.png";
import logoLightSmall from "@/public/sourcier_logo_light_small.png";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface SourcierLogoProps {
    className?: string;
    size?: "small" | "large";
}

export const SourcierLogo = ({ className, size = "large" }: SourcierLogoProps) => {
    return (
        <>
            <Image
                src={size === "large" ? logoDarkLarge : logoDarkSmall}
                className={cn("h-16 w-auto hidden dark:block", className)}
                alt={"Sourcier logo"}
                priority={true}
            />
            <Image
                src={size === "large" ? logoLightLarge : logoLightSmall}
                className={cn("h-16 w-auto block dark:hidden", className)}
                alt={"Sourcier logo"}
                priority={true}
            />
        </>
    )
}