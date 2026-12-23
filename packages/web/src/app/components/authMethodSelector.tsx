'use client';

import { CredentialsForm } from "@/app/login/components/credentialsForm";
import Link from "next/link";
import { useIdentityProviders } from "@/features/auth/useIdentityProviders";

interface AuthMethodSelectorProps {
    callbackUrl?: string;
    context: "login" | "signup";
}

export const AuthMethodSelector = ({
    callbackUrl,
    context,
}: AuthMethodSelectorProps) => {
    const providers = useIdentityProviders();

    const hasCredentials = providers.some(p => p.type === "credentials");

    if (!hasCredentials) {
        return (
            <div className="flex flex-col items-center justify-center w-full gap-2">
                <p className="text-center font-medium">No authentication methods available. Please contact your administrator to configure authentication.</p>
                <Link href="https://github.com/uncycler/sourcier/blob/main/docs/docs/configuration/auth/authentication.mdx" target="_blank" rel="noopener" className="text-link hover:underline">Learn more</Link>
            </div>
        )
    }

    return <CredentialsForm callbackUrl={callbackUrl} context={context} />;
};
