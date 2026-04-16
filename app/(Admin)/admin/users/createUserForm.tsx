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
import { ShieldPlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { createUserAction } from "./userActions";

type CreateUserFormProps = {
  roles: Array<{
    id: string;
    name: string;
  }>;
  status?: string;
  shouldOpenOnLoad?: boolean;
};

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Minimum 8 caractères. Email unique requis.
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
              Création en cours...
            </>
          ) : (
            "Créer l’utilisateur"
          )}
        </Button>
      </div>
    </div>
  );
}

export function CreateUserForm({
  roles,
  status,
  shouldOpenOnLoad = false,
}: CreateUserFormProps) {
  const [open, setOpen] = useState(shouldOpenOnLoad);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (status === "created") {
      formRef.current?.reset();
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
        <ShieldPlusIcon className="size-4" />
        Ajouter un utilisateur
      </DialogTrigger>

      <DialogContent className="max-w-2xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
        <div className="relative overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_55%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] px-6 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_55%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-500 backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300">
            Admin
          </div>
          <DialogHeader className="mt-4 space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Créer un nouveau compte
            </DialogTitle>
            <DialogDescription className="max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Ajoute un utilisateur manuellement depuis l’interface admin. Le
              mot de passe est hashé côté serveur avant l’enregistrement.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          ref={formRef}
          action={createUserAction}
          className="space-y-6 px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-user-name">Nom complet</Label>
                <Input
                  id="create-user-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Ex: Marie Dupont"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-user-email">Adresse email</Label>
                <Input
                  id="create-user-email"
                  name="email"
                  type="email"
                  required
                  placeholder="nom@exemple.com"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-user-password">Mot de passe</Label>
                <Input
                  id="create-user-password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="Au moins 8 caracteres"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-user-role">Role</Label>
                <NativeSelect
                  id="create-user-role"
                  name="roleId"
                  required
                  defaultValue=""
                  className="w-full"
                >
                  <NativeSelectOption value="" disabled>
                    Selectionner un role
                  </NativeSelectOption>
                  {roles.map((role) => (
                    <NativeSelectOption key={role.id} value={role.id}>
                      {role.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              Le compte est créé immédiatement dans Prisma avec le role choisi,
              puis devient visible dans la liste après validation.
            </div>

            <SubmitActions />
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
