'use client'

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect, useState } from "react";

interface featureProps {
  title: string;
  description: string;
  icon: string;
}

const features: featureProps[] = [
  {
    title: "Comprehensive Courses",
    description: "Access a wide range of carefully curated courses designed by industry experts",
    icon: '/brain.svg'
  },
  {
    title: "Interactive Learning",
    description: "Engage with interactive content, quizzes, and assignments to enhance your learning experience",
    icon: '/idea.svg',
  },
  {
    title: "Progress Tracking",
    description: "Monitor your progress and achievements with detailed analytics and personalized dashboards.",
    icon: '/progress.svg',
  },
  {
    title: "Achieve Target",
    description: "Developed in such a way to achieve your goals on time",
    icon: "/trophy.svg",
  }
]

export default function Home() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  async function signOut() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push('/');
          toast.success("Signed out successfully")
        }
      }
    });
  }

  const [mounted, setMounted] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [cursorVisible, setCursorVisible] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null); // For mobile taps
  const fullText = "Discover a new way to learn with our modern, interactive Learning Management System. Access high-quality courses anytime, anywhere.";

  useEffect(() => {
    setMounted(true); 
  }, []);

  useEffect(() => {
    if (!mounted) return;

    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText(fullText.slice(0, index + 1));
      index++;
      if (index >= fullText.length) {
        clearInterval(interval);
        setTimeout(() => setCursorVisible(false), 1000);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [mounted]);

  if (!mounted) return null; 

  return (
    <>
      <section className="relative py-20">
        <div className="flex flex-col items-center text-center space-y-8">
          <Badge variant="outline">
            The Future of Online Education
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Elevate your Learning Journey
          </h1>
          <p className="max-w-[700px] text-muted-foreground md:text-xl leading-relaxed">
            {displayedText}
            {cursorVisible && <span className="border-r-2 border-primary ml-1 animate-blink" />}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <Link href="/courses" className={buttonVariants({ size: "lg" })}>
              Explore Courses
            </Link>

            <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => {
          const isActive = activeIndex === index;
          return (
            <Card
              key={index}
              onClick={() => setActiveIndex(isActive ? null : index)}
              className={`group relative overflow-hidden border transition-all duration-300 cursor-pointer
                hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(59,130,246,0.35)]
                ${isActive ? "-translate-y-2 shadow-[0_0_30px_rgba(59,130,246,0.35)]" : ""}`}
            >
              <CardHeader className="flex flex-col items-center text-center space-y-3">
                <div
                  className={`p-3 rounded-xl bg-muted transition-all duration-300
                    group-hover:bg-primary/10 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.6)]
                    ${isActive ? "bg-primary/10 shadow-[0_0_20px_rgba(59,130,246,0.6)]" : ""}`}
                >
                  <Image
                    src={feature.icon}
                    alt={feature.title}
                    width={50}
                    height={50}
                    className={`transition-transform duration-300 group-hover:scale-110 ${isActive ? "scale-110" : ""}`}
                  />
                </div>
                <CardTitle
                  className={`text-lg font-semibold transition-colors duration-300 group-hover:text-primary ${isActive ? "text-primary" : ""}`}
                >
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-center text-sm leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
              <div
                className={`absolute inset-0 opacity-0 transition duration-500 pointer-events-none bg-gradient-to-r from-primary/10 via-transparent to-primary/10 blur-2xl
                  ${isActive ? "opacity-100" : ""} group-hover:opacity-100`}
              />
            </Card>
          )
        })}
      </section>

      <style jsx>{`
        @keyframes blink {
          0%, 50%, 100% { border-color: hsl(var(--primary)); }
          25%, 75% { border-color: transparent; }
        }
        .animate-blink {
          animation: blink 1s step-end infinite;
        }
      `}</style>
    </>
  )
}