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
import { Textarea } from "@/components/ui/textarea";
import { BookPlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { createLessonAction } from "./lessonActions";

type Option = { id: string; name: string; code?: string | null };

type CreateLessonFormProps = {
  languages: Option[];
  categories: Option[];
  status?: string;
  shouldOpenOnLoad?: boolean;
};

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white/95 pt-4 pb-1 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        La lecon sera rattachee a votre compte enseignant.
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
              Creation en cours...
            </>
          ) : (
            "Creer la lecon"
          )}
        </Button>
      </div>
    </div>
  );
}

export function CreateLessonForm({
  languages,
  categories,
  status,
  shouldOpenOnLoad = false,
}: CreateLessonFormProps) {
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
        <BookPlusIcon className="size-4" />
        Nouvelle lecon
      </DialogTrigger>

      <DialogContent className="flex max-h-[calc(100vh-2rem)] max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 sm:max-h-[90vh]">
        <div className="relative shrink-0 overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_55%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] px-6 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_55%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] sm:px-8">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Creer une lecon
            </DialogTitle>
            <DialogDescription className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Renseignez les informations pedagogiques, la categorie et la
              langue pour publier une nouvelle lecon.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          ref={formRef}
          action={createLessonAction}
          className="flex-1 overflow-y-auto px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-lesson-title">Titre</Label>
                <Input
                  id="create-lesson-title"
                  name="title"
                  required
                  placeholder="Ex: Les bases de la prononciation"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-lesson-description">Description</Label>
                <Textarea
                  id="create-lesson-description"
                  name="description"
                  placeholder="Resume court de la lecon"
                  className="min-h-24 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-lesson-content">Contenu</Label>
                <Textarea
                  id="create-lesson-content"
                  name="content"
                  required
                  placeholder="Contenu principal de la lecon"
                  className="min-h-40 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-lesson-language">Langue</Label>
                <NativeSelect
                  id="create-lesson-language"
                  name="languageId"
                  defaultValue=""
                  className="w-full"
                  required
                >
                  <NativeSelectOption value="" disabled>
                    Selectionner une langue
                  </NativeSelectOption>
                  {languages.map((language) => (
                    <NativeSelectOption key={language.id} value={language.id}>
                      {language.name}
                      {language.code ? ` (${language.code})` : ""}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-lesson-category">Categorie</Label>
                <NativeSelect
                  id="create-lesson-category"
                  name="categoryId"
                  defaultValue=""
                  className="w-full"
                  required
                >
                  <NativeSelectOption value="" disabled>
                    Selectionner une categorie
                  </NativeSelectOption>
                  {categories.map((category) => (
                    <NativeSelectOption key={category.id} value={category.id}>
                      {category.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-lesson-level">Niveau</Label>
                <NativeSelect
                  id="create-lesson-level"
                  name="level"
                  defaultValue="Beginner"
                  className="w-full"
                >
                  <NativeSelectOption value="Beginner">
                    Beginner
                  </NativeSelectOption>
                  <NativeSelectOption value="Intermediate">
                    Intermediate
                  </NativeSelectOption>
                  <NativeSelectOption value="Advanced">
                    Advanced
                  </NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-lesson-status">Statut</Label>
                <NativeSelect
                  id="create-lesson-status"
                  name="status"
                  defaultValue="Draft"
                  className="w-full"
                >
                  <NativeSelectOption value="Draft">Draft</NativeSelectOption>
                  <NativeSelectOption value="Active">Active</NativeSelectOption>
                  <NativeSelectOption value="Inactive">
                    Inactive
                  </NativeSelectOption>
                  <NativeSelectOption value="Archived">
                    Archived
                  </NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-lesson-duration">Duree (minutes)</Label>
                <Input
                  id="create-lesson-duration"
                  name="duration"
                  type="number"
                  min="1"
                  required
                  placeholder="60"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-lesson-price">Prix</Label>
                <Input
                  id="create-lesson-price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  placeholder="19.99"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-lesson-maxStudents">Places max</Label>
                <Input
                  id="create-lesson-maxStudents"
                  name="maxStudents"
                  type="number"
                  min="1"
                  required
                  placeholder="25"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-lesson-prerequisites">Prerequis</Label>
                <Textarea
                  id="create-lesson-prerequisites"
                  name="prerequisites"
                  placeholder="Liste ou JSON serialize si necessaire"
                  className="min-h-20 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-lesson-learningOutcomes">
                  Objectifs pedagogiques
                </Label>
                <Textarea
                  id="create-lesson-learningOutcomes"
                  name="learningOutcomes"
                  placeholder="Ce que l’etudiant saura faire a la fin"
                  className="min-h-20 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-lesson-materials">Materiels</Label>
                <Textarea
                  id="create-lesson-materials"
                  name="materials"
                  placeholder="Supports, liens, fichiers, etc."
                  className="min-h-20 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>
            <SubmitActions />
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
