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
import { updateRoleAction } from "./roleActions";

type EditRoleFormProps = {
  role: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    _count: {
      UserRole: number;
    };
  };
  shouldOpenOnLoad?: boolean;
};

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white/95 pt-4 pb-1 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Mets a jour le role et son statut sans toucher aux utilisateurs deja
        lies.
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
              Mise a jour en cours...
            </>
          ) : (
            "Enregistrer"
          )}
        </Button>
      </div>
    </div>
  );
}

export function EditRoleForm({
  role,
  shouldOpenOnLoad = false,
}: EditRoleFormProps) {
  const [open, setOpen] = useState(shouldOpenOnLoad);
  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description ?? "");
  const [status, setStatus] = useState(role.status);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (shouldOpenOnLoad) {
      setOpen(true);
    }

    setName(role.name);
    setDescription(role.description ?? "");
    setStatus(role.status);
  }, [role.description, role.name, role.status, shouldOpenOnLoad]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      formRef.current?.reset();
      setName(role.name);
      setDescription(role.description ?? "");
      setStatus(role.status);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger className="rounded-full border border-slate-200 bg-transparent px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
        Modifier
      </DialogTrigger>

      <DialogContent className="flex max-h-[calc(100vh-2rem)] max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 sm:max-h-[90vh]">
        <div className="relative shrink-0 overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_55%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] px-6 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_55%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-500 backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300">
            <PencilLineIcon className="size-3.5" />
            Edition
          </div>
          <DialogHeader className="mt-4 space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Modifier le role
            </DialogTitle>
            <DialogDescription className="max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Mets a jour les informations du role telles qu’elles existent
              reelement dans le schema Prisma.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          ref={formRef}
          action={updateRoleAction.bind(null, role.id)}
          className="flex-1 overflow-y-auto px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-role-name-${role.id}`}>Nom du role</Label>
                <Input
                  id={`edit-role-name-${role.id}`}
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ex: Admin"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-role-description-${role.id}`}>
                  Description
                </Label>
                <Input
                  id={`edit-role-description-${role.id}`}
                  name="description"
                  type="text"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Ex: Acces complet au panneau admin"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-role-status-${role.id}`}>Statut</Label>
                <NativeSelect
                  id={`edit-role-status-${role.id}`}
                  name="status"
                  className="w-full"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <NativeSelectOption value="active">Actif</NativeSelectOption>
                  <NativeSelectOption value="pending">
                    En attente
                  </NativeSelectOption>
                </NativeSelect>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              Ce role est actuellement assigne a {role._count.UserRole}{" "}
              utilisateur
              {role._count.UserRole > 1 ? "s" : ""}.
            </div>

            <SubmitActions />
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
