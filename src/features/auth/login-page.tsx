import { AuthenticationForm } from "./components/authentication-form";
import {
  Building2,
  ShieldCheck,
  ArrowRight,
  FileCheck2,
  Globe2,
} from "lucide-react";

export function LoginPage() {
  return (
    <main className="min-h-screen bg-background lg:grid lg:grid-cols-[46%_54%]">
      {/* Brand panel */}
      <section className="relative hidden min-h-screen flex-col overflow-hidden bg-sidebar p-12 text-white lg:flex xl:p-16">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 100% 100%, rgba(181,139,69,0.24), transparent 60%)",
          }}
        />

        <header className="relative flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
            <Building2 size={30} strokeWidth={1.5} />
          </div>

          <div>
            <p className="text-xl font-semibold tracking-tight">Hokimlik</p>
            <p className="mt-0.5 text-sm text-slate-300">
              Ijro monitoringi tizimi
            </p>
          </div>
        </header>

        <div className="relative my-auto max-w-xl py-16">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Topshiriqdan
            <span className="block text-[#d9bd81]">yakuniy ijrogacha.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-slate-300">
            Tuman hokimligi topshiriqlari, elektron hujjatlar va ijro intizomini
            yagona axborot tizimida boshqarish.
          </p>

          <div className="mt-10 rounded-2xl border border-white/15 bg-white/5 p-5">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <FileCheck2 size={21} className="text-[#d9bd81]" />
              <span className="text-sm font-medium">
                Topshiriqning imzo zanjiri
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center">
              {["Ijro", "Zam imzosi", "Yakuniy imzo"].map((step, index) => (
                <div key={step} className="flex items-center gap-3">
                  {index > 0 && (
                    <ArrowRight
                      size={15}
                      className="hidden text-[#d9bd81] xl:block"
                    />
                  )}

                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs">
                    <span className="size-1.5 rounded-full bg-[#d9bd81]" />
                    {step}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <footer className="relative flex items-center gap-3 border-t border-white/10 pt-6">
          <ShieldCheck size={22} className="text-[#d9bd81]" />

          <div>
            <p className="text-sm font-medium">Xizmat doirasida foydalanish</p>
            <p className="text-xs text-slate-400">
              Faqat vakolatli xodimlar uchun
            </p>
          </div>
        </footer>
      </section>

      {/* Authentication panel */}
      <section className="flex min-h-screen flex-col bg-background p-5 sm:p-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3 lg:invisible">
            <div className="flex size-10 items-center justify-center rounded-xl bg-sidebar text-white">
              <Building2 size={22} />
            </div>

            <span className="font-semibold">Hokimlik</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Globe2 size={17} />
            O'zbekcha
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-lg rounded-[28px] border border-[#dce2d9] bg-[#fcfbf7] p-6 shadow-[0_15px_50px_rgba(23,62,59,0.07)] sm:p-10">
            <AuthenticationForm />
          </div>
        </div>

        <footer className="text-center text-xs text-slate-500">
          Tuman hokimligi ijro monitoringi tizimi · {new Date().getFullYear()}
        </footer>
      </section>
    </main>
  );
}






