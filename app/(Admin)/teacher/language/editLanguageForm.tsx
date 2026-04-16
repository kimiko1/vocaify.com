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
import { PencilLineIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { updateLanguageAction } from "./languageActions";

type LanguageShape = {
  id: string;
  name: string;
  code: string;
  flagSvg: string | null;
  active: boolean;
};

type EditLanguageFormProps = {
  language: LanguageShape;
  shouldOpenOnLoad?: boolean;
};

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white/95 pt-4 pb-1 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Les changements se repercutent sur les formulaires de lecons.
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
              Mise a jour...
            </>
          ) : (
            "Enregistrer"
          )}
        </Button>
      </div>
    </div>
  );
}

export function EditLanguageForm({
  language,
  shouldOpenOnLoad = false,
}: EditLanguageFormProps) {
  const [open, setOpen] = useState(shouldOpenOnLoad);
  const [name, setName] = useState(language.name);
  const [code, setCode] = useState(language.code);
  const [flagSvg, setFlagSvg] = useState(language.flagSvg ?? "");
  const [active, setActive] = useState(language.active);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (shouldOpenOnLoad) {
      setOpen(true);
    }

    setName(language.name);
    setCode(language.code);
    setFlagSvg(language.flagSvg ?? "");
    setActive(language.active);
  }, [language, shouldOpenOnLoad]);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          formRef.current?.reset();
        }
      }}
    >
      <DialogTrigger className="rounded-full border border-slate-200 bg-transparent px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
        Modifier
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100vh-2rem)] max-w-3xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 sm:max-h-[90vh]">
        <div className="relative shrink-0 overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_55%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] px-6 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_55%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-500 backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300">
            <PencilLineIcon className="size-3.5" />
            Edition
          </div>
          <DialogHeader className="mt-4 space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Modifier la langue
            </DialogTitle>
            <DialogDescription className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Mettez a jour le libelle, le code et l’etat de disponibilite de
              cette langue.
            </DialogDescription>
          </DialogHeader>
        </div>
        <form
          ref={formRef}
          action={updateLanguageAction.bind(null, language.id)}
          className="flex-1 overflow-y-auto px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`edit-language-name-${language.id}`}>Nom</Label>
                <Input
                  id={`edit-language-name-${language.id}`}
                  name="name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`edit-language-code-${language.id}`}>
                  Code
                </Label>
                <Input
                  id={`edit-language-code-${language.id}`}
                  name="code"
                  required
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.toUpperCase())
                  }
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 uppercase dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-language-flagSvg-${language.id}`}>
                  Flag SVG
                </Label>
                <Input
                  id={`edit-language-flagSvg-${language.id}`}
                  name="flagSvg"
                  value={flagSvg}
                  onChange={(event) => setFlagSvg(event.target.value)}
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
                      Desactivez-la pour la retirer des nouveaux formulaires.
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
