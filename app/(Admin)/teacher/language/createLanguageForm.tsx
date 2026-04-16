"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { LanguagesIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { createLanguageAction } from "./languageActions";

type CreateLanguageFormProps = {
  status?: string;
  shouldOpenOnLoad?: boolean;
};

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white/95 pt-4 pb-1 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Les langues alimentent le formulaire de creation des lecons.
      </p>
      <div className="flex items-center justify-end gap-3">
        <DialogClose
          disabled={pending}
          className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Annuler
        </DialogClose>
        <Button
          type="submit"
          disabled={pending}
          className="rounded-full bg-slate-950 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:pointer-events-none disabled:opacity-80 dark:bg-slate-200 dark:text-slate-950 dark:hover:bg-slate-300"
        >
          {pending ? (
            <>
              <Spinner className="size-4" />
              Creation...
            </>
          ) : (
            "Creer la langue"
          )}
        </Button>
      </div>
    </div>
  );
}

export function CreateLanguageForm({
  status,
  shouldOpenOnLoad = false,
}: CreateLanguageFormProps) {
  const [open, setOpen] = useState(shouldOpenOnLoad);
  const [active, setActive] = useState(true);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (status === "created") {
      formRef.current?.reset();
      setActive(true);
      setOpen(false);
      return;
    }

    if (shouldOpenOnLoad) {
      setOpen(true);
    }
  }, [shouldOpenOnLoad, status]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-950 dark:hover:bg-slate-300">
        <LanguagesIcon className="size-4" />
        Nouvelle langue
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100vh-2rem)] max-w-3xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 sm:max-h-[90vh]">
        <div className="relative shrink-0 overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_55%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] px-6 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_55%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] sm:px-8">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Creer une langue
            </DialogTitle>
            <DialogDescription className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Ajoutez une langue avec son code et, si besoin, son SVG de
              drapeau.
            </DialogDescription>
          </DialogHeader>
        </div>
        <form
          ref={formRef}
          action={createLanguageAction}
          className="flex-1 overflow-y-auto px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="create-language-name">Nom</Label>
                <Input
                  id="create-language-name"
                  name="name"
                  required
                  placeholder="Ex: Francais"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-language-code">Code</Label>
                <Input
                  id="create-language-code"
                  name="code"
                  required
                  placeholder="FR"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 uppercase dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-language-flagSvg">Flag SVG</Label>
                <Input
                  id="create-language-flagSvg"
                  name="flagSvg"
                  placeholder="<svg ...>...</svg>"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-3 sm:col-span-2">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      Langue active
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Les langues inactives ne devraient plus etre proposees
                      dans les nouvelles lecons.
                    </p>
                  </div>
                  <>
                    <input
                      type="hidden"
                      name="active"
                      value={active ? "true" : "false"}
                    />
                    <Switch
                      checked={active}
                      onCheckedChange={setActive}
                      aria-label="Activer la langue"
                    />
                  </>
                </div>
              </div>
            </div>
            <SubmitActions />
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
