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
import { PencilLineIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { updateLessonAction } from "./lessonActions";

type Option = { id: string; name: string; code?: string | null };

type LessonShape = {
  id: string;
  title: string;
  description: string | null;
  content: string;
  languageId: string;
  categoryId: string;
  level: string;
  duration: number;
  price: number;
  maxStudents: number;
  prerequisites: string | null;
  learningOutcomes: string | null;
  materials: string | null;
  status: string;
};

type EditLessonFormProps = {
  lesson: LessonShape;
  languages: Option[];
  categories: Option[];
  shouldOpenOnLoad?: boolean;
};

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white/95 pt-4 pb-1 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Les changements sont enregistres uniquement pour votre lecon.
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

export function EditLessonForm({
  lesson,
  languages,
  categories,
  shouldOpenOnLoad = false,
}: EditLessonFormProps) {
  const [open, setOpen] = useState(shouldOpenOnLoad);
  const [title, setTitle] = useState(lesson.title);
  const [description, setDescription] = useState(lesson.description ?? "");
  const [content, setContent] = useState(lesson.content);
  const [languageId, setLanguageId] = useState(lesson.languageId);
  const [categoryId, setCategoryId] = useState(lesson.categoryId);
  const [level, setLevel] = useState(lesson.level);
  const [duration, setDuration] = useState(String(lesson.duration));
  const [price, setPrice] = useState(String(lesson.price));
  const [maxStudents, setMaxStudents] = useState(String(lesson.maxStudents));
  const [prerequisites, setPrerequisites] = useState(
    lesson.prerequisites ?? "",
  );
  const [learningOutcomes, setLearningOutcomes] = useState(
    lesson.learningOutcomes ?? "",
  );
  const [materials, setMaterials] = useState(lesson.materials ?? "");
  const [status, setStatus] = useState(lesson.status);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (shouldOpenOnLoad) {
      setOpen(true);
    }

    setTitle(lesson.title);
    setDescription(lesson.description ?? "");
    setContent(lesson.content);
    setLanguageId(lesson.languageId);
    setCategoryId(lesson.categoryId);
    setLevel(lesson.level);
    setDuration(String(lesson.duration));
    setPrice(String(lesson.price));
    setMaxStudents(String(lesson.maxStudents));
    setPrerequisites(lesson.prerequisites ?? "");
    setLearningOutcomes(lesson.learningOutcomes ?? "");
    setMaterials(lesson.materials ?? "");
    setStatus(lesson.status);
  }, [lesson, shouldOpenOnLoad]);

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
      <DialogContent className="flex max-h-[calc(100vh-2rem)] max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 sm:max-h-[90vh]">
        <div className="relative shrink-0 overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_55%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] px-6 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_55%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-500 backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300">
            <PencilLineIcon className="size-3.5" />
            Edition
          </div>
          <DialogHeader className="mt-4 space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Modifier la lecon
            </DialogTitle>
            <DialogDescription className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Ajustez le contenu, le niveau et les metadonnees de votre lecon.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          ref={formRef}
          action={updateLessonAction.bind(null, lesson.id)}
          className="flex-1 overflow-y-auto px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-title-${lesson.id}`}>Titre</Label>
                <Input
                  id={`edit-title-${lesson.id}`}
                  name="title"
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-description-${lesson.id}`}>
                  Description
                </Label>
                <Textarea
                  id={`edit-description-${lesson.id}`}
                  name="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="min-h-24 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-content-${lesson.id}`}>Contenu</Label>
                <Textarea
                  id={`edit-content-${lesson.id}`}
                  name="content"
                  required
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  className="min-h-40 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`edit-language-${lesson.id}`}>Langue</Label>
                <NativeSelect
                  id={`edit-language-${lesson.id}`}
                  name="languageId"
                  value={languageId}
                  onChange={(event) => setLanguageId(event.target.value)}
                  className="w-full"
                >
                  {languages.map((language) => (
                    <NativeSelectOption key={language.id} value={language.id}>
                      {language.name}
                      {language.code ? ` (${language.code})` : ""}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`edit-category-${lesson.id}`}>Categorie</Label>
                <NativeSelect
                  id={`edit-category-${lesson.id}`}
                  name="categoryId"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  className="w-full"
                >
                  {categories.map((category) => (
                    <NativeSelectOption key={category.id} value={category.id}>
                      {category.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`edit-level-${lesson.id}`}>Niveau</Label>
                <NativeSelect
                  id={`edit-level-${lesson.id}`}
                  name="level"
                  value={level}
                  onChange={(event) => setLevel(event.target.value)}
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
                <Label htmlFor={`edit-status-${lesson.id}`}>Statut</Label>
                <NativeSelect
                  id={`edit-status-${lesson.id}`}
                  name="status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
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
                <Label htmlFor={`edit-duration-${lesson.id}`}>Duree</Label>
                <Input
                  id={`edit-duration-${lesson.id}`}
                  name="duration"
                  type="number"
                  min="1"
                  value={duration}
                  onChange={(event) => setDuration(event.target.value)}
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`edit-price-${lesson.id}`}>Prix</Label>
                <Input
                  id={`edit-price-${lesson.id}`}
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`edit-maxStudents-${lesson.id}`}>
                  Places max
                </Label>
                <Input
                  id={`edit-maxStudents-${lesson.id}`}
                  name="maxStudents"
                  type="number"
                  min="1"
                  value={maxStudents}
                  onChange={(event) => setMaxStudents(event.target.value)}
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-prerequisites-${lesson.id}`}>
                  Prerequis
                </Label>
                <Textarea
                  id={`edit-prerequisites-${lesson.id}`}
                  name="prerequisites"
                  value={prerequisites}
                  onChange={(event) => setPrerequisites(event.target.value)}
                  className="min-h-20 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-learningOutcomes-${lesson.id}`}>
                  Objectifs
                </Label>
                <Textarea
                  id={`edit-learningOutcomes-${lesson.id}`}
                  name="learningOutcomes"
                  value={learningOutcomes}
                  onChange={(event) => setLearningOutcomes(event.target.value)}
                  className="min-h-20 rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={`edit-materials-${lesson.id}`}>Materiels</Label>
                <Textarea
                  id={`edit-materials-${lesson.id}`}
                  name="materials"
                  value={materials}
                  onChange={(event) => setMaterials(event.target.value)}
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
