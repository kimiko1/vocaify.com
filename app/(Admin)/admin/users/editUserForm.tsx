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
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { PencilLineIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { updateUserAction } from "./userActions";

type EditUserFormProps = {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    emailVerified: Date | null;
  };
  shouldOpenOnLoad?: boolean;
};

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Mets à jour le profil ou le statut de vérification du compte.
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
              Mise à jour en cours...
            </>
          ) : (
            "Enregistrer"
          )}
        </Button>
      </div>
    </div>
  );
}

export function EditUserForm({
  user,
  shouldOpenOnLoad = false,
}: EditUserFormProps) {
  const [open, setOpen] = useState(shouldOpenOnLoad);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (shouldOpenOnLoad) {
      setOpen(true);
      return;
    }

    if (!open) {
      formRef.current?.reset();
    }
  }, [open, shouldOpenOnLoad]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="rounded-full border border-slate-200 bg-transparent px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
        Modifier
      </DialogTrigger>

      <DialogContent className="max-w-2xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
        <div className="relative overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_55%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] px-6 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_55%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-500 backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300">
            <PencilLineIcon className="size-3.5" />
            Edition
          </div>
          <DialogHeader className="mt-4 space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Modifier le compte
            </DialogTitle>
            <DialogDescription className="max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Mets à jour les informations du compte et l’état de vérification
              tel qu’il existe réellement dans le schéma Prisma.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          ref={formRef}
          action={updateUserAction.bind(null, user.id)}
          className="space-y-6 px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-user-name-${user.id}`}>Nom complet</Label>
                <Input
                  id={`edit-user-name-${user.id}`}
                  name="name"
                  type="text"
                  required
                  defaultValue={user.name ?? ""}
                  placeholder="Ex: Marie Dupont"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-user-email-${user.id}`}>
                  Adresse email
                </Label>
                <Input
                  id={`edit-user-email-${user.id}`}
                  name="email"
                  type="email"
                  required
                  defaultValue={user.email ?? ""}
                  placeholder="nom@exemple.com"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-user-verification-${user.id}`}>
                  Vérification du compte
                </Label>
                <NativeSelect
                  id={`edit-user-verification-${user.id}`}
                  name="verificationStatus"
                  className="w-full"
                  defaultValue={user.emailVerified ? "verified" : "pending"}
                >
                  <NativeSelectOption value="pending">
                    En attente
                  </NativeSelectOption>
                  <NativeSelectOption value="verified">
                    Vérifié
                  </NativeSelectOption>
                </NativeSelect>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              Le statut affiché dans le tableau dépend de emailVerified dans
              Prisma: une date signifie "Actif", null signifie "En attente".
            </div>

            <SubmitActions />
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
