'use client'
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { GithubIcon, Loader, Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { SVGProps } from "react";

export const GoogleIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" {...props}>
        <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.18 3.56-8.65z"
        />
        <path
            fill="#34A853"
            d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3c-1.07.72-2.44 1.14-4.07 1.14-3.13 0-5.78-2.11-6.73-4.95H1.26v3.11A12 12 0 0 0 12 24z"
        />
        <path
            fill="#FBBC05"
            d="M5.27 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.55.36-2.29V6.6H1.26A12 12 0 0 0 0 12c0 1.93.46 3.75 1.26 5.4l4.01-3.11z"
        />
        <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.09 15.24 0 12 0A12 12 0 0 0 1.26 6.6l4.01 3.11C6.22 6.86 8.87 4.75 12 4.75z"
        />
    </svg>
);
export function LoginForm() {


    const router = useRouter();
    const [githubPending, startGithubTransition] = useTransition();
    const [emailPending, startEmailTransition] = useTransition();
    const [googlePending, startGoogleTransition] = useTransition();
    const [email, setEmail] = useState('')

    async function signWithGithub() {
        startGithubTransition(async () => {
            await authClient.signIn.social({
                provider: "github",
                callbackURL: "/",
                fetchOptions: {
                    onSuccess: () => {
                        toast.success('Signed in with Github, you will be redirected...');
                    },
                    onError: () => {
                        toast.error('Internal Server Error');
                    }
                }
            });
        })
    }

    function signInWithEmail() {
        startEmailTransition(async () => {
            await authClient.emailOtp.sendVerificationOtp({
                email: email,
                type: 'sign-in',
                fetchOptions: {
                    onSuccess: () => {
                        toast.success('Email Sent')
                        router.push(`/verify-request?email=${email}`)
                    },
                    onError: () => {
                        toast.error('Error Sending Email')
                    }
                }
            });
        });
    }

    async function signWithGoogle() {
        startGoogleTransition(async () => {
            await authClient.signIn.social({
                provider: "google",
                callbackURL: "/",
                fetchOptions: {
                    onSuccess: () => {
                        toast.success('Signed in with Google, you will be redirected...');
                    },
                    onError: () => {
                        toast.error('Internal Server Error');
                    }
                }
            });
        })
    }




    return (
    <Card>
        <CardHeader>
            <CardTitle className="text-xl">Welcome Back!</CardTitle>
            <CardDescription>Login with your Google or  Email Account</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
            <Button disabled={githubPending} onClick={signWithGithub} className="w-full" variant="outline">
                {githubPending ? (
                    <>
                        <Loader className="size-4 animate-spin" />
                        <span>Loading...</span>
                    </>
                ) : (
                    <>
                        <GithubIcon className="size-4" />
                        Sign in with GitHub
                    </>
                )}
            </Button>

            <Button
                disabled={googlePending}
                onClick={signWithGoogle}
                className="w-full"
                variant="outline"
            >
                {googlePending ? (
                    <>
                        <Loader className="size-4 animate-spin" />
                        <span>Loading...</span>
                    </>
                ) : (
                    <>
                        <GoogleIcon className="size-4" />
                        Sign in with Google
                    </>
                )}
            </Button>

            <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                <span className="relative z-10 bg-card px-2 text-muted-foreground">Or continue with</span>
            </div>

            <div className="grid gap-3">
                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" placeholder="user@example.com" />
                </div>

                <Button onClick={signInWithEmail} disabled={emailPending}>
                    {emailPending ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Loading...</span>
                        </>
                    ) : (
                        <>
                            <Send className="size-4" />
                            <span>Continue with Email</span>
                        </>
                    )}
                </Button>
            </div>
        </CardContent>
    </Card>
    )
}