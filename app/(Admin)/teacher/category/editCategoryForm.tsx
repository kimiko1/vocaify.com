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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PencilLineIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { updateCategoryAction } from "./categoryActions";

type CategoryShape = {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  active: boolean;
};

type EditCategoryFormProps = {
  category: CategoryShape;
  shouldOpenOnLoad?: boolean;
};

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white/95 pt-4 pb-1 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Les changements impactent directement les formulaires de lecons.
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

export function EditCategoryForm({
  category,
  shouldOpenOnLoad = false,
}: EditCategoryFormProps) {
  const [open, setOpen] = useState(shouldOpenOnLoad);
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description ?? "");
  const [color, setColor] = useState(category.color ?? "");
  const [active, setActive] = useState(category.active);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (shouldOpenOnLoad) {
      setOpen(true);
    }

    setName(category.name);
    setDescription(category.description ?? "");
    setColor(category.color ?? "");
    setActive(category.active);
  }, [category, shouldOpenOnLoad]);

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
              Modifier la categorie
            </DialogTitle>
            <DialogDescription className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Ajustez le nom, la difficulte et le rendu visuel de cette
              categorie.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          ref={formRef}
          action={updateCategoryAction.bind(null, category.id)}
          className="flex-1 overflow-y-auto px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`edit-category-name-${category.id}`}>Nom</Label>
                <NativeSelect
                  id={`edit-category-name-${category.id}`}
                  name="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full"
                >
                  <NativeSelectOption value="Easy">Easy</NativeSelectOption>
                  <NativeSelectOption value="Medium">Medium</NativeSelectOption>
                  <NativeSelectOption value="Hard">Hard</NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-category-description-${category.id}`}>
                  Description
                </Label>
                <Textarea
                  id={`edit-category-description-${category.id}`}
                  name="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="min-h-24 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`edit-category-color-${category.id}`}>
                  Couleur
                </Label>
                <Input
                  id={`edit-category-color-${category.id}`}
                  name="color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-3 sm:col-span-2">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      Categorie active
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Desactivez-la pour la retirer des futurs choix de
                      creation.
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
                      aria-label="Activer la categorie"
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
